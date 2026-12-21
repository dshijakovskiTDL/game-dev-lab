import { createPauseMenuState, reducePauseMenu } from './pause-menu-state';

describe('pause menu state machine', () => {
  it('opens onto the menu focusing Continue and closes cleanly', () => {
    const opened = reducePauseMenu(createPauseMenuState(), { type: 'open' });
    expect(opened).toEqual({ state: { kind: 'menu', index: 0 }, focus: 'continue' });

    const reopened = reducePauseMenu(opened.state, { type: 'open' });
    expect(reopened.focus).toBeNull();

    const closed = reducePauseMenu(opened.state, { type: 'close' });
    expect(closed).toEqual({ state: { kind: 'closed' }, focus: null });
  });

  it('moves the roving index within bounds and names option focus only on change', () => {
    const opened = reducePauseMenu(createPauseMenuState(), { type: 'open' });
    const atTop = reducePauseMenu(opened.state, { type: 'move', step: -1, count: 4 });
    expect(atTop).toEqual({ state: { kind: 'menu', index: 0 }, focus: null });

    const down = reducePauseMenu(opened.state, { type: 'move', step: 1, count: 4 });
    expect(down).toEqual({ state: { kind: 'menu', index: 1 }, focus: 'option' });
  });

  it('opens the confirm card focusing confirm, and returns to Continue on closeConfirm', () => {
    const opened = reducePauseMenu(createPauseMenuState(), { type: 'open' });
    const confirm = reducePauseMenu(opened.state, { type: 'openConfirm', failed: true });
    expect(confirm).toEqual({ state: { kind: 'confirm', failed: true }, focus: 'confirm' });

    const back = reducePauseMenu(confirm.state, { type: 'closeConfirm' });
    expect(back).toEqual({ state: { kind: 'menu', index: 0 }, focus: 'continue' });
  });
});
