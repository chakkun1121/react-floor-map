import React from "react";
import { motion } from "motion/react";
import { X, ArrowUp, ArrowDown } from "lucide-react";
import { Space, BuildingArea } from "../types/map";

type StairsModalProps = {
  space: Space;
  building: BuildingArea;
  currentFloorId: string;
  onClose: () => void;
  onMoveFloor: (floorId: string) => void;
};

export function StairsModal({
  space,
  building,
  currentFloorId,
  onClose,
  onMoveFloor,
}: StairsModalProps) {
  if (space.type !== "stairs" && space.type !== "elevator") return null;
  if (!building.floors) return null;

  const currentIndex = building.floors.findIndex(f => f.id === currentFloorId);
  const currentFloor = building.floors[currentIndex];

  const canGoUp =
    space.type === "elevator" ||
    !space.stairsDirection ||
    space.stairsDirection === "up" ||
    space.stairsDirection === "both";
  const canGoDown =
    space.type === "elevator" ||
    !space.stairsDirection ||
    space.stairsDirection === "down" ||
    space.stairsDirection === "both";

  const upperFloor =
    canGoUp && currentIndex < building.floors.length - 1
      ? building.floors[currentIndex + 1]
      : null;
  const lowerFloor =
    canGoDown && currentIndex > 0 ? building.floors[currentIndex - 1] : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      className="absolute bottom-4 left-4 right-4 md:left-auto md:right-8 md:bottom-8 md:w-80 bg-white rounded-2xl shadow-xl border border-stone-200 overflow-hidden z-20">
      <div className="p-4 border-b border-stone-100 flex justify-between items-start">
        <div>
          <h3 className="text-lg font-bold text-stone-800">{space.name}</h3>
          <p className="text-sm text-stone-500">{currentFloor?.name}</p>
        </div>
        <button
          onClick={onClose}
          className="p-2 text-stone-400 hover:text-stone-600 hover:bg-stone-100 rounded-full transition-colors">
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="p-4 flex flex-col gap-3">
        {upperFloor && (
          <button
            onClick={() => onMoveFloor(upperFloor.id)}
            className="flex items-center justify-center gap-2 w-full py-3 bg-stone-100 hover:bg-stone-200 text-stone-800 rounded-xl font-medium transition-colors">
            <ArrowUp className="w-5 h-5 text-stone-500" />
            上の階 ({upperFloor.name}) へ
          </button>
        )}

        {lowerFloor && (
          <button
            onClick={() => onMoveFloor(lowerFloor.id)}
            className="flex items-center justify-center gap-2 w-full py-3 bg-stone-100 hover:bg-stone-200 text-stone-800 rounded-xl font-medium transition-colors">
            <ArrowDown className="w-5 h-5 text-stone-500" />
            下の階 ({lowerFloor.name}) へ
          </button>
        )}

        {!upperFloor && !lowerFloor && (
          <p className="text-center text-stone-500 text-sm py-2">
            移動できる階がありません
          </p>
        )}
      </div>
    </motion.div>
  );
}
