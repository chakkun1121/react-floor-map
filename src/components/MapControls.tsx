import React from "react";
import { ZoomIn, ZoomOut, Maximize } from "lucide-react";

type MapControlsProps = {
  onZoomIn: () => void;
  onZoomOut: () => void;
  onReset: () => void;
};

export function MapControls({ onZoomIn, onZoomOut, onReset }: MapControlsProps) {
  return (
    <div className="absolute bottom-6 right-6 flex flex-col gap-2 bg-white/90 backdrop-blur-sm p-2 rounded-xl shadow-lg border border-stone-200 z-20">
      <button
        onClick={onZoomIn}
        className="p-2 hover:bg-stone-100 rounded-lg transition-colors"
        title="Zoom In"
      >
        <ZoomIn className="w-5 h-5 text-stone-700" />
      </button>
      <button
        onClick={onZoomOut}
        className="p-2 hover:bg-stone-100 rounded-lg transition-colors"
        title="Zoom Out"
      >
        <ZoomOut className="w-5 h-5 text-stone-700" />
      </button>
      <div className="h-px bg-stone-200 w-full my-1"></div>
      <button
        onClick={onReset}
        className="p-2 hover:bg-stone-100 rounded-lg transition-colors"
        title="Reset View"
      >
        <Maximize className="w-5 h-5 text-stone-700" />
      </button>
    </div>
  );
}
