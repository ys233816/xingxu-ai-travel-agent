// A named entrance is part of the visit to its parent attraction.
export function parentAttraction(place, places) {
  const name = String(place?.name ?? place?.title ?? "");
  return places.find((candidate) => {
    const parent = String(candidate.name ?? candidate.title ?? "");
    if (!parent || parent === name) return false;
    if (/避暑山庄/.test(parent) && !/门|入口|出口/.test(parent) && /丽正门/.test(name)) return true;
    return parent.length >= 4 && name.startsWith(parent)
      && /^[-－·（(].*(?:门|入口|出口|售票处|游客中心)[）)]?$/.test(name.slice(parent.length));
  }) ?? null;
}

export function independentAttractions(places) {
  return places.filter((place) => !parentAttraction(place, places));
}
