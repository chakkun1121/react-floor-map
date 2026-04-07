import React from "react";
import { MapData, Area, Floor, Space, Group } from "../types/map";

export function MapScreenReaderText({ data }: { data: MapData }) {
  // A visually hidden component to expose the structured information of the map.
  return (
    <div
      style={{
        position: "absolute",
        width: "1px",
        height: "1px",
        padding: "0",
        margin: "-1px",
        overflow: "hidden",
        clip: "rect(0,0,0,0)",
        whiteSpace: "nowrap",
        border: "0",
      }}>
      <h2>{data.title || "Map Data"}</h2>
      {data.description && (
        <p>
          {typeof data.description === "string"
            ? data.description
            : data.description.content}
        </p>
      )}

      <h3>エリア一覧</h3>
      <ul>
        {data.areas.map((area: Area) => (
          <li key={area.id}>
            <h4>{area.name}</h4>
            {area.aliases && area.aliases.length > 0 && (
              <p>別名: {area.aliases.join(", ")}</p>
            )}
            {area.description && (
              <p>
                {typeof area.description === "string"
                  ? area.description
                  : area.description.content}
              </p>
            )}

            {area.type === "building" && area.floors && (
              <>
                <h5>階層一覧</h5>
                <ul>
                  {area.floors.map((floor: Floor) => (
                    <li key={floor.id}>
                      <h6>{floor.name}</h6>
                      {floor.description && (
                        <p>
                          {typeof floor.description === "string"
                            ? floor.description
                            : floor.description.content}
                        </p>
                      )}
                      {floor.spaces && floor.spaces.length > 0 && (
                        <ul>
                          {floor.spaces.map((space: Space) => (
                            <li key={space.id}>
                              {space.name}
                              {space.aliases && space.aliases.length > 0 && (
                                <span> (別名: {space.aliases.join(", ")})</span>
                              )}
                              {space.description && (
                                <span>
                                  {" - "}
                                  {typeof space.description === "string"
                                    ? space.description
                                    : space.description.content}
                                </span>
                              )}
                            </li>
                          ))}
                        </ul>
                      )}
                    </li>
                  ))}
                </ul>
              </>
            )}
          </li>
        ))}
      </ul>

      {data.groups && data.groups.length > 0 && (
        <>
          <h3>実施団体・テナント一覧</h3>
          <ul>
            {data.groups.map((group: Group) => (
              <li key={group.id}>
                <h4>{group.name}</h4>
                {group.description && (
                  <p>
                    {typeof group.description === "string"
                      ? group.description
                      : group.description.content}
                  </p>
                )}
                {group.spaceIds && group.spaceIds.length > 0 && (
                  <p>場所ID: {group.spaceIds.join(", ")}</p>
                )}
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
