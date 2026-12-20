export type LayoutKind = 'cabinet' | 'small';

export const CABINET_WIDTH = 893;
export const CABINET_HEIGHT = 692;
export const CABINET_MARGIN = 16;
export const SMALL_SCREEN_BELOW_WIDTH = CABINET_WIDTH + CABINET_MARGIN * 2;
export const SMALL_SCREEN_BELOW_HEIGHT = CABINET_HEIGHT + CABINET_MARGIN * 2;

export function resolveLayout(width: number, height: number): LayoutKind {
  return width >= SMALL_SCREEN_BELOW_WIDTH && height >= SMALL_SCREEN_BELOW_HEIGHT
    ? 'cabinet'
    : 'small';
}
