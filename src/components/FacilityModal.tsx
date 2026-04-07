import React, { useState } from "react";
import { AnimatePresence } from "motion/react";
import { ZoomIn } from "lucide-react";
import { Area } from "../types/map";
import { ImageModal } from "./ImageModal";
import { Panel, PanelHeader } from "./ui/Panel";
import { DescriptionRenderer } from "./DescriptionRenderer";

type FacilityModalProps = {
  area: Area;
  onClose: () => void;
  onInternalLinkClick?: (id: string) => void;
};

export function FacilityModal({
  area,
  onClose,
  onInternalLinkClick,
}: FacilityModalProps) {
  const [selectedImageIndex, setSelectedImageIndex] = useState<number | null>(
    null,
  );

  return (
    <>
      <Panel position="floating">
        <PanelHeader
          onClose={onClose}
          className="p-4 md:p-5 overflow-y-auto flex-1 border-b-0 bg-transparent items-start">
          <h3 className="text-base md:text-lg font-bold text-stone-900 leading-tight">
            {area.name}
          </h3>
        </PanelHeader>

        <div className="p-4 md:p-5 overflow-y-auto flex-1 pt-0">
          {area.images && area.images.length > 0 && (
            <div className="mb-4 flex overflow-x-auto gap-2 pb-2 snap-x [&::-webkit-scrollbar]:h-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-stone-300 [&::-webkit-scrollbar-thumb]:rounded-full">
              {area.images.map((img, idx) => (
                <div
                  key={img.url || idx}
                  className={`relative group cursor-pointer shrink-0 snap-center ${area.images!.length === 1 ? "w-full" : ""}`}
                  onClick={() => setSelectedImageIndex(idx)}>
                  <img
                    src={img.url}
                    alt={img.alt || area.name}
                    width={img.width}
                    height={img.height}
                    className={`object-cover rounded-lg border border-stone-200 transition-opacity group-hover:opacity-90 ${area.images!.length === 1 ? "w-full h-auto max-h-64" : "h-40 w-auto"}`}
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors rounded-lg flex items-center justify-center">
                    <ZoomIn className="w-6 h-6 text-white opacity-0 group-hover:opacity-100 transition-opacity drop-shadow-md" />
                  </div>
                </div>
              ))}
            </div>
          )}

          <DescriptionRenderer
            description={area.description}
            onInternalLinkClick={onInternalLinkClick}
            className="text-stone-600 text-sm leading-relaxed prose prose-sm prose-stone max-w-none prose-a:text-blue-600"
          />
        </div>
        <div className="bg-stone-50/80 px-4 py-2 md:px-5 md:py-3 border-t border-stone-100 shrink-0">
          <span className="text-[10px] md:text-xs font-medium text-stone-500 uppercase tracking-wider">
            Location Info
          </span>
        </div>
      </Panel>

      <AnimatePresence>
        {selectedImageIndex !== null && area.images && (
          <ImageModal
            images={area.images.map(img => ({
              url: img.url,
              alt: img.alt || area.name,
            }))}
            initialIndex={selectedImageIndex}
            onClose={() => setSelectedImageIndex(null)}
          />
        )}
      </AnimatePresence>
    </>
  );
}
