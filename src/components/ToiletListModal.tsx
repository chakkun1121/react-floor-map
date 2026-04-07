import React from "react";
import { MapPin } from "lucide-react";
import { MapData, Space } from "../types/map";
import { Modal, ModalHeader } from "./ui/Modal";

type ToiletListModalProps = {
  data: MapData;
  onClose: () => void;
  onSelectToilet: (
    buildingId: string,
    floorId: string,
    spaceId: string,
  ) => void;
};

export function ToiletListModal({
  data,
  onClose,
  onSelectToilet,
}: ToiletListModalProps) {
  const toilets: {
    buildingName: string;
    buildingId: string;
    floorName: string;
    floorId: string;
    space: Space;
  }[] = [];

  data.areas.forEach(area => {
    if (area.type === "building" && area.floors) {
      area.floors.forEach(floor => {
        if (floor.spaces) {
          floor.spaces.forEach(space => {
            if (space.type === "toilet") {
              toilets.push({
                buildingName: area.name,
                buildingId: area.id,
                floorName: floor.name,
                floorId: floor.id,
                space,
              });
            }
          });
        }
      });
    }
  });

  return (
    <Modal onClose={onClose}>
      <ModalHeader onClose={onClose}>
        <h2 className="text-base md:text-lg font-bold text-stone-800 flex items-center gap-2">
          トイレ一覧
        </h2>
      </ModalHeader>

      <div className="overflow-y-auto p-3 md:p-4 flex flex-col gap-2 md:gap-3 flex-1">
        <p className="text-xs md:text-sm text-stone-500 mb-1 md:mb-2">
          ※文化祭などのイベント時は変更される場合があります。
        </p>
        {toilets.length === 0 ? (
          <p className="text-stone-500 text-center py-8">
            トイレ情報がありません
          </p>
        ) : (
          toilets.map(t => (
            <div
              key={`${t.buildingId}-${t.floorId}-${t.space.id}`}
              className="flex flex-col sm:flex-row sm:items-center justify-between p-3 border border-stone-200 rounded-xl hover:border-blue-300 transition-colors bg-white gap-3 sm:gap-0">
              <div className="min-w-0">
                <div className="font-bold text-stone-800 text-sm md:text-base truncate">
                  {t.buildingName} {t.floorName}
                </div>
                <div className="text-xs md:text-sm text-stone-500 mt-1 flex flex-wrap items-center gap-1.5 md:gap-2">
                  <span className="truncate">{t.space.name}</span>
                  {t.space.toiletType === "men" && (
                    <span className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded text-[10px] md:text-xs font-medium whitespace-nowrap">
                      男子
                    </span>
                  )}
                  {t.space.toiletType === "women" && (
                    <span className="px-2 py-0.5 bg-red-100 text-red-700 rounded text-[10px] md:text-xs font-medium whitespace-nowrap">
                      女子
                    </span>
                  )}
                  {t.space.toiletType === "both" && (
                    <span className="px-2 py-0.5 bg-purple-100 text-purple-700 rounded text-[10px] md:text-xs font-medium whitespace-nowrap">
                      男女共用
                    </span>
                  )}
                  {t.space.toiletType === "multipurpose" && (
                    <span className="px-2 py-0.5 bg-green-100 text-green-700 rounded text-[10px] md:text-xs font-medium whitespace-nowrap">
                      多目的
                    </span>
                  )}
                  {!t.space.toiletType && (
                    <span className="px-2 py-0.5 bg-stone-100 text-stone-600 rounded text-[10px] md:text-xs font-medium whitespace-nowrap">
                      男子 (通常時)
                    </span>
                  )}
                </div>
              </div>
              <button
                onClick={() =>
                  onSelectToilet(t.buildingId, t.floorId, t.space.id)
                }
                className="w-full sm:w-auto justify-center p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors flex items-center gap-1 text-sm font-medium shrink-0 border border-blue-100 sm:border-transparent">
                <MapPin className="w-4 h-4" />
                場所を見る
              </button>
            </div>
          ))
        )}
      </div>
    </Modal>
  );
}
