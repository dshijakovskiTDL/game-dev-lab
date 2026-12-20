import { isTheme, type Theme } from './theme';

const ARROW_KEY_STEPS: Partial<Record<string, 1 | -1>> = {
  ArrowLeft: -1,
  ArrowUp: -1,
  ArrowRight: 1,
  ArrowDown: 1,
};

/**
 * Keyboard behaviour for a theme radio group: arrows move focus without selecting,
 * Enter selects the focused theme.
 */
export function handleThemeRadioKey(event: KeyboardEvent, select: (theme: Theme) => void): void {
  const radio = event.target;
  if (!(radio instanceof HTMLInputElement)) {
    return;
  }
  if (event.key === 'Enter' && isTheme(radio.value)) {
    event.preventDefault();
    radio.checked = true;
    select(radio.value);
    return;
  }
  const step = ARROW_KEY_STEPS[event.key];
  if (!step) {
    return;
  }
  event.preventDefault();
  const radios = [
    ...(radio.closest('fieldset')?.querySelectorAll<HTMLInputElement>('input[type="radio"]') ?? []),
  ];
  radios[radios.indexOf(radio) + step]?.focus();
}
