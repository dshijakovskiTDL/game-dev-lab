import { CLIPBOARD_MESSAGE, CUTOFF_HEADING, FLAPPY_LOSS, SNAKE_LOSS } from './copy';

describe('settled copy', () => {
  it('keeps the Snake loss line', () => {
    expect(SNAKE_LOSS).toBe('You crashed into your own body :(');
  });

  it('keeps the three Flappy Potato loss lines', () => {
    expect(FLAPPY_LOSS.pipe).toBe('Potato hit pipe, potato sad.');
    expect(FLAPPY_LOSS.ground).toBe('Potato dropped, potato sad.');
    expect(FLAPPY_LOSS.ceiling).toBe('Potato fly away, potato sad.');
  });

  it('keeps the cutoff heading from Circle Drawer scoring', () => {
    expect(CUTOFF_HEADING).toEqual([
      "Alright, that's enough distractions for today,",
      'get back to work.',
    ]);
  });

  it('keeps the Give Daniel an A clipboard message', () => {
    expect(CLIPBOARD_MESSAGE).toBe(
      "Hey Daniel, nice job on the game, you've officially passed the Angular Senior Assessment! 🥳",
    );
  });
});
