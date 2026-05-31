import { useState, useRef, useEffect } from "react";
import { clampTransform } from "../utils/transform";
import { Area } from "../types/map";

const calculateInitialTransform = (
  parentWidth: number,
  parentHeight: number,
  imageWidth: number,
  imageHeight: number,
) => {
  const scaleX = parentWidth / imageWidth;
  const scaleY = parentHeight / imageHeight;

  // 初期表示では全体が見えるようにスケールを設定(contain)
  const scale = Math.min(scaleX, scaleY);

  // 画像の中央が画面の中央に来るように初期位置を計算
  const x = (parentWidth - imageWidth * scale) / 2;
  const y = (parentHeight - imageHeight * scale) / 2;

  return clampTransform(
    x,
    y,
    scale,
    parentWidth,
    parentHeight,
    imageWidth,
    imageHeight,
  );
};

export function useMap(
  image: { width: number; height: number } | null,
  canvasRef: React.RefObject<HTMLElement | null>,
  areas: Area[],
  autoResetTransform: boolean = true,
  maxScale: number = 10,
) {
  const [transform, setTransform] = useState({ x: 0, y: 0, scale: 1 });
  const [selectedArea, setSelectedArea] = useState<Area | null>(null);
  const [hoveredArea, setHoveredArea] = useState<Area | null>(null);
  const [activeFloorId, setActiveFloorId] = useState<string | null>(null);
  const [activeRoomId, setActiveRoomId] = useState<string | null>(null);

  const pointers = useRef<Map<number, { x: number; y: number }>>(new Map());
  const [isDragging, setIsDragging] = useState(false);
  const initialPointerPosition = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const parent = canvas?.parentElement;
    if (!canvas || !parent) return;

    const updateCanvasSize = (entries?: ResizeObserverEntry[]) => {
      let width = parent.clientWidth;
      let height = parent.clientHeight;

      if (entries && entries.length > 0) {
        // contentRectはpadding等を含まないため念の為clientWidth/Heightをベースにしてもよいが、
        // 100%確保しているコンテナならどちらでもOK。
        width = parent.clientWidth;
        height = parent.clientHeight;
      }

      const dpr = window.devicePixelRatio || 1;
      if (canvas instanceof HTMLCanvasElement) {
        canvas.width = width * dpr;
        canvas.height = height * dpr;
        canvas.style.width = "100%";
        canvas.style.height = "100%";
      }

      if (image && autoResetTransform) {
        setTransform(prev => {
          if (prev.scale === 1 && prev.x === 0 && prev.y === 0) {
            return calculateInitialTransform(
              width,
              height,
              image.width,
              image.height,
            );
          }
          return clampTransform(
            prev.x,
            prev.y,
            prev.scale,
            width,
            height,
            image.width,
            image.height,
          );
        });
      }
    };

    const resizeObserver = new ResizeObserver(updateCanvasSize);
    resizeObserver.observe(parent);

    if (image) {
      updateCanvasSize();
    }

    // デバイスのピクセル比変更（ズーム時など）に対応するため、一応windowのresizeも見ておくのも手だが、
    // ResizeObserverだけでも要素サイズ変更は捕捉できる。
    // アドレスバー非表示・表示によるvh変更は親要素のResizeObserverで捕捉される。

    return () => {
      resizeObserver.disconnect();
    };
  }, [image, canvasRef, autoResetTransform]);

  const lastImageDimensions = useRef<{ width: number; height: number } | null>(
    null,
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (image && canvas && canvas.parentElement) {
      const parent = canvas.parentElement;

      if (
        !lastImageDimensions.current ||
        lastImageDimensions.current.width !== image.width ||
        lastImageDimensions.current.height !== image.height
      ) {
        if (autoResetTransform) {
          setTransform(
            calculateInitialTransform(
              parent.clientWidth,
              parent.clientHeight,
              image.width,
              image.height,
            ),
          );
        }
        lastImageDimensions.current = {
          width: image.width,
          height: image.height,
        };
      }
    }
  }, [image, canvasRef, autoResetTransform]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !image) return;

    const handleNativeWheel = (e: WheelEvent) => {
      e.preventDefault();
      const zoomSensitivity = 0.002;
      const delta = -e.deltaY * zoomSensitivity;

      const rect = canvas.getBoundingClientRect();
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;

      setTransform(prev => {
        const newScale = Math.max(
          0.1,
          Math.min(prev.scale * (1 + delta), maxScale),
        );
        const scaleRatio = newScale / prev.scale;

        const newX = mouseX - (mouseX - prev.x) * scaleRatio;
        const newY = mouseY - (mouseY - prev.y) * scaleRatio;

        const parentWidth =
          canvas.parentElement?.clientWidth || canvas.clientWidth;
        const parentHeight =
          canvas.parentElement?.clientHeight || canvas.clientHeight;

        return clampTransform(
          newX,
          newY,
          newScale,
          parentWidth,
          parentHeight,
          image.width,
          image.height,
        );
      });
    };

    canvas.addEventListener("wheel", handleNativeWheel, { passive: false });
    return () => canvas.removeEventListener("wheel", handleNativeWheel);
  }, [image, canvasRef]);

  const handlePointerDown = (e: React.PointerEvent<HTMLElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointers.current.size === 1) {
      setIsDragging(true);
      initialPointerPosition.current = { x: e.clientX, y: e.clientY };
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (!image || !canvasRef.current) return;

    if (!pointers.current.has(e.pointerId)) {
      // Hover detection
      const canvas = canvasRef.current;
      const rect = canvas.getBoundingClientRect();
      const hoverX = (e.clientX - rect.left - transform.x) / transform.scale;
      const hoverY = (e.clientY - rect.top - transform.y) / transform.scale;

      const hovered =
        areas.find(spot => {
          if (typeof spot.x !== "number" || typeof spot.y !== "number")
            return false;
          const spotX = spot.x * image.width;
          const spotY = spot.y * image.height;

          // Check pin circle
          const distance = Math.hypot(hoverX - spotX, hoverY - spotY);
          if (distance < 30 / transform.scale) return true;

          // Check text box
          const isSelected = selectedArea?.id === spot.id;
          if (
            isSelected ||
            spot.type === "building" ||
            spot.type === "landmark"
          ) {
            const radius = isSelected ? 18 : 12;
            const textHeight = 14 / transform.scale;
            const padding = 6 / transform.scale;
            const approxTextWidth = spot.name.length * (14 / transform.scale);
            const rectW = approxTextWidth + padding * 2;
            const rectH = textHeight + padding * 2;
            const rectX = spotX - approxTextWidth / 2 - padding;
            const rectY =
              spotY -
              radius / transform.scale -
              textHeight -
              padding * 2 -
              4 / transform.scale;

            if (
              hoverX >= rectX &&
              hoverX <= rectX + rectW &&
              hoverY >= rectY &&
              hoverY <= rectY + rectH
            ) {
              return true;
            }
          }
          return false;
        }) || null;

      setHoveredArea(hovered);
      return;
    }

    const prevPointers = new Map(pointers.current);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    const canvas = canvasRef.current;
    const parentWidth = canvas.parentElement?.clientWidth || canvas.clientWidth;
    const parentHeight =
      canvas.parentElement?.clientHeight || canvas.clientHeight;

    if (pointers.current.size === 1 && isDragging) {
      const prev = prevPointers.get(e.pointerId)!;
      const dx = e.clientX - prev.x;
      const dy = e.clientY - prev.y;

      setTransform(t => {
        const newX = t.x + dx;
        const newY = t.y + dy;
        return clampTransform(
          newX,
          newY,
          t.scale,
          parentWidth,
          parentHeight,
          image.width,
          image.height,
        );
      });
    } else if (pointers.current.size === 2) {
      const pts = Array.from(pointers.current.values());
      const prevPts = Array.from(prevPointers.values());

      if (pts.length === 2 && prevPts.length === 2) {
        const pt0 = pts[0]!;
        const pt1 = pts[1]!;
        const prevPt0 = prevPts[0]!;
        const prevPt1 = prevPts[1]!;

        const distNow = Math.hypot(pt0.x - pt1.x, pt0.y - pt1.y);
        const distPrev = Math.hypot(
          prevPt0.x - prevPt1.x,
          prevPt0.y - prevPt1.y,
        );

        const scaleChange = distNow / distPrev;

        const centerX = (pt0.x + pt1.x) / 2;
        const centerY = (pt0.y + pt1.y) / 2;

        const rect = canvas.getBoundingClientRect();
        const mouseX = centerX - rect.left;
        const mouseY = centerY - rect.top;

        setTransform(t => {
          const newScale = Math.max(
            0.1,
            Math.min(t.scale * scaleChange, maxScale),
          );
          const scaleRatio = newScale / t.scale;
          const newX = mouseX - (mouseX - t.x) * scaleRatio;
          const newY = mouseY - (mouseY - t.y) * scaleRatio;
          return clampTransform(
            newX,
            newY,
            newScale,
            parentWidth,
            parentHeight,
            image.width,
            image.height,
          );
        });
      }
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLElement>) => {
    pointers.current.delete(e.pointerId);
    let isClick = false;
    let clickedArea: Area | null = null;

    let clickPosition = { x: e.clientX, y: e.clientY };

    if (pointers.current.size === 0) {
      setIsDragging(false);

      let dragDistance = 0;
      if (initialPointerPosition.current) {
        const dx = e.clientX - initialPointerPosition.current.x;
        const dy = e.clientY - initialPointerPosition.current.y;
        dragDistance = Math.hypot(dx, dy);
        clickPosition = { ...initialPointerPosition.current };
      }

      if (e.type === "pointerup" && dragDistance < 10 && image) {
        isClick = true;
        const canvas = canvasRef.current;
        const rect = canvas?.getBoundingClientRect();
        if (rect) {
          const clickX =
            (clickPosition.x - rect.left - transform.x) / transform.scale;
          const clickY =
            (clickPosition.y - rect.top - transform.y) / transform.scale;

          clickedArea =
            areas.find(spot => {
              if (typeof spot.x !== "number" || typeof spot.y !== "number")
                return false;
              const spotX = spot.x * image.width;
              const spotY = spot.y * image.height;

              // Check pin circle
              const distance = Math.hypot(clickX - spotX, clickY - spotY);
              if (distance < 30 / transform.scale) return true;

              // Check text box
              const isSelected = selectedArea?.id === spot.id;
              if (
                isSelected ||
                spot.type === "building" ||
                spot.type === "landmark"
              ) {
                const radius = isSelected ? 18 : 12;
                const textHeight = 14 / transform.scale;
                const padding = 6 / transform.scale;
                const approxTextWidth =
                  spot.name.length * (14 / transform.scale);
                const rectW = approxTextWidth + padding * 2;
                const rectH = textHeight + padding * 2;
                const rectX = spotX - approxTextWidth / 2 - padding;
                const rectY =
                  spotY -
                  radius / transform.scale -
                  textHeight -
                  padding * 2 -
                  8 / transform.scale;

                if (
                  clickX >= rectX &&
                  clickX <= rectX + rectW &&
                  clickY >= rectY &&
                  clickY <= rectY + rectH
                ) {
                  return true;
                }
              }
              return false;
            }) || null;

          if (clickedArea) {
            if (clickedArea.type === "landmark") {
              let foundBuilding: Area | null = null;
              let foundFloorId: string | null = null;
              let foundSpaceId: string | null = null;

              for (const area of areas) {
                if (area.type === "building") {
                  for (const floor of area.floors) {
                    if (floor.spaces) {
                      const space = floor.spaces.find(r => {
                        if (r.id === clickedArea!.id) return true;
                        if (r.name === clickedArea!.name) return true;
                        if (r.aliases?.includes(clickedArea!.name)) return true;

                        const cleanClickedName = clickedArea!.name
                          .replace(/\s*\(.*?\)\s*/g, "")
                          .trim();
                        const cleanSpaceName = r.name
                          .replace(/\s*\(.*?\)\s*/g, "")
                          .trim();
                        if (cleanClickedName === cleanSpaceName) return true;

                        return false;
                      });

                      if (space) {
                        foundBuilding = area;
                        foundFloorId = floor.id;
                        foundSpaceId = space.id;
                        break;
                      }
                    }
                  }
                }
                if (foundBuilding) break;
              }

              if (foundBuilding && foundFloorId) {
                focusOnArea(foundBuilding, foundFloorId);
                setActiveRoomId(foundSpaceId);
              } else {
                focusOnArea(clickedArea, null);
              }
            } else if (clickedArea.type === "building") {
              focusOnArea(
                clickedArea,
                clickedArea.defaultFloorId ||
                  clickedArea.floors?.[0]?.id ||
                  null,
              );
            } else {
              focusOnArea(clickedArea, null);
            }
          } else {
            setSelectedArea(null);
            setActiveFloorId(null);
            setActiveRoomId(null);
          }
        }
      }
      initialPointerPosition.current = null;
    }
    return { isClick, clickedArea, clickPosition };
  };

  const zoomIn = () => {
    const canvas = canvasRef.current;
    if (!image || !canvas) return;
    setTransform(t => {
      const newScale = Math.min(t.scale * 1.3, maxScale);
      const rect = canvas.getBoundingClientRect();
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      const scaleRatio = newScale / t.scale;
      const newX = centerX - (centerX - t.x) * scaleRatio;
      const newY = centerY - (centerY - t.y) * scaleRatio;
      return clampTransform(
        newX,
        newY,
        newScale,
        rect.width,
        rect.height,
        image.width,
        image.height,
      );
    });
  };

  const zoomOut = () => {
    const canvas = canvasRef.current;
    if (!image || !canvas) return;
    setTransform(t => {
      const newScale = Math.max(t.scale / 1.3, 0.1);
      const rect = canvas.getBoundingClientRect();
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      const scaleRatio = newScale / t.scale;
      const newX = centerX - (centerX - t.x) * scaleRatio;
      const newY = centerY - (centerY - t.y) * scaleRatio;
      return clampTransform(
        newX,
        newY,
        newScale,
        rect.width,
        rect.height,
        image.width,
        image.height,
      );
    });
  };

  const resetTransform = () => {
    const canvas = canvasRef.current;
    if (!image || !canvas || !canvas.parentElement) return;
    const parent = canvas.parentElement;
    setTransform(
      calculateInitialTransform(
        parent.clientWidth,
        parent.clientHeight,
        image.width,
        image.height,
      ),
    );
    setSelectedArea(null);
  };

  const focusOnArea = (area: Area, floorId: string | null) => {
    setSelectedArea(area);
    setActiveFloorId(floorId);

    const canvas = canvasRef.current;
    if (image && canvas) {
      const parent = canvas.parentElement;
      if (parent) {
        const scale =
          Math.min(
            parent.clientWidth / image.width,
            parent.clientHeight / image.height,
          ) * 1.5;

        if (typeof area.x !== "number" || typeof area.y !== "number") {
          return;
        }

        const spotX = area.x * image.width;
        const spotY = area.y * image.height;

        const centerX = parent.clientWidth / 2;
        const centerY = parent.clientHeight / 2;

        setTransform(
          clampTransform(
            centerX - spotX * scale,
            centerY - spotY * scale,
            scale,
            parent.clientWidth,
            parent.clientHeight,
            image.width,
            image.height,
          ),
        );
      }
    }
  };

  return {
    transform,
    setTransform,
    selectedArea,
    setSelectedArea,
    hoveredArea,
    activeFloorId,
    setActiveFloorId,
    activeRoomId,
    setActiveRoomId,
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
    zoomIn,
    zoomOut,
    resetTransform,
    focusOnArea,
  };
}
