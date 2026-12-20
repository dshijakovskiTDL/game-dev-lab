import { DOCUMENT } from '@angular/common';
import {
  Component,
  effect,
  ElementRef,
  inject,
  input,
  output,
  signal,
  viewChild,
  viewChildren,
} from '@angular/core';
import { CLIPBOARD_MESSAGE, COPY_FAIL, COPY_SUCCESS } from '../copy/copy';
import type { LayoutKind } from '../layout/layout';
import { THEMES, type Theme } from '../theme/theme';
import { handleThemeRadioKey } from '../theme/theme-radio-keys';

/**
 * The pause menu: a non-modal dialog over the screen. It owns its dialog, roving focus,
 * and the Give Daniel an A card. It reports the player's choice and never touches the run.
 */
@Component({
  selector: 'app-pause-menu',
  templateUrl: './pause-menu.html',
  styles: ':host { display: contents; }',
})
export class PauseMenu {
  private readonly document = inject(DOCUMENT);
  readonly open = input.required<boolean>();
  readonly layout = input.required<LayoutKind>();
  readonly theme = input.required<Theme>();

  readonly continued = output();
  readonly restarted = output();
  readonly startedOver = output();
  readonly themeChange = output<Theme>();

  readonly themes = THEMES;
  readonly copySuccess = COPY_SUCCESS;
  readonly copyFail = COPY_FAIL;
  readonly clipboardMessage = CLIPBOARD_MESSAGE;
  readonly pauseIndex = signal(0);
  readonly confirmOpen = signal(false);
  readonly confirmFailed = signal(false);

  private readonly dialogRef = viewChild<ElementRef<HTMLDialogElement>>('pauseDialog');
  private readonly continueButton = viewChild<ElementRef<HTMLButtonElement>>('continueButton');
  private readonly pauseOptions = viewChildren<ElementRef<HTMLButtonElement>>('pauseOption');
  private readonly confirmButton = viewChild<ElementRef<HTMLButtonElement>>('confirmButton');
  private lastConfirmOpen = false;

  constructor() {
    effect(() => {
      const open = this.open();
      if (!open && this.confirmOpen()) {
        this.confirmOpen.set(false);
      }
      const confirm = this.confirmOpen();
      this.document.documentElement.toggleAttribute('data-confirm-open', open && confirm);
      const dialog = this.dialogRef()?.nativeElement;
      if (dialog) {
        this.syncDialog(dialog, open, confirm);
      }
      this.lastConfirmOpen = confirm;
    });
  }

  resume(): void {
    this.continued.emit();
  }

  async giveA(): Promise<void> {
    try {
      await navigator.clipboard.writeText(CLIPBOARD_MESSAGE);
      this.confirmFailed.set(false);
    } catch {
      this.confirmFailed.set(true);
    }
    this.confirmOpen.set(true);
  }

  closeConfirm(): void {
    this.confirmOpen.set(false);
  }

  /** Fires for every close. Only a close the player caused resumes; our own close already has open === false. */
  onNativeClose(): void {
    if (this.open()) {
      this.continued.emit();
    }
  }

  onPauseOptionFocus(index: number): void {
    this.pauseIndex.set(index);
  }

  onPauseMenuKey(event: KeyboardEvent): void {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') {
      return;
    }
    const step = event.key === 'ArrowDown' ? 1 : -1;
    const options = this.pauseOptions();
    if (options.length === 0) {
      return;
    }
    event.preventDefault();
    const next = Math.max(0, Math.min(options.length - 1, this.pauseIndex() + step));
    if (next === this.pauseIndex()) {
      return;
    }
    this.pauseIndex.set(next);
    options[next]?.nativeElement.focus();
  }

  onThemeKey(event: KeyboardEvent): void {
    handleThemeRadioKey(event, (theme) => {
      this.themeChange.emit(theme);
    });
  }

  private syncDialog(dialog: HTMLDialogElement, open: boolean, confirm: boolean): void {
    if (open && !dialog.open) {
      if (typeof dialog.show === 'function') {
        dialog.show();
      } else {
        dialog.setAttribute('open', '');
      }
      this.pauseIndex.set(0);
      queueMicrotask(() => this.continueButton()?.nativeElement.focus());
    } else if (!open && dialog.open) {
      if (typeof dialog.close === 'function') {
        dialog.close();
      } else {
        dialog.removeAttribute('open');
      }
    } else if (open && dialog.open) {
      if (confirm) {
        queueMicrotask(() => this.confirmButton()?.nativeElement.focus());
      } else if (this.lastConfirmOpen) {
        this.pauseIndex.set(0);
        queueMicrotask(() => this.continueButton()?.nativeElement.focus());
      }
    }
  }
}
