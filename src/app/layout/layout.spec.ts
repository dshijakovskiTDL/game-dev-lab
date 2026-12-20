import { resolveLayout } from './layout';

describe('layout split', () => {
  it('shows the cabinet at 925×724 and above', () => {
    expect(resolveLayout(925, 724)).toBe('cabinet');
    expect(resolveLayout(1200, 800)).toBe('cabinet');
  });

  it('shows the small screen below 925×724', () => {
    expect(resolveLayout(924, 724)).toBe('small');
    expect(resolveLayout(925, 723)).toBe('small');
    expect(resolveLayout(390, 844)).toBe('small');
  });
});
