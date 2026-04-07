import { useState, useEffect } from "react";
import { MapData } from "../types/map";
import { SearchResult } from "../components/SearchModal";

export function useSearch(data: MapData) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }

    const q = query.toLowerCase();

    const hiraToKata = (str: string) => {
      return str.replace(/[\u3041-\u3096]/g, function (match) {
        const chr = match.charCodeAt(0) + 0x60;
        return String.fromCharCode(chr);
      });
    };

    const qKata = hiraToKata(q);
    const newResults: SearchResult[] = [];

    data.areas.forEach(area => {
      let areaScore = 0;

      if (
        area.name.toLowerCase().includes(q) ||
        area.name.toLowerCase().includes(qKata)
      )
        areaScore = Math.max(areaScore, 70);
      if (
        area.aliases?.some(
          alias =>
            alias.toLowerCase().includes(q) ||
            alias.toLowerCase().includes(qKata),
        )
      )
        areaScore = Math.max(areaScore, 50);
      if (
        area.id.toLowerCase().includes(q) ||
        area.id.toLowerCase().includes(qKata)
      )
        areaScore = Math.max(areaScore, 40);

      const descText =
        typeof area.description === "string"
          ? area.description
          : area.description?.content || "";
      if (
        descText.toLowerCase().includes(q) ||
        descText.toLowerCase().includes(qKata)
      )
        areaScore = Math.max(areaScore, 30);

      if (areaScore > 0) {
        newResults.push({
          id: `area-${area.id}`,
          type: "area",
          area,
          title: area.name,
          subtitle: area.type === "building" ? "建物" : "施設・スポット",
          score: areaScore,
        });
      }

      if (area.type === "building" && area.floors) {
        area.floors.forEach(floor => {
          if (floor.spaces) {
            floor.spaces.forEach(space => {
              let spaceScore = 0;
              const group = data.groups?.find(g =>
                g.spaceIds.includes(space.id),
              );

              if (
                space.name.toLowerCase().includes(q) ||
                space.name.toLowerCase().includes(qKata)
              )
                spaceScore = Math.max(spaceScore, 70);
              if (
                group &&
                (group.name.toLowerCase().includes(q) ||
                  group.name.toLowerCase().includes(qKata))
              )
                spaceScore = Math.max(spaceScore, 60);
              if (
                space.aliases?.some(
                  alias =>
                    alias.toLowerCase().includes(q) ||
                    alias.toLowerCase().includes(qKata),
                )
              )
                spaceScore = Math.max(spaceScore, 50);
              if (
                space.id.toLowerCase().includes(q) ||
                space.id.toLowerCase().includes(qKata)
              )
                spaceScore = Math.max(spaceScore, 40);

              const spaceDescText =
                typeof space.description === "string"
                  ? space.description
                  : space.description?.content || "";
              if (
                spaceDescText.toLowerCase().includes(q) ||
                spaceDescText.toLowerCase().includes(qKata)
              )
                spaceScore = Math.max(spaceScore, 30);

              if (group) {
                const groupDescText =
                  typeof group.description === "string"
                    ? group.description
                    : group.description?.content || "";
                if (
                  groupDescText.toLowerCase().includes(q) ||
                  groupDescText.toLowerCase().includes(qKata)
                )
                  spaceScore = Math.max(spaceScore, 20);
              }

              if (spaceScore > 0) {
                newResults.push({
                  id: `space-${area.id}-${floor.id}-${space.id}`,
                  type: "space",
                  area,
                  floor,
                  space,
                  title: space.name,
                  subtitle: group
                    ? `${area.name} ${floor.name} - ${group.name}`
                    : `${area.name} ${floor.name}`,
                  score: spaceScore,
                });
              }
            });
          }
        });
      }
    });

    newResults.sort((a, b) => b.score - a.score);

    setResults(newResults);
    setSelectedIndex(0);
  }, [query, data]);

  return {
    query,
    setQuery,
    results,
    selectedIndex,
    setSelectedIndex,
  };
}
