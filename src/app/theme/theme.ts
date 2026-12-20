export type Theme = 'cherry' | 'bubble' | 'lagoon';

export const THEMES: readonly { id: Theme; name: string }[] = [
  { id: 'cherry', name: 'Cherry' },
  { id: 'bubble', name: 'Bubble' },
  { id: 'lagoon', name: 'Lagoon' },
];

export function isTheme(value: string): value is Theme {
  return value === 'cherry' || value === 'bubble' || value === 'lagoon';
}
