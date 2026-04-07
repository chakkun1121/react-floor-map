import React from "react";
import { DoorOpen, Users } from "lucide-react";
import { Space, Group, BuildingArea } from "../types/map";
import { Modal, ModalHeader } from "./ui/Modal";
import { DescriptionRenderer } from "./DescriptionRenderer";

type RoomDetailModalProps = {
  space: Space;
  group?: Group;
  building: BuildingArea;
  floorName: string;
  onClose: () => void;
  onInternalLinkClick?: (id: string) => void;
};

export function RoomDetailModal({
  space,
  group,
  building,
  floorName,
  onClose,
  onInternalLinkClick,
}: RoomDetailModalProps) {
  const title = group ? group.name : space.name;
  const subtitle = group
    ? `${building.name} ${floorName} (${space.name})`
    : `${building.name} ${floorName}`;
  const description = group
    ? group.description
    : space.description || "詳細情報はありません。";

  return (
    <Modal onClose={onClose}>
      <ModalHeader
        onClose={onClose}
        className="p-4 md:p-5 border-b border-stone-200 bg-stone-50 items-start">
        <div className="flex items-start gap-3 min-w-0">
          <div className="bg-blue-100 p-2 md:p-3 rounded-xl mt-1 shrink-0">
            {group ? (
              <Users className="w-5 h-5 md:w-6 md:h-6 text-blue-600" />
            ) : (
              <DoorOpen className="w-5 h-5 md:w-6 md:h-6 text-blue-600" />
            )}
          </div>
          <div className="min-w-0 pr-2">
            <h2 className="text-lg md:text-xl font-bold text-stone-900 truncate">
              {title}
            </h2>
            <p className="text-xs md:text-sm text-stone-500 mt-1 font-medium truncate">
              {subtitle}
            </p>
          </div>
        </div>
      </ModalHeader>

      <div className="overflow-y-auto p-4 md:p-6 bg-white flex-1">
        <DescriptionRenderer
          description={description}
          onInternalLinkClick={onInternalLinkClick}
          className="prose prose-sm md:prose-stone max-w-none prose-headings:font-bold prose-a:text-blue-600 prose-img:rounded-xl"
        />
      </div>
    </Modal>
  );
}
