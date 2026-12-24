/**
 * Per-frame animation channel.
 *
 * A module-level mutable object on purpose: the render loop reads and writes it
 * 60 times a second. Routing that through React state would re-render the UI
 * on every frame. Only one 3D stage exists per page, so a single channel is
 * enough — and it keeps mutation in event handlers and frame loops legal.
 */

export interface CharacterMotion {
  /** 0 = mouth closed, 1 = fully open */
  mouth: number;
  speaking: boolean;
  /** 0 = hands off the keyboard, 1 = typing */
  typing: number;
  /** Normalised pointer position, -1..1 */
  gazeX: number;
  gazeY: number;
  /** 0 = look at the visitor, 1 = look at the laptop */
  lookLaptop: number;
  /** 0 = neutral idle, 1 = brief natural glance at the laptop while idle */
  glance: number;
  greeting: number;
}

export const characterMotion: CharacterMotion = {
  mouth: 0,
  speaking: false,
  typing: 0,
  gazeX: 0,
  gazeY: 0,
  lookLaptop: 0,
  glance: 0,
  greeting: 0,
};

export function setGaze(x: number, y: number): void {
  characterMotion.gazeX = x;
  characterMotion.gazeY = y;
}
