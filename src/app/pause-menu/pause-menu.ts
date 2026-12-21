import { DOCUMENT } from '@angular/common';
import {
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  input,
  output,
  signal,
  untracked,
  viewChild,
  viewChildren,
} from '@angular/core';
import { CLIPBOARD_MESSAGE, COPY_FAIL, COPY_SUCCESS } from '../copy/copy';
import type { LayoutKind } from '../layout/layout';
import { ThemePicker } from '../theme/theme-picker';
import {
  createPauseMenuState,
  reducePauseMenu,
  type PauseMenuEvent,
  type PauseMenuFocus,
  type PauseMenuState,
} from './pause-menu-state';

/**
 * The pause menu: a non-modal dialog over the screen. It owns its dialog, roving focus,
 * and the Give Daniel an A card. It reports the player's choice and never touches the run.
 */
@Component({
  selector: 'app-pause-menu',
  imports: [ThemePicker],
  templateUrl: './pause-menu.html',
  styles: ':host { display: contents; }',
})
export class PauseMenu {
  private readonly document = inject(DOCUMENT);
  readonly open = input.required<boolean>();
  readonly layout = input.required<LayoutKind>();

  readonly continued = output();
  readonly restarted = output();
  readonly startedOver = output();

  readonly copySuccess = COPY_SUCCESS;
  readonly copyFail = COPY_FAIL;
  readonly clipboardMessage = CLIPBOARD_MESSAGE;

  private readonly state = signal<PauseMenuState>(createPauseMenuState());
  readonly pauseIndex = computed(() => {
    const s = this.state();
    return s.kind === 'menu' ? s.index : 0;
  });
  readonly confirmOpen = computed(() => this.state().kind === 'confirm');
  readonly confirmFailed = computed(() => {
    const s = this.state();
    return s.kind === 'confirm' && s.failed;
  });

  private readonly dialogRef = viewChild<ElementRef<HTMLDialogElement>>('pauseDialog');
  private readonly continueButton = viewChild<ElementRef<HTMLButtonElement>>('continueButton');
  private readonly pauseOptions = viewChildren<ElementRef<HTMLButtonElement>>('pauseOption');
  private readonly confirmButton = viewChild<ElementRef<HTMLButtonElement>>('confirmButton');

  constructor() {
    effect(() => {
      const open = this.open();
      untracked(() => {
        this.apply({ type: open ? 'open' : 'close' });
      });
    });

    effect(() => {
      const s = this.state();
      const open = s.kind !== 'closed';
      this.document.documentElement.toggleAttribute('data-confirm-open', s.kind === 'confirm');
      const dialog = this.dialogRef()?.nativeElement;
      if (dialog) {
        this.syncDialog(dialog, open);
      }
    });
  }

  resume(): void {
    this.continued.emit();
  }

  async giveA(): Promise<void> {
    let failed = false;
    try {
      await navigator.clipboard.writeText(CLIPBOARD_MESSAGE);
    } catch {
      failed = true;
    }
    this.apply({ type: 'openConfirm', failed });
  }

  closeConfirm(): void {
    this.apply({ type: 'closeConfirm' });
  }

  /** Fires for every close. Only a close the player caused resumes; our own close already has open === false. */
  onNativeClose(): void {
    if (this.open()) {
      this.continued.emit();
    }
  }

  onPauseOptionFocus(index: number): void {
    this.apply({ type: 'focusOption', index });
  }

  onPauseMenuKey(event: KeyboardEvent): void {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') {
      return;
    }
    const step = event.key === 'ArrowDown' ? 1 : -1;
    const count = this.pauseOptions().length;
    if (count === 0) {
      return;
    }
    event.preventDefault();
    this.apply({ type: 'move', step, count });
  }

  private apply(event: PauseMenuEvent): void {
    const transition = reducePauseMenu(this.state(), event);
    this.state.set(transition.state);
    this.focusTarget(transition.focus, transition.state);
  }

  private focusTarget(target: PauseMenuFocus, state: PauseMenuState): void {
    if (!target) {
      return;
    }
    if (target === 'option' && state.kind === 'menu') {
      this.pauseOptions()[state.index]?.nativeElement.focus();
      return;
    }
    queueMicrotask(() => {
      if (target === 'continue') {
        this.continueButton()?.nativeElement.focus();
      } else if (target === 'confirm') {
        this.confirmButton()?.nativeElement.focus();
      }
    });
  }

  private syncDialog(dialog: HTMLDialogElement, open: boolean): void {
    if (open && !dialog.open) {
      if (typeof dialog.show === 'function') {
        dialog.show();
      } else {
        dialog.setAttribute('open', '');
      }
    } else if (!open && dialog.open) {
      if (typeof dialog.close === 'function') {
        dialog.close();
      } else {
        dialog.removeAttribute('open');
      }
    }
  }
}
