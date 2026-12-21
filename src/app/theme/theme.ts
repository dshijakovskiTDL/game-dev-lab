export type Theme = 'cherry' | 'lagoon' | 'bubble';

export const THEMES: readonly { id: Theme; name: string }[] = [
  { id: 'cherry', name: 'Cherry' },
  { id: 'lagoon', name: 'Lagoon' },
  { id: 'bubble', name: 'Bubble' },
];

export function isTheme(value: string): value is Theme {
  return value === 'cherry' || value === 'lagoon' || value === 'bubble';
}
