import { createPauseMenuState, reducePauseMenu } from './pause-menu-state';

describe('pause menu state machine', () => {
  it('opens the confirm card focusing confirm, and returns to Continue on closeConfirm', () => {
    const opened = reducePauseMenu(createPauseMenuState(), { type: 'open' });
    const confirm = reducePauseMenu(opened.state, { type: 'openConfirm', failed: true });
    expect(confirm).toEqual({ state: { kind: 'confirm', failed: true }, focus: 'confirm' });

    const back = reducePauseMenu(confirm.state, { type: 'closeConfirm' });
    expect(back).toEqual({ state: { kind: 'menu', index: 0 }, focus: 'continue' });
  });
});
