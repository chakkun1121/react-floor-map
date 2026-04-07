import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence, usePresence } from "motion/react";
import { Loader2 } from "lucide-react";
import { Floor, Space, Area, VerticalLink } from "../types/map";
import { MapCanvas } from "./MapCanvas";
import { useMap } from "../hooks/useMap";
import { MapControls } from "./MapControls";

function FloorLayer({
  floor,
  svgContent,
  transform,
}: {
  floor: Floor;
  svgContent: string;
  transform: { x: number; y: number; scale: number };
}) {
  const [isPresent] = usePresence();
  const frozenTransform = useRef(transform);

  if (isPresent) {
    frozenTransform.current = transform;
  }

  const t = isPresent ? transform : frozenTransform.current;

  return (
    <motion.div
      data-floor-id={floor.id}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className={`absolute top-0 left-0 ${!isPresent ? "pointer-events-none" : ""}`}>
      <div
        style={{
          transform: `translate(${t.x}px, ${t.y}px) scale(${t.scale})`,
          transformOrigin: "0 0",
          width: floor.mapImage!.width,
          height: floor.mapImage!.height,
        }}
        dangerouslySetInnerHTML={{ __html: svgContent }}
      />
    </motion.div>
  );
}

type FloorMapProps = {
  floor: Floor;
  onRoomClick: (space: Space) => void;
  initialRoomId?: string | null;
  verticalLinks?: VerticalLink[];
  onMoveFloor?: (floorId: string) => void;
  onInternalLinkClick?: (id: string) => void;
};

export function FloorMap({
  floor,
  onRoomClick,
  initialRoomId,
  verticalLinks,
  onMoveFloor,
  onInternalLinkClick,
}: FloorMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [image, setImage] = useState<
    HTMLImageElement | { width: number; height: number } | null
  >(null);
  const [svgCache, setSvgCache] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(true);
  const isSvg = floor.mapImage?.url.toLowerCase().endsWith(".svg");

  useEffect(() => {
    setIsLoading(true);
    if (floor.mapImage) {
      if (isSvg) {
        const url = floor.mapImage.url;
        if (!svgCache[url]) {
          fetch(url)
            .then(res => res.text())
            .then(text => {
              // Remove draw.io dark mode styling dynamically so we don't need to modify original SVG files
              let cleanText = text.replace(
                /color-scheme:\s*light\s+dark;?/g,
                "color-scheme: light;",
              );
              cleanText = cleanText.replace(
                /light-dark\((#[a-fA-F0-9]+|rgb\([^)]+\)),\s*var\([^)]+\)\)/g,
                "$1",
              );
              cleanText = cleanText.replace(
                /light-dark\((#[a-fA-F0-9]+|rgb\([^)]+\)),\s*(#[a-fA-F0-9]+|rgb\([^)]+\))\)/g,
                "$1",
              );
              cleanText = cleanText.replace(
                /light-dark\(([^,]+),\s*[^)]+\)/g,
                "$1",
              );
              setSvgCache(prev => ({ ...prev, [url]: cleanText }));
              setImage({
                width: floor.mapImage!.width,
                height: floor.mapImage!.height,
              });
              setIsLoading(false);
            })
            .catch(err => {
              console.error("Failed to load SVG:", err);
              setIsLoading(false);
            });
        } else {
          setImage({
            width: floor.mapImage.width,
            height: floor.mapImage.height,
          });
          setIsLoading(false);
        }
      } else {
        const img = new Image();
        img.src = floor.mapImage.url;
        img.onload = () => {
          setImage(img);
          setIsLoading(false);
        };
        img.onerror = () => {
          setIsLoading(false);
        };
      }
    } else {
      setImage(null);
      setIsLoading(false);
    }
  }, [floor.mapImage, isSvg, floor.mapImage?.url]);

  const currentSvgContent =
    isSvg && floor.mapImage ? svgCache[floor.mapImage.url] : null;

  // Convert spaces to Area format for MapCanvas
  const floorAreas: Area[] = (floor.spaces || [])
    .filter(space => space.x !== undefined && space.y !== undefined)
    .map(space => ({
      id: space.id,
      x: space.x!,
      y: space.y!,
      name: space.name,
      type: "landmark",
      description: space.description,
    }));

  const {
    transform,
    setTransform,
    selectedArea,
    hoveredArea,
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
    zoomIn,
    zoomOut,
    resetTransform,
    focusOnArea,
  } = useMap(
    image,
    containerRef,
    floorAreas,
    false,
    floor.mapImage?.maxScale || 10,
  );

  const [hasInitialReset, setHasInitialReset] = useState(false);
  useEffect(() => {
    if (image && !hasInitialReset && !isLoading) {
      if (!initialRoomId) {
        resetTransform();
      }
      setHasInitialReset(true);
    }
  }, [image, hasInitialReset, resetTransform, initialRoomId, isLoading]);

  useEffect(() => {
    if (
      initialRoomId &&
      floorAreas.length > 0 &&
      image &&
      containerRef.current &&
      !isLoading
    ) {
      const targetArea = floorAreas.find(h => h.id === initialRoomId);
      if (targetArea) {
        focusOnArea(targetArea, null);
      }
    }
  }, [
    initialRoomId,
    floorAreas.length,
    image,
    containerRef.current,
    isLoading,
  ]);

  const alignTargetIdRef = useRef<{
    id: string;
    fromDirection: "up" | "down";
  } | null>(null);
  const previousFloorIdRef = useRef<string | null>(null);
  const oldStairsRef = useRef<
    Record<
      string,
      {
        rect: { x: number; y: number; width: number; height: number };
        direction: "up" | "down";
      }
    >
  >({});

  React.useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) {
      if (!previousFloorIdRef.current) previousFloorIdRef.current = floor.id;
      return;
    }

    const oldFloorId = previousFloorIdRef.current;

    if (oldFloorId !== floor.id) {
      const oldSvgContainer = container.querySelector(
        `[data-floor-id="${oldFloorId}"]`,
      );
      const newSvgContainer = container.querySelector(
        `[data-floor-id="${floor.id}"]`,
      );

      const shapeSelectors =
        "rect, path, polygon, ellipse, circle, image, use, line, polyline";

      const getRect = (
        svg: Element,
        targetId: string,
        direction: "up" | "down" | "both",
      ) => {
        const elements = Array.from(svg.querySelectorAll("a")).filter(a => {
          const href = a.getAttribute("xlink:href") || a.getAttribute("href");
          if (direction === "both") {
            return href === `#${targetId}_up` || href === `#${targetId}_down`;
          }
          return href === `#${targetId}_${direction}`;
        });
        if (elements.length === 0) return null;

        let minX = Infinity,
          minY = Infinity,
          maxX = -Infinity,
          maxY = -Infinity;
        elements.forEach(el => {
          const nodes = Array.from(el.querySelectorAll(shapeSelectors));
          if (el.matches(shapeSelectors)) nodes.push(el);
          if (nodes.length === 0) nodes.push(el);

          nodes.forEach(node => {
            const rect = node.getBoundingClientRect();
            if (rect.width > 0 && rect.height > 0) {
              minX = Math.min(minX, rect.left);
              minY = Math.min(minY, rect.top);
              maxX = Math.max(maxX, rect.right);
              maxY = Math.max(maxY, rect.bottom);
            }
          });
        });
        if (minX === Infinity) return null;
        return { x: minX, y: minY, width: maxX - minX, height: maxY - minY };
      };

      const getAllStairs = (svg: Element) => {
        const stairs: Record<
          string,
          {
            rect: { x: number; y: number; width: number; height: number };
            direction: "up" | "down";
          }
        > = {};
        const containerRect = container.getBoundingClientRect();

        const elements = Array.from(svg.querySelectorAll("a"));
        elements.forEach(a => {
          const href = a.getAttribute("xlink:href") || a.getAttribute("href");
          if (href && (href.endsWith("_up") || href.endsWith("_down"))) {
            const isUp = href.endsWith("_up");
            const baseId = href
              .substring(1)
              .replace("_up", "")
              .replace("_down", "");

            let minX = Infinity,
              minY = Infinity,
              maxX = -Infinity,
              maxY = -Infinity;
            const nodes = Array.from(a.querySelectorAll(shapeSelectors));
            if (a.matches(shapeSelectors)) nodes.push(a);
            if (nodes.length === 0) nodes.push(a);

            nodes.forEach(node => {
              const rect = node.getBoundingClientRect();
              if (rect.width > 0 && rect.height > 0) {
                minX = Math.min(minX, rect.left);
                minY = Math.min(minY, rect.top);
                maxX = Math.max(maxX, rect.right);
                maxY = Math.max(maxY, rect.bottom);
              }
            });

            if (minX !== Infinity) {
              stairs[`${baseId}_${isUp ? "up" : "down"}`] = {
                rect: {
                  x: minX - containerRect.x,
                  y: minY - containerRect.y,
                  width: maxX - minX,
                  height: maxY - minY,
                },
                direction: isUp ? "up" : "down",
              };
            }
          }
        });
        return stairs;
      };

      if (oldSvgContainer && Object.keys(oldStairsRef.current).length === 0) {
        oldStairsRef.current = getAllStairs(oldSvgContainer);
      }

      if (newSvgContainer) {
        previousFloorIdRef.current = floor.id;

        const oldStairs = oldStairsRef.current;
        let targetId: string | null = null;

        if (alignTargetIdRef.current) {
          targetId = alignTargetIdRef.current.id;
        }

        if (!targetId) {
          const newLinks = Array.from(
            newSvgContainer.querySelectorAll("a"),
          ).map(a => a.getAttribute("xlink:href") || a.getAttribute("href"));
          const newBaseIds = newLinks
            .filter(
              href => href && (href.endsWith("_up") || href.endsWith("_down")),
            )
            .map(href =>
              href!.substring(1).replace("_up", "").replace("_down", ""),
            );

          for (const key in oldStairs) {
            const baseId = key.replace("_up", "").replace("_down", "");
            if (newBaseIds.includes(baseId)) {
              targetId = baseId;
              break;
            }
          }
        }

        if (targetId) {
          let isGoingUp = true;
          if (
            alignTargetIdRef.current &&
            alignTargetIdRef.current.id === targetId
          ) {
            isGoingUp = alignTargetIdRef.current.fromDirection === "up";
          } else if (verticalLinks) {
            const link = verticalLinks.find(l => l.id === targetId);
            if (link) {
              const oldIndex = link.floors.indexOf(oldFloorId || "");
              const newIndex = link.floors.indexOf(floor.id);
              if (oldIndex !== -1 && newIndex !== -1) {
                isGoingUp = newIndex > oldIndex;
              }
            }
          }

          const pairsToCheck: Array<[string, string]> = [];
          if (isGoingUp) {
            // Going UP: old 'up' leads to new 'down'
            pairsToCheck.push(["up", "down"]);
            pairsToCheck.push(["up", "up"]);
            pairsToCheck.push(["down", "down"]);
            pairsToCheck.push(["down", "up"]);
          } else {
            // Going DOWN: old 'down' leads to new 'up'
            pairsToCheck.push(["down", "up"]);
            pairsToCheck.push(["down", "down"]);
            pairsToCheck.push(["up", "up"]);
            pairsToCheck.push(["up", "down"]);
          }

          let oldRect = null;
          let newRect = null;

          for (const [oldDir, newDir] of pairsToCheck) {
            const oldKey = `${targetId}_${oldDir}`;
            if (oldStairs[oldKey]) {
              const tempNewRect = getRect(
                newSvgContainer,
                targetId,
                newDir as "up" | "down",
              );
              if (tempNewRect) {
                oldRect = oldStairs[oldKey].rect;
                newRect = tempNewRect;
                break;
              }
            }
          }

          if (oldRect && newRect && newRect.width > 0) {
            const containerRect = container.getBoundingClientRect();
            setTransform(prev => {
              const oldCx = oldRect.x + oldRect.width / 2;
              const oldCy = oldRect.y + oldRect.height / 2;

              const newCx = newRect!.x - containerRect.x + newRect!.width / 2;
              const newCy = newRect!.y - containerRect.y + newRect!.height / 2;

              const shiftX = oldCx - newCx;
              const shiftY = oldCy - newCy;

              const oldLocalWidth = oldRect.width / prev.scale;
              const newLocalWidth = newRect!.width / prev.scale;
              const scaleRatio = oldLocalWidth / newLocalWidth;

              let newScale = prev.scale;
              let finalX = prev.x + shiftX;
              let finalY = prev.y + shiftY;

              // Only adjust scale if the stairs are actually drawn at different sizes
              if (Math.abs(scaleRatio - 1) > 0.05) {
                newScale = prev.scale * scaleRatio;
                const localNewCx = (newCx - prev.x) / prev.scale;
                const localNewCy = (newCy - prev.y) / prev.scale;
                finalX = oldCx - localNewCx * newScale;
                finalY = oldCy - localNewCy * newScale;
              }

              return { x: finalX, y: finalY, scale: newScale };
            });
          }
        }

        alignTargetIdRef.current = null;
        oldStairsRef.current = {};
      }
    } else if (!previousFloorIdRef.current) {
      previousFloorIdRef.current = floor.id;
    }
  }, [floor.id, currentSvgContent, setTransform]);

  const handleSvgClick = (clientX: number, clientY: number) => {
    // Use elementsFromPoint to find all elements under the cursor
    // This allows clicking on an anchor even if it's overlapped by an invisible element
    const targets = document.elementsFromPoint(clientX, clientY);

    // Find the first anchor element in the stack
    let anchor: HTMLAnchorElement | null = null;
    for (const target of targets) {
      const closestAnchor = (target as HTMLElement).closest("a");
      if (closestAnchor) {
        // Ensure the anchor belongs to the currently active floor
        const floorContainer = closestAnchor.closest("[data-floor-id]");
        if (
          floorContainer &&
          floorContainer.getAttribute("data-floor-id") === floor.id
        ) {
          anchor = closestAnchor;
          break;
        }
      }
    }

    if (anchor) {
      const href =
        anchor.getAttribute("xlink:href") || anchor.getAttribute("href");
      if (href && href.startsWith("#")) {
        const id = href.substring(1);

        // Handle stairs
        if (id.endsWith("_up") || id.endsWith("_down")) {
          const isUp = id.endsWith("_up");
          const stairId = id.replace(isUp ? "_up" : "_down", "");
          alignTargetIdRef.current = {
            id: stairId,
            fromDirection: isUp ? "up" : "down",
          };
          const link = verticalLinks?.find(l => l.id === stairId);
          if (link && onMoveFloor) {
            const currentIndex = link.floors.indexOf(floor.id);
            if (currentIndex !== -1) {
              const nextIndex = isUp ? currentIndex + 1 : currentIndex - 1;
              if (nextIndex >= 0 && nextIndex < link.floors.length) {
                const nextFloorId = link.floors[nextIndex];
                if (nextFloorId !== undefined) {
                  onMoveFloor(nextFloorId);
                  return;
                }
              }
            }
          }
        }

        // Handle regular space
        const space = floor.spaces?.find(s => s.id === id);
        if (space) {
          onRoomClick(space);
        } else if (onInternalLinkClick) {
          onInternalLinkClick(id);
        }
      }
    }
  };

  if (!floor.mapImage) {
    return (
      <div className="w-full max-w-4xl flex-1 min-h-[50vh] bg-white rounded-2xl shadow-sm border border-stone-200 flex flex-col items-center justify-center p-8 text-center">
        <h3 className="text-xl font-bold text-stone-700 mb-2">マップ準備中</h3>
        <p className="text-stone-500 max-w-md mt-4 leading-relaxed">
          ここに各階の詳細なマップ画像が表示され、
          <br />
          全体マップと同じようにピンを打てるようになる予定です。
        </p>
      </div>
    );
  }

  return (
    <div className="relative w-full max-w-4xl flex-1 min-h-[60vh] md:min-h-[500px] bg-stone-200 rounded-2xl overflow-hidden shadow-sm border border-stone-200">
      <AnimatePresence>
        {isLoading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 flex flex-col items-center justify-center bg-stone-100/80 z-20 backdrop-blur-sm">
            <Loader2 className="w-8 h-8 text-blue-600 animate-spin mb-4" />
            <p className="text-stone-600 font-medium">マップを読み込み中...</p>
          </motion.div>
        )}
      </AnimatePresence>

      {isSvg ? (
        <div
          ref={containerRef}
          className="w-full h-full absolute inset-0 overflow-hidden bg-white svg-map-container cursor-grab active:cursor-grabbing touch-none select-none"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={e => {
            const { isClick, clickPosition } = handlePointerUp(e);
            if (isClick && clickPosition) {
              handleSvgClick(clickPosition.x, clickPosition.y);
            }
          }}
          onPointerCancel={handlePointerUp}
          onPointerLeave={handlePointerUp}>
          <AnimatePresence>
            {currentSvgContent && floor.mapImage && !isLoading && (
              <FloorLayer
                key={floor.id}
                floor={floor}
                svgContent={currentSvgContent}
                transform={transform}
              />
            )}
          </AnimatePresence>
        </div>
      ) : (
        <div className="w-full h-full absolute inset-0">
          <MapCanvas
            canvasRef={
              containerRef as unknown as React.RefObject<HTMLCanvasElement>
            }
            image={image instanceof HTMLImageElement ? image : null}
            areas={floorAreas}
            transform={transform}
            selectedArea={selectedArea}
            hoveredArea={hoveredArea}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={e => {
              const { clickedArea, isClick } = handlePointerUp(e);
              if (isClick && clickedArea) {
                const space = floor.spaces?.find(r => r.id === clickedArea.id);
                if (space) {
                  onRoomClick(space);
                }
              }
            }}
          />
        </div>
      )}
      <MapControls
        onZoomIn={zoomIn}
        onZoomOut={zoomOut}
        onReset={resetTransform}
      />
    </div>
  );
}
