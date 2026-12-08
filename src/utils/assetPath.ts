export function assetUrl(relativePath: string): string {
  const base = import.meta.env.BASE_URL || "/";
  const cleanBase = base.endsWith("/") ? base : `${base}/`;
  const cleanPath = relativePath.replace(/^\/+/, "");
  return `${cleanBase}${cleanPath}`;
}

export const ASSETS = {
  forestBg: assetUrl("assets/forest-bg.jpg"),
  heroKnight: assetUrl("assets/hero-knight.png"),
  monsters: {
    slime: assetUrl("assets/monster-slime.png"),
    mushroom: assetUrl("assets/monster-mushroom.png"),
    bat: assetUrl("assets/monster-bat.png"),
    dragon: assetUrl("assets/boss-dragon.png"),
  },
} as const;

let preloadStarted = false;

export function preloadGameAssets(): void {
  if (preloadStarted || typeof window === "undefined") return;
  preloadStarted = true;
  const urls = [
    ASSETS.forestBg,
    ASSETS.heroKnight,
    ASSETS.monsters.slime,
    ASSETS.monsters.mushroom,
    ASSETS.monsters.bat,
    ASSETS.monsters.dragon,
  ];
  urls.forEach((src) => {
    const img = new Image();
    img.decoding = "async";
    img.src = src;
  });
}
