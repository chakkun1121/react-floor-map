import React from "react";
import { ChevronRight } from "lucide-react";
import { Floor } from "../types/map";

type FloorSelectorProps = {
  floors: Floor[];
  activeFloorId: string | null;
  onSelectFloor: (floorId: string) => void;
};

export function FloorSelector({
  floors,
  activeFloorId,
  onSelectFloor,
}: FloorSelectorProps) {
  return (
    <div className="overflow-x-auto md:overflow-y-auto md:flex-1 p-3 md:p-4 shrink-0">
      <h3 className="hidden md:block text-xs font-bold text-stone-400 uppercase tracking-wider mb-3 px-2">
        フロアを選択
      </h3>
      <div className="flex flex-row md:flex-col-reverse gap-2">
        {floors.map(floor => (
          <button
            key={floor.id}
            onClick={() => onSelectFloor(floor.id)}
            className={`flex items-center justify-center md:justify-between px-4 py-2 md:p-4 rounded-xl transition-all shrink-0 ${
              activeFloorId === floor.id
                ? "bg-blue-600 text-white shadow-md"
                : "bg-white text-stone-700 hover:bg-stone-50 border border-stone-200"
            }`}>
            <span className="font-medium whitespace-nowrap">{floor.name}</span>
            <ChevronRight
              className={`hidden md:block w-5 h-5 ${activeFloorId === floor.id ? "text-blue-200" : "text-stone-400"}`}
            />
          </button>
        ))}
      </div>
    </div>
  );
}
