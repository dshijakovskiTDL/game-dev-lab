export const START_TITLE = 'GameDevLab';
export const START_HOOK =
  "Daniel couldn't decide on a game, so he chose not to decide at all. Games are fun, so why not play as many as possible.";

export const LEVEL_GOALS = {
  snake: 'Eat 5 apples to survive',
  flappy: 'Pass through 5 sets of pipes',
  circle: 'Draw a circle... if you can',
} as const;

export const LEVEL_COMPLETE = {
  snake: ['Mmm tasty apples...', 'Snake complete!'],
  flappy: ['Phew, made it out the pipes...', 'Flappy Potato complete!'],
  circle: ['Now THAT is a circle....', 'Circle Drawer complete!'],
} as const;

export const SNAKE_LOSS = 'You crashed into your own body :(';

export const FLAPPY_LOSS = {
  pipe: 'Potato hit pipe, potato sad.',
  ground: 'Potato dropped, potato sad.',
  ceiling: 'Potato fly away, potato sad.',
} as const;

export const STANDBY_LINE = 'Paused. Click the screen or Tab back in to play.';

export const PASSED_HEADING = "That's all folks! GameDevLab out.";

export const CUTOFF_HEADING = [
  "Alright, that's enough distractions for today,",
  'get back to work.',
] as const;

export const CLIPBOARD_MESSAGE =
  "Hey Daniel, nice job on the game, you've officially passed the Angular Senior Assessment! 🥳";

export const COPY_SUCCESS =
  'We copied a message for Daniel to your clipboard. Go ahead and let him know how you liked GameDevLab.';

export const COPY_FAIL = 'Copy failed. Try Give Daniel an A again.';

export const CIRCLE_INVALID = {
  short: 'That stroke is too short.',
  around: 'Go all the way around.',
  small: 'That circle is too small.',
} as const;

export const MISS_LINES = {
  '0-40': [
    'The pencil had other plans.',
    'Round was a suggestion.',
    'Circles called. They want their name back.',
    'A brave attempt at round.',
    'Geometry is filing a complaint.',
  ],
  '41-80': [
    'Getting warmer. Still lumpy.',
    'A circle is in there somewhere.',
    'The compass is nervous.',
    'Almost round enough to argue.',
    'Keep going. The wobble is shrinking.',
  ],
  '81-90': [
    "Oh. That's nearly a circle.",
    'One more steady hand.',
    'Close enough to make me nervous.',
    'The line is behaving now.',
    "A little more even and we're there.",
  ],
  '91-99': [
    "That's actually looking like a circle.",
    'So close the center is sweating.',
    'One hair off 100%.',
    "Damn. That's a circle-shaped circle.",
    "Don't blink. You're almost there.",
  ],
} as const;

export function promptLine(
  phase: 'start' | 'complete' | 'loss' | 'passed',
  layout: 'cabinet' | 'small',
): string {
  const press = layout === 'small' ? 'Press ANYWHERE' : 'Press ENTER';
  switch (phase) {
    case 'start':
      return `${press} to Start`;
    case 'complete':
      return `${press} to Continue`;
    case 'loss':
      return `${press} to Restart`;
    case 'passed':
      return `${press} to Start Over`;
  }
}
