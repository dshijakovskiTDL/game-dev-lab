import { Component, inject, input } from '@angular/core';
import { THEMES, type Theme } from './theme';
import { handleThemeRadioKey } from './theme-radio-keys';
import { ThemeStore } from './theme-store';

const CABINET_CHIP: Record<Theme, string> = {
  cherry: 'd-chip-a',
  bubble: 'd-chip-b',
  lagoon: 'd-chip-c',
};

/**
 * The theme radio group. The cabinet variant is the switcher on the cabinet's top right;
 * the pause variant is the swatch row in the small-screen pause menu.
 */
@Component({
  selector: 'app-theme-picker',
  template: `
    @if (variant() === 'cabinet') {
      <fieldset class="d-themes">
        <legend>Theme</legend>
        @for (option of themes; track option.id) {
          <label [class]="'d-chip ' + chipClass[option.id]">
            <input
              type="radio"
              name="cabinet-theme"
              [value]="option.id"
              [checked]="store.theme() === option.id"
              (change)="store.set(option.id)"
              (keydown)="onKey($event)"
            />
            <span class="visually-hidden">{{ option.name }}</span>
          </label>
        }
      </fieldset>
    } @else {
      <fieldset class="pause-themes">
        <legend>Theme</legend>
        @for (option of themes; track option.id) {
          <label class="pause-swatch" [attr.data-swatch]="option.id">
            <input
              type="radio"
              name="pause-theme"
              [value]="option.id"
              [checked]="store.theme() === option.id"
              (change)="store.set(option.id)"
              (keydown)="onKey($event)"
            />
            <span class="visually-hidden">{{ option.name }}</span>
          </label>
        }
      </fieldset>
    }
  `,
  styles: `
    :host {
      display: contents;
    }
  `,
})
export class ThemePicker {
  readonly variant = input.required<'cabinet' | 'pause'>();
  protected readonly store = inject(ThemeStore);
  protected readonly themes = THEMES;
  protected readonly chipClass = CABINET_CHIP;

  onKey(event: KeyboardEvent): void {
    handleThemeRadioKey(event, (theme) => {
      this.store.set(theme);
    });
  }
}
