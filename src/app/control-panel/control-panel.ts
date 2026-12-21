import { Component, inject } from '@angular/core';
import { ControlEcho } from './control-echo';

@Component({
  selector: 'app-control-panel',
  styles: ':host { display: contents; }',
  template: `
    <div class="panel d-panel deco" aria-hidden="true">
      <div class="d-stick" [attr.data-dir]="echo.dir()" (click)="echo.wiggle()">
        <span class="base"></span>
        <span class="lever"><span class="shaft"></span><span class="knob"></span></span>
      </div>
      <div class="d-speaker"><span></span><span></span><span></span></div>
      <div class="d-actions">
        <div class="buttons">
          <span class="btn d-btn btn-2" [class.is-down]="echo.face() === 'B'">B</span>
          <span class="btn d-btn btn-1" [class.is-down]="echo.face() === 'A'">A</span>
        </div>
      </div>
    </div>
  `,
})
export class ControlPanel {
  readonly echo = inject(ControlEcho);
}
