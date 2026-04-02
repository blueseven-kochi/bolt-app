export const LOCATION_MAPPING: Record<string, string> = {
  "清和幼稚園": "清和幼稚園",
  "清和かじか園": "清和幼稚園",
  "清和まつば園": "清和幼稚園",
  "清和幼稚園みどりの丘": "みどりの丘",
  "みどりの丘": "みどりの丘",
  "清和なずな園": "みどりの丘",
  "清和さわらび園": "みどりの丘",
  "南万々テナント": "南万々テナント",
  "外部": "外部",
};

export const normalizeLocation = (location: string): string => {
  return LOCATION_MAPPING[location] || location;
};

export const DISPLAY_LOCATIONS = ["清和幼稚園", "みどりの丘", "南万々テナント", "外部"];
