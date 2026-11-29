const WEBP = {
  workshop: "workshop.webp",
  competition: "gaming.webp",
  cultural: "cul_night.webp",
  career: "career_fair.webp",
  sports: "sports.webp",
  hackathon: "hackathon.webp",
  music: "liveMusic.webp",
  fest: "fest.webp",
};

export const assetOf = (name) => `/${WEBP[name] || `${name}.svg`}`;
