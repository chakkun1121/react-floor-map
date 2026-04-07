export function generateMapStructuredData(data: any): string {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Map",
    name: data.title || "Facility Map",
    description:
      typeof data.description === "string"
        ? data.description
        : data.description?.content,
    hasMap: data.image?.url,
    spatialCoverage: data.areas.map((area: any) => {
      const areaNode: any = {
        "@type": area.type === "building" ? "Building" : "Place",
        "@id": area.id,
        name: area.name,
        description:
          typeof area.description === "string"
            ? area.description
            : area.description?.content,
      };

      if (area.type === "building" && area.floors) {
        areaNode.containsPlace = area.floors.map((floor: any) => ({
          "@type": "Place",
          "@id": floor.id,
          name: floor.name,
          description:
            typeof floor.description === "string"
              ? floor.description
              : floor.description?.content,
          containsPlace: floor.spaces
            ? floor.spaces.map((space: any) => ({
                "@type": "Room",
                "@id": space.id,
                name: space.name,
                description:
                  typeof space.description === "string"
                    ? space.description
                    : space.description?.content,
                additionalType:
                  space.type === "toilet"
                    ? "https://schema.org/Toilet"
                    : undefined,
              }))
            : undefined,
        }));
      }
      return areaNode;
    }),
    about: data.groups
      ? data.groups.map((group: any) => ({
          "@type": "Organization",
          "@id": group.id,
          name: group.name,
          description:
            typeof group.description === "string"
              ? group.description
              : group.description?.content,
        }))
      : undefined,
  };

  return JSON.stringify(jsonLd);
}

export function generateMapScreenReaderHtml(data: any): string {
  let html = `<div style="position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);whiteSpace:nowrap;border:0;">`;
  html += `<h2>${data.title || "Map Data"}</h2>`;
  if (data.description) {
    const desc =
      typeof data.description === "string"
        ? data.description
        : data.description.content;
    html += `<p>${desc}</p>`;
  }

  html += `<h3>エリア一覧</h3><ul>`;
  data.areas.forEach((area: any) => {
    html += `<li><h4>${area.name}</h4>`;
    if (area.description) {
      const desc =
        typeof area.description === "string"
          ? area.description
          : area.description.content;
      html += `<p>${desc}</p>`;
    }

    if (area.type === "building" && area.floors) {
      html += `<h5>階層一覧</h5><ul>`;
      area.floors.forEach((floor: any) => {
        html += `<li><h6>${floor.name}</h6>`;
        if (floor.description) {
          const desc =
            typeof floor.description === "string"
              ? floor.description
              : floor.description.content;
          html += `<p>${desc}</p>`;
        }
        if (floor.spaces && floor.spaces.length > 0) {
          html += `<ul>`;
          floor.spaces.forEach((space: any) => {
            let spaceText = space.name;
            if (space.description) {
              const desc =
                typeof space.description === "string"
                  ? space.description
                  : space.description.content;
              spaceText += ` - ${desc}`;
            }
            html += `<li>${spaceText}</li>`;
          });
          html += `</ul>`;
        }
        html += `</li>`;
      });
      html += `</ul>`;
    }
    html += `</li>`;
  });
  html += `</ul>`;

  if (data.groups && data.groups.length > 0) {
    html += `<h3>実施団体・テナント一覧</h3><ul>`;
    data.groups.forEach((group: any) => {
      html += `<li><h4>${group.name}</h4>`;
      if (group.description) {
        const desc =
          typeof group.description === "string"
            ? group.description
            : group.description.content;
        html += `<p>${desc}</p>`;
      }
      if (group.spaceIds && group.spaceIds.length > 0) {
        html += `<p>場所ID: ${group.spaceIds.join(", ")}</p>`;
      }
      html += `</li>`;
    });
    html += `</ul>`;
  }
  html += `</div>`;
  return html;
}
