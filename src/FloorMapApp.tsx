import React, { useEffect, useRef, useState } from "react";
import { MapPin, Search, Loader2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { MapControls } from "./components/MapControls";
import { FacilityModal } from "./components/FacilityModal";
import { BuildingModal } from "./components/BuildingModal";
import { ToiletListModal } from "./components/ToiletListModal";
import { SearchModal, SearchResult } from "./components/SearchModal";
import { MapCanvas } from "./components/MapCanvas";
import { useMap } from "./hooks/useMap";
import { MapData } from "./types/map";

export type FloorMapAppProps = {
  data: MapData;
};

export function FloorMapApp({ data }: FloorMapAppProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [showToiletList, setShowToiletList] = useState(false);
  const [showSearch, setShowSearch] = useState(false);

  const {
    transform,
    selectedArea,
    setSelectedArea,
    activeFloorId,
    activeRoomId,
    setActiveRoomId,
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
    zoomIn,
    zoomOut,
    resetTransform,
    focusOnArea,
  } = useMap(image, canvasRef, data.areas, true, data.image?.maxScale || 10);

  const handleInternalLink = (id: string) => {
    // Search in areas
    const area = data.areas.find(a => a.id === id);
    if (area) {
      focusOnArea(
        area,
        area.type === "building"
          ? area.defaultFloorId || area.floors?.[0]?.id || null
          : null,
      );
      return;
    }

    // Search in spaces
    for (const a of data.areas) {
      if (a.type === "building" && a.floors) {
        for (const f of a.floors) {
          const space = f.spaces?.find(s => s.id === id);
          if (space) {
            focusOnArea(a, f.id);
            setActiveRoomId(space.id);
            return;
          }
        }
      }
    }
  };

  useEffect(() => {
    if (!data.image) return;
    const img = new Image();
    img.src = data.image.url;
    img.width = data.image.width;
    img.height = data.image.height;
    img.onload = () => {
      setImage(img);
    };
  }, [data.image]);

  const handleSelectToilet = (
    buildingId: string,
    floorId: string,
    spaceId: string,
  ) => {
    const building = data.areas.find(h => h.id === buildingId);
    if (building) {
      focusOnArea(building, floorId);
      setActiveRoomId(spaceId);
      setShowToiletList(false);
    }
  };

  const handleSelectSearchResult = (result: SearchResult) => {
    let floorId = null;
    let spaceId = null;
    if (result.floor) {
      floorId = result.floor.id;
    } else if (
      result.area.type === "building" &&
      result.area.floors &&
      result.area.floors.length > 0
    ) {
      floorId = result.area.defaultFloorId || result.area.floors[0]?.id;
    }

    if (result.space) {
      spaceId = result.space.id;
    }

    focusOnArea(result.area, floorId || null);
    setActiveRoomId(spaceId);
    setShowSearch(false);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "/") {
        e.preventDefault();
        setShowSearch(true);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <div className="flex flex-col h-screen w-full bg-stone-100 overflow-hidden font-sans">
      <header className="bg-white shadow-sm z-10 px-4 md:px-6 py-3 md:py-4 flex items-center justify-between shrink-0">
        <div
          className="flex items-center gap-2 min-w-0 cursor-pointer hover:opacity-80 transition-opacity"
          onClick={() => {
            resetTransform();
            setSelectedArea(null);
            setActiveRoomId(null);
          }}>
          <MapPin className="text-blue-600 shrink-0 w-5 h-5 md:w-6 md:h-6" />
          <h1 className="text-base md:text-xl font-bold text-stone-800 truncate">
            {data.title}
          </h1>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => setShowSearch(true)}
            className="p-2 text-stone-500 hover:bg-stone-100 rounded-full transition-colors">
            <Search className="w-5 h-5 md:w-6 md:h-6" />
          </button>
          <button
            onClick={() => setShowToiletList(true)}
            className="hidden md:block px-4 py-2 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg text-sm font-bold transition-colors shadow-sm border border-blue-200 shrink-0">
            トイレ一覧
          </button>
        </div>
      </header>

      <main className="flex-1 relative overflow-hidden">
        <AnimatePresence>
          {!image && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 flex flex-col items-center justify-center bg-stone-100/80 z-20 backdrop-blur-sm">
              <Loader2 className="w-8 h-8 text-blue-600 animate-spin mb-4" />
              <p className="text-stone-600 font-medium">
                マップを読み込み中...
              </p>
            </motion.div>
          )}
        </AnimatePresence>
        <MapCanvas
          canvasRef={canvasRef}
          image={image}
          areas={data.areas}
          transform={transform}
          selectedArea={selectedArea}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
        />

        <MapControls
          onZoomIn={zoomIn}
          onZoomOut={zoomOut}
          onReset={resetTransform}
        />

        <div className="absolute bottom-6 left-6 z-10 md:hidden">
          <button
            onClick={() => setShowToiletList(true)}
            className="flex items-center justify-center gap-2 px-4 py-3 bg-white text-stone-700 rounded-full shadow-lg border border-stone-200 font-bold text-sm">
            <MapPin className="w-4 h-4 text-blue-600" />
            トイレ一覧
          </button>
        </div>

        <AnimatePresence>
          {showSearch && (
            <SearchModal
              key="search-modal"
              data={data}
              onClose={() => setShowSearch(false)}
              onSelectResult={handleSelectSearchResult}
            />
          )}

          {showToiletList && (
            <ToiletListModal
              key="toilet-list-modal"
              data={data}
              onClose={() => setShowToiletList(false)}
              onSelectToilet={handleSelectToilet}
            />
          )}

          {(selectedArea?.type === "outdoor" ||
            selectedArea?.type === "landmark") && (
            <FacilityModal
              key={`facility-${selectedArea.id}`}
              area={selectedArea}
              onClose={() => setSelectedArea(null)}
              onInternalLinkClick={handleInternalLink}
            />
          )}

          {selectedArea && selectedArea.type === "building" && (
            <BuildingModal
              key={`building-${selectedArea.id}`}
              building={selectedArea}
              groups={data.groups || []}
              initialFloorId={activeFloorId}
              initialRoomId={activeRoomId}
              onClose={() => {
                setSelectedArea(null);
                setActiveRoomId(null);
              }}
              onOpenToiletList={() => setShowToiletList(true)}
              onInternalLinkClick={handleInternalLink}
            />
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
