import React from "react";
import {
  ChevronRight,
  DoorOpen,
  User,
  Users,
  Accessibility,
  Layers,
  ArrowUpDown,
} from "lucide-react";
import { Space, Group } from "../types/map";

type RoomListProps = {
  spaces: Space[];
  groups: Group[];
  onSpaceClick: (space: Space) => void;
};

export function RoomList({ spaces, groups, onSpaceClick }: RoomListProps) {
  const getSpaceIcon = (space: Space) => {
    const isToilet = space.type === "toilet";
    const isStairs = space.type === "stairs";
    if (isToilet) {
      if (space.toiletType === "women")
        return <User className="w-6 h-6 text-red-500" />;
      if (space.toiletType === "both")
        return <Users className="w-6 h-6 text-purple-500" />;
      if (space.toiletType === "multipurpose")
        return <Accessibility className="w-6 h-6 text-green-500" />;
      return <User className="w-6 h-6 text-blue-500" />;
    }
    if (isStairs) {
      return <ArrowUpDown className="w-6 h-6 text-stone-500" />;
    }
    return <DoorOpen className="w-6 h-6 text-blue-500" />;
  };

  const getSpaceIconBg = (space: Space) => {
    const isToilet = space.type === "toilet";
    const isStairs = space.type === "stairs";
    if (isToilet) {
      if (space.toiletType === "women")
        return "bg-red-50 group-hover:bg-red-100";
      if (space.toiletType === "both")
        return "bg-purple-50 group-hover:bg-purple-100";
      if (space.toiletType === "multipurpose")
        return "bg-green-50 group-hover:bg-green-100";
      return "bg-blue-50 group-hover:bg-blue-100";
    }
    if (isStairs) {
      return "bg-stone-100 group-hover:bg-stone-200";
    }
    return "bg-blue-50 group-hover:bg-blue-100";
  };

  if (spaces.length === 0) {
    return (
      <div className="w-full max-w-3xl aspect-[4/3] bg-white rounded-2xl shadow-sm border border-stone-200 flex flex-col items-center justify-center p-8 text-center">
        <Layers className="w-16 h-16 text-stone-300 mb-4" />
        <h3 className="text-xl font-bold text-stone-700 mb-2">
          データがありません
        </h3>
        <p className="text-stone-500 max-w-md mt-4 leading-relaxed">
          この階の教室データはまだ登録されていません。
        </p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-4xl flex flex-col gap-3">
      {spaces.map(space => {
        const group = groups.find(g => g.spaceIds.includes(space.id));
        const description = space.description || group?.name;
        const descriptionText =
          typeof description === "string" ? description : description?.content;

        return (
          <div
            key={space.id}
            onClick={() => onSpaceClick(space)}
            className="bg-white border border-stone-200 rounded-xl p-4 flex items-center gap-4 shadow-sm hover:shadow-md hover:border-blue-300 transition-all cursor-pointer group">
            <div
              className={`p-3 rounded-lg transition-colors ${getSpaceIconBg(space)}`}>
              {getSpaceIcon(space)}
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="font-bold text-stone-800 text-base md:text-lg group-hover:text-blue-600 transition-colors flex flex-wrap items-center gap-2">
                <span className="truncate">{space.name}</span>
                {space.type === "toilet" ? (
                  <div className="flex flex-wrap gap-1">
                    {space.toiletType === "men" && (
                      <span className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded text-xs font-medium whitespace-nowrap">
                        男子
                      </span>
                    )}
                    {space.toiletType === "women" && (
                      <span className="px-2 py-0.5 bg-red-100 text-red-700 rounded text-xs font-medium whitespace-nowrap">
                        女子
                      </span>
                    )}
                    {space.toiletType === "both" && (
                      <span className="px-2 py-0.5 bg-purple-100 text-purple-700 rounded text-xs font-medium whitespace-nowrap">
                        男女共用
                      </span>
                    )}
                    {space.toiletType === "multipurpose" && (
                      <span className="px-2 py-0.5 bg-green-100 text-green-700 rounded text-xs font-medium whitespace-nowrap">
                        多目的
                      </span>
                    )}
                  </div>
                ) : null}
              </h4>
              {descriptionText && (
                <p className="text-xs md:text-sm text-stone-500 mt-1 line-clamp-2">
                  {descriptionText}
                </p>
              )}
            </div>
            <ChevronRight className="w-5 h-5 text-stone-300 group-hover:text-blue-400 transition-colors" />
          </div>
        );
      })}
    </div>
  );
}
