import React, { useState, useEffect } from "react";
import { AnimatePresence } from "motion/react";
import { Map as MapIcon, List } from "lucide-react";
import { RoomDetailModal } from "./RoomDetailModal";
import { FloorSelector } from "./FloorSelector";
import { RoomList } from "./RoomList";
import { Panel, PanelHeader } from "./ui/Panel";
import { FloorMap } from "./FloorMap";
import { StairsModal } from "./StairsModal";
import { BuildingArea, Group, Space } from "../types/map";
import { DescriptionRenderer } from "./DescriptionRenderer";

type BuildingModalProps = {
  building: BuildingArea;
  groups: Group[];
  initialFloorId: string | null;
  initialRoomId?: string | null;
  onClose: () => void;
  onOpenToiletList?: () => void;
  onInternalLinkClick?: (id: string) => void;
};

export function BuildingModal({
  building,
  groups,
  initialFloorId,
  initialRoomId,
  onClose,
  onOpenToiletList,
  onInternalLinkClick,
}: BuildingModalProps) {
  const [activeFloorId, setActiveFloorId] = useState<string | null>(
    initialFloorId ||
      building.defaultFloorId ||
      building.floors?.[0]?.id ||
      null,
  );
  const [viewMode, setViewMode] = useState<"list" | "map">("map");
  const [selectedSpace, setSelectedSpace] = useState<Space | null>(null);

  useEffect(() => {
    setActiveFloorId(
      initialFloorId ||
        building.defaultFloorId ||
        building.floors?.[0]?.id ||
        null,
    );
  }, [initialFloorId, building]);

  useEffect(() => {
    if (initialRoomId && building.floors) {
      for (const floor of building.floors) {
        const space = floor.spaces?.find(r => r.id === initialRoomId);
        if (space) {
          if (space.type === "toilet") {
            setViewMode("map");
          } else {
            setSelectedSpace(space);
            setViewMode("list");
          }
          break;
        }
      }
    } else {
      setSelectedSpace(null);
    }
  }, [initialRoomId, building]);

  const activeFloor = building.floors?.find(f => f.id === activeFloorId);

  const handleRoomClick = (space: Space) => {
    const isToilet = space.type === "toilet";
    if (isToilet && onOpenToiletList) {
      onOpenToiletList();
    } else {
      setSelectedSpace(space);
    }
  };

  const selectedGroup = selectedSpace
    ? groups.find(g => g.spaceIds.includes(selectedSpace.id))
    : undefined;

  return (
    <Panel position="full">
      <div className="bg-stone-100 w-full md:w-80 flex-shrink-0 border-b md:border-b-0 md:border-r border-stone-200 flex flex-col md:h-full max-h-[40vh] md:max-h-none">
        <PanelHeader
          onClose={onClose}
          className="p-4 md:p-6 bg-white border-b border-stone-200 items-center">
          <div>
            <h2 className="text-xl md:text-2xl font-bold text-stone-900">
              {building.name}
            </h2>
            <DescriptionRenderer
              description={building.description}
              onInternalLinkClick={onInternalLinkClick}
              className="text-stone-500 text-xs md:text-sm mt-1"
            />
          </div>
        </PanelHeader>

        {building.floors && (
          <FloorSelector
            floors={building.floors}
            activeFloorId={activeFloorId}
            onSelectFloor={floorId => {
              setActiveFloorId(floorId);
              setSelectedSpace(null);
            }}
          />
        )}
      </div>

      <div className="flex-1 bg-stone-50 relative overflow-y-auto flex flex-col items-center p-4 md:p-8">
        <div className="w-full max-w-4xl mb-6 md:mb-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h3 className="text-xl md:text-2xl font-bold text-stone-800 mb-1 md:mb-2">
                {building.name} - {activeFloor?.name}
              </h3>
              <p className="text-stone-500">
                この階にある教室・施設の一覧です。
              </p>
            </div>

            <div className="flex bg-stone-200/50 p-1 rounded-lg">
              <button
                onClick={() => setViewMode("list")}
                className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${
                  viewMode === "list"
                    ? "bg-white text-blue-600 shadow-sm"
                    : "text-stone-500 hover:text-stone-700"
                }`}>
                <List className="w-4 h-4" />
                施設一覧
              </button>
              <button
                onClick={() => setViewMode("map")}
                className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${
                  viewMode === "map"
                    ? "bg-white text-blue-600 shadow-sm"
                    : "text-stone-500 hover:text-stone-700"
                }`}>
                <MapIcon className="w-4 h-4" />
                マップ
              </button>
            </div>
          </div>
        </div>

        {viewMode === "list" ? (
          <RoomList
            spaces={activeFloor?.spaces || []}
            groups={groups}
            onSpaceClick={handleRoomClick}
          />
        ) : activeFloor ? (
          <FloorMap
            floor={activeFloor}
            onRoomClick={handleRoomClick}
            initialRoomId={initialRoomId}
            verticalLinks={building.verticalLinks}
            onMoveFloor={floorId => {
              setActiveFloorId(floorId);
              setSelectedSpace(null);
            }}
            onInternalLinkClick={onInternalLinkClick}
          />
        ) : null}
      </div>

      <AnimatePresence>
        {selectedSpace && activeFloor && selectedSpace.type !== "stairs" && (
          <RoomDetailModal
            key={`space-detail-${selectedSpace.id}`}
            space={selectedSpace}
            group={selectedGroup}
            building={building}
            floorName={activeFloor.name}
            onClose={() => setSelectedSpace(null)}
            onInternalLinkClick={onInternalLinkClick}
          />
        )}
        {selectedSpace && activeFloor && selectedSpace.type === "stairs" && (
          <StairsModal
            key={`stairs-${selectedSpace.id}`}
            space={selectedSpace}
            building={building}
            currentFloorId={activeFloor.id}
            onClose={() => setSelectedSpace(null)}
            onMoveFloor={floorId => {
              setActiveFloorId(floorId);
              setSelectedSpace(null);
            }}
          />
        )}
      </AnimatePresence>
    </Panel>
  );
}
