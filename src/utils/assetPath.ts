const BASE_URL = import.meta.env.BASE_URL;

export function assetPath(relativePath: string): string {
  const clean = relativePath.replace(/^\/+/, "");
  return `${BASE_URL}${clean}`;
}

export const ASSETS = {
  arenaMeadow: assetPath("assets/bg/arena-meadow.jpg"),
  forestBg: assetPath("assets/bg/arena-meadow.jpg"),
  hero: {
    shadow: assetPath("assets/hero/shadow.png"),
    capeBack: assetPath("assets/hero/cape-back.png"),
    capeCollar: assetPath("assets/hero/cape-collar.png"),
    backArm: assetPath("assets/hero/back-arm.png"),
    legs: assetPath("assets/hero/legs.png"),
    torso: assetPath("assets/hero/torso.png"),
    frontArmWand: assetPath("assets/hero/front-arm-wand.png"),
    headIdle: assetPath("assets/hero/head-idle.png"),
    headFocus: assetPath("assets/hero/head-focus.png"),
    headAttack: assetPath("assets/hero/head-attack.png"),
    headHurt: assetPath("assets/hero/head-hurt.png"),
    headCelebrate: assetPath("assets/hero/head-celebrate.png"),
  },
  monster: {
    slimeIdle: assetPath("assets/monster/slime-idle.png"),
    slimeTelegraph: assetPath("assets/monster/slime-telegraph.png"),
    slimeHurt: assetPath("assets/monster/slime-hurt.png"),
    slimeLowHp: assetPath("assets/monster/slime-lowhp.png"),
    slimeCrown: assetPath("assets/monster/slime-crown.png"),
    slimeShadow: assetPath("assets/monster/slime-shadow.png"),
    mushroom: assetPath("assets/monster-mushroom.png"),
    bat: assetPath("assets/monster-bat.png"),
    dragon: assetPath("assets/boss-dragon.png"),
  },
  vfx: {
    spellTopic: assetPath("assets/vfx/spell-topic.png"),
    spellBonus: assetPath("assets/vfx/spell-bonus.png"),
    hitBurst: assetPath("assets/vfx/hit-burst.png"),
    shieldBubble: assetPath("assets/vfx/shield-bubble.png"),
    heart: assetPath("assets/vfx/heart.png"),
    star: assetPath("assets/vfx/star.png"),
  },
} as const;

const PRELOAD_LIST: string[] = [
  ASSETS.arenaMeadow,
  ASSETS.hero.shadow,
  ASSETS.hero.capeBack,
  ASSETS.hero.capeCollar,
  ASSETS.hero.backArm,
  ASSETS.hero.legs,
  ASSETS.hero.torso,
  ASSETS.hero.frontArmWand,
  ASSETS.hero.headIdle,
  ASSETS.hero.headFocus,
  ASSETS.hero.headAttack,
  ASSETS.hero.headHurt,
  ASSETS.hero.headCelebrate,
  ASSETS.monster.slimeIdle,
  ASSETS.monster.slimeTelegraph,
  ASSETS.monster.slimeHurt,
  ASSETS.monster.slimeLowHp,
  ASSETS.monster.slimeCrown,
  ASSETS.monster.slimeShadow,
  ASSETS.vfx.spellTopic,
  ASSETS.vfx.spellBonus,
  ASSETS.vfx.hitBurst,
  ASSETS.vfx.shieldBubble,
  ASSETS.vfx.heart,
  ASSETS.vfx.star,
];

let preloadPromise: Promise<void> | null = null;

export function preloadGameAssets(): Promise<void> {
  if (preloadPromise) return preloadPromise;
  if (typeof window === "undefined") return Promise.resolve();

  preloadPromise = Promise.all(
    PRELOAD_LIST.map(
      (src) =>
        new Promise<void>((resolve) => {
          const img = new Image();
          img.onload = () => resolve();
          img.onerror = () => resolve();
          img.src = src;
        })
    )
  ).then(() => undefined);

  return preloadPromise;
}
