import React, { useEffect } from "react";
import { Area } from "../types/map";

type MapCanvasProps = {
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  image: HTMLImageElement | null;
  areas: Area[];
  transform: { x: number; y: number; scale: number };
  selectedArea: Area | null;
  hoveredArea?: Area | null;
  onPointerDown: (e: React.PointerEvent<HTMLCanvasElement>) => void;
  onPointerMove: (e: React.PointerEvent<HTMLCanvasElement>) => void;
  onPointerUp: (e: React.PointerEvent<HTMLCanvasElement>) => void;
};

export function MapCanvas({
  canvasRef,
  image,
  areas,
  transform,
  selectedArea,
  hoveredArea,
  onPointerDown,
  onPointerMove,
  onPointerUp,
}: MapCanvasProps) {
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !image) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;

    const render = () => {
      const dpr = window.devicePixelRatio || 1;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.translate(transform.x, transform.y);
      ctx.scale(transform.scale, transform.scale);

      ctx.drawImage(image, 0, 0);

      areas.forEach(spot => {
        if (typeof spot.x !== "number" || typeof spot.y !== "number") return;
        const spotX = spot.x * image.width;
        const spotY = spot.y * image.height;
        const isSelected = selectedArea?.id === spot.id;
        const isHovered = hoveredArea?.id === spot.id;

        const radius = isSelected ? 18 : 12;

        ctx.beginPath();
        ctx.arc(spotX, spotY, radius / transform.scale, 0, 2 * Math.PI);
        ctx.fillStyle = isSelected
          ? "#ef4444"
          : spot.type === "building"
            ? "#f59e0b"
            : spot.type === "landmark"
              ? "#8b5cf6"
              : "#3b82f6";

        if (isHovered) {
          ctx.shadowColor = "rgba(0, 0, 0, 0.4)";
          ctx.shadowBlur = 8;
          ctx.shadowOffsetY = 4;
        } else {
          ctx.shadowColor = "transparent";
          ctx.shadowBlur = 0;
          ctx.shadowOffsetY = 0;
        }

        ctx.fill();

        // Reset shadow for stroke and inner circle
        ctx.shadowColor = "transparent";
        ctx.shadowBlur = 0;
        ctx.shadowOffsetY = 0;

        ctx.lineWidth = 3 / transform.scale;
        ctx.strokeStyle = "#ffffff";
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(spotX, spotY, 4 / transform.scale, 0, 2 * Math.PI);
        ctx.fillStyle = "#ffffff";
        ctx.fill();

        if (
          isSelected ||
          spot.type === "building" ||
          spot.type === "landmark" ||
          spot.type === "outdoor"
        ) {
          ctx.font = `bold ${14 / transform.scale}px sans-serif`;
          const text = spot.name;
          const metrics = ctx.measureText(text);
          const padding = 6 / transform.scale;
          const textHeight = 14 / transform.scale;

          ctx.fillStyle = isSelected
            ? "rgba(255, 255, 255, 0.95)"
            : "rgba(255, 255, 255, 0.8)";
          ctx.beginPath();
          const rectX = spotX - metrics.width / 2 - padding;
          const rectY =
            spotY -
            radius / transform.scale -
            textHeight -
            padding * 2 -
            8 / transform.scale;
          const rectW = metrics.width + padding * 2;
          const rectH = textHeight + padding * 2;

          if (isHovered) {
            ctx.shadowColor = "rgba(0, 0, 0, 0.4)";
            ctx.shadowBlur = 8;
            ctx.shadowOffsetY = 4;
          }

          if (ctx.roundRect) {
            ctx.roundRect(rectX, rectY, rectW, rectH, 4 / transform.scale);
          } else {
            ctx.rect(rectX, rectY, rectW, rectH);
          }
          ctx.fill();

          // Reset shadow for stroke and text
          ctx.shadowColor = "transparent";
          ctx.shadowBlur = 0;
          ctx.shadowOffsetY = 0;

          ctx.strokeStyle = isSelected ? "#ef4444" : "#e7e5e4";
          ctx.lineWidth = (isSelected ? 2 : 1) / transform.scale;
          ctx.stroke();

          ctx.fillStyle = "#1c1917";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(text, spotX, rectY + rectH / 2);
        }
      });

      ctx.restore();
      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [image, transform, selectedArea, hoveredArea, areas, canvasRef]);

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-full cursor-grab active:cursor-grabbing touch-none"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onPointerLeave={onPointerUp}
    />
  );
}
