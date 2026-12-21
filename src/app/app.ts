import { DOCUMENT } from '@angular/common';
import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  effect,
  inject,
  viewChild,
} from '@angular/core';
import { PlayPauseSwitch } from './cabinet/play-pause-switch';
import { ControlEcho } from './control-panel/control-echo';
import { ControlPanel } from './control-panel/control-panel';
import { DevToolbar } from './dev-toolbar/dev-toolbar';
import { CabinetFocus } from './focus/cabinet-focus';
import { mapKey, mapKeyUp } from './input/input';
import { LayoutStore } from './layout/layout-store';
import { PauseMenu } from './pause-menu/pause-menu';
import { PlayerCommands } from './run/player-commands';
import { runScreen } from './run/run';
import { RunStore } from './run/run-store';
import { Screen } from './screen/screen';
import { ThemePicker } from './theme/theme-picker';
import { ThemeStore } from './theme/theme-store';

@Component({
  imports: [ControlPanel, DevToolbar, PauseMenu, PlayPauseSwitch, Screen, ThemePicker],
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrl: './app.css',
  host: {
    '(document:keydown)': 'onKey($event)',
    '(document:keyup)': 'onKeyUp($event)',
    '(document:pointerup)': 'onTap($event)',
  },
})
export class App {
  private readonly document = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);
  private readonly layoutStore = inject(LayoutStore);
  private readonly cabinetFocus = inject(CabinetFocus);
  private readonly echo = inject(ControlEcho);
  readonly commands = inject(PlayerCommands);
  readonly run = inject(RunStore);
  readonly layout = this.layoutStore.layout;
  readonly theme = inject(ThemeStore).theme;

  private readonly screenComponent = viewChild<Screen>('screen');
  private readonly screenView = computed(() => runScreen(this.run.state(), this.layout()));

  constructor() {
    afterNextRender(() => {
      this.commands.readDevLevelParam();
      const stopResize = this.layoutStore.start();
      this.document.documentElement.removeAttribute('data-boot');
      this.cabinetFocus.focusInitial();
      const stopClock = this.run.startClock(() => this.cabinetFocus.standby());
      this.destroyRef.onDestroy(() => {
        stopResize();
        stopClock();
      });
    });

    effect(() => {
      const phase = this.run.phase();
      this.writeDataset('phase', this.run.playing() ? 'play' : 'idle');
      this.writeDataset('minigame', this.run.minigame());
      this.writeDataset('screen', phase === 'cutoffHold' ? 'play' : phase);
      this.document.title = this.screenView().title;
      this.document.documentElement.toggleAttribute('data-overlay-open', this.run.paused());
      this.cabinetFocus.onPhaseChange(phase);
    });
  }

  onKey(event: KeyboardEvent): void {
    if (!this.cabinetFocus.acceptsKeys()) {
      return;
    }
    const mapped = mapKey(event.key, event.repeat, {
      phase: this.run.phase(),
      minigame: this.run.minigame(),
      layout: this.layout(),
      paused: this.run.paused(),
    });
    if (!mapped) {
      return;
    }
    if (mapped.kind === 'confirm') {
      event.preventDefault();
      this.commands.confirm();
    } else if (mapped.kind === 'pause') {
      event.preventDefault();
      this.commands.pause();
    } else if (mapped.kind === 'continue') {
      event.preventDefault();
      this.commands.resume();
    } else if (mapped.kind === 'direction') {
      event.preventDefault();
      this.echo.pressDir(mapped.dir);
      this.screenComponent()?.handleInput({ kind: 'direction', dir: mapped.dir });
    } else {
      event.preventDefault();
      this.echo.pressFace();
      this.screenComponent()?.handleInput({ kind: 'action' });
    }
  }

  onKeyUp(event: KeyboardEvent): void {
    const released = mapKeyUp(event.key);
    if (released === 'direction') {
      this.echo.releaseDir();
    } else if (released === 'action') {
      this.echo.releaseFace();
    }
  }

  onTap(event?: PointerEvent): void {
    if (event?.target instanceof Element && event.target.closest('.dev-level-override')) {
      return;
    }
    this.commands.enterFullscreen();
  }

  private writeDataset(key: string, value: string): void {
    this.document.documentElement.setAttribute(`data-${key}`, value);
  }
}
