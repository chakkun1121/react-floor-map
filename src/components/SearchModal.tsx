import React, { useEffect, useRef } from "react";
import { Search, MapPin, Building, DoorOpen } from "lucide-react";
import { Area, Floor, Space, MapData } from "../types/map";
import { useSearch } from "../hooks/useSearch";
import { Modal, ModalHeader } from "./ui/Modal";

export type SearchResult = {
  id: string;
  type: "area" | "space";
  area: Area;
  floor?: Floor;
  space?: Space;
  title: string;
  subtitle: string;
  score: number;
};

type SearchModalProps = {
  data: MapData;
  onClose: () => void;
  onSelectResult: (result: SearchResult) => void;
};

export function SearchModal({
  data,
  onClose,
  onSelectResult,
}: SearchModalProps) {
  const { query, setQuery, results, selectedIndex, setSelectedIndex } =
    useSearch(data);
  const inputRef = useRef<HTMLInputElement>(null);
  const resultsContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.nativeEvent.isComposing) return; // IME入力中は無視

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex(prev => (prev < results.length - 1 ? prev + 1 : prev));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex(prev => (prev > 0 ? prev - 1 : prev));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (
        results.length > 0 &&
        selectedIndex >= 0 &&
        selectedIndex < results.length
      ) {
        const selectedResult = results[selectedIndex];
        if (selectedResult) {
          onSelectResult(selectedResult);
        }
      }
    }
  };

  useEffect(() => {
    if (resultsContainerRef.current && selectedIndex >= 0) {
      const selectedElement = resultsContainerRef.current.children[
        selectedIndex
      ] as HTMLElement;
      if (selectedElement) {
        selectedElement.scrollIntoView({
          block: "nearest",
          behavior: "smooth",
        });
      }
    }
  }, [selectedIndex]);

  return (
    <Modal
      onClose={onClose}
      animation="slide-down"
      backdropClassName="flex-col bg-stone-100/90 backdrop-blur-sm sm:p-4"
      className="w-full sm:max-w-2xl sm:mx-auto h-full sm:h-auto sm:max-h-[85vh] !rounded-none sm:!rounded-2xl">
      <ModalHeader
        onClose={onClose}
        className="p-4 border-b border-stone-200 bg-white items-center">
        <div className="flex items-center gap-3 flex-1">
          <Search className="w-5 h-5 text-stone-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            placeholder="教室名、施設名で検索..."
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            className="flex-1 bg-transparent border-none outline-none text-stone-800 placeholder-stone-400 text-lg"
          />
        </div>
      </ModalHeader>

      <div className="flex-1 overflow-y-auto p-2 sm:p-4">
        {query.trim() === "" ? (
          <div className="text-center py-12 text-stone-400">
            <Search className="w-12 h-12 mx-auto mb-3 opacity-20" />
            <p>検索キーワードを入力してください</p>
          </div>
        ) : results.length === 0 ? (
          <div className="text-center py-12 text-stone-500">
            <p>「{query}」に一致する場所は見つかりませんでした</p>
          </div>
        ) : (
          <div className="flex flex-col gap-2" ref={resultsContainerRef}>
            {results.map((result, index) => (
              <button
                key={result.id}
                onClick={() => onSelectResult(result)}
                onMouseEnter={() => setSelectedIndex(index)}
                className={`flex items-center gap-4 p-3 sm:p-4 bg-white border rounded-xl transition-all text-left group ${
                  selectedIndex === index
                    ? "border-blue-400 shadow-md ring-2 ring-blue-100"
                    : "border-stone-200 hover:border-blue-300 hover:shadow-sm"
                }`}>
                <div
                  className={`p-3 rounded-lg transition-colors shrink-0 ${
                    selectedIndex === index
                      ? "bg-blue-100"
                      : "bg-stone-100 group-hover:bg-blue-50"
                  }`}>
                  {result.type === "area" ? (
                    result.area.type === "building" ? (
                      <Building
                        className={`w-5 h-5 ${selectedIndex === index ? "text-blue-600" : "text-stone-500 group-hover:text-blue-600"}`}
                      />
                    ) : (
                      <MapPin
                        className={`w-5 h-5 ${selectedIndex === index ? "text-blue-600" : "text-stone-500 group-hover:text-blue-600"}`}
                      />
                    )
                  ) : (
                    <DoorOpen
                      className={`w-5 h-5 ${selectedIndex === index ? "text-blue-600" : "text-stone-500 group-hover:text-blue-600"}`}
                    />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div
                    className={`font-bold text-base truncate transition-colors ${
                      selectedIndex === index
                        ? "text-blue-700"
                        : "text-stone-800 group-hover:text-blue-600"
                    }`}>
                    {result.title}
                  </div>
                  <div
                    className={`text-sm mt-0.5 truncate ${
                      selectedIndex === index
                        ? "text-blue-500"
                        : "text-stone-500"
                    }`}>
                    {result.subtitle}
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </Modal>
  );
}
