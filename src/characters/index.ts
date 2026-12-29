/**
 * src/characters/index.ts - Public character module exports for Animato.
 */

export { CharacterCard } from "./CharacterCard";
export type { CharacterCardProps } from "./CharacterCard";

export {
  // Constants & Palette
  INK,
  SKIN,
  WHITE,
  MOUTH_DARK,
  TONGUE,
  TEETH,
  SWEAT_BLUE,
  BRASS_GOLD,
  BRASS_HIGHLIGHT,
  BRASS_SHADOW,
  WOOD_BROWN,
  NOINK,
  DEFAULT_OUTFIT,

  // 14-Expression Face System
  CHARACTER_EXPRESSIONS,

  // Drawing Helpers & Props
  Pen,
  drawCharacter,
  drawMagnifyingGlass,
  drawPocketWatch,
  makeHeadBlob,
  blobPts,
  getThickAngle,

  // Texture Caching & Generation
  getCharacterTexture,
  getCharacterCacheKey,
  clearCharacterTextureCache,
  createContactShadowTexture,
  createWallShadowTexture,

  // Math Utilities
  rad,
  clamp,
  mul,
  shade,
  mix,
  rnd,
  rotPts,
  lerp2,
  curve,
  ellPts,
} from "./toon";

export type {
  CharacterExpression,
  PropType,
  CharacterOutfit,
  CharacterDrawOptions,
  BlobDef,
  P2,
  C3,
} from "./toon";
