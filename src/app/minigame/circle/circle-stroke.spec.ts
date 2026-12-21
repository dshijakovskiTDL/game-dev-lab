import { createStroke, reduceStroke } from './circle-stroke';

describe('circle stroke reducer', () => {
  it('starts drawing on down, appends moved points, and completes on up', () => {
    let { state } = reduceStroke(createStroke(), {
      type: 'down',
      pointerId: 1,
      point: { x: 10, y: 10 },
    });
    expect(state.kind).toBe('drawing');

    ({ state } = reduceStroke(state, { type: 'move', pointerId: 1, point: { x: 10.2, y: 10.2 } }));
    expect(state.points).toHaveLength(1);

    ({ state } = reduceStroke(state, { type: 'move', pointerId: 1, point: { x: 20, y: 10 } }));
    expect(state.points).toHaveLength(2);

    const finished = reduceStroke(state, { type: 'up', pointerId: 1 });
    expect(finished.state.kind).toBe('idle');
    expect(finished.completed).toHaveLength(2);
  });

  it('ignores a second pointer while drawing and drops single-point taps', () => {
    const started = reduceStroke(createStroke(), {
      type: 'down',
      pointerId: 1,
      point: { x: 10, y: 10 },
    });
    const ignored = reduceStroke(started.state, {
      type: 'move',
      pointerId: 2,
      point: { x: 30, y: 30 },
    });
    expect(ignored.state.points).toHaveLength(1);

    const tap = reduceStroke(started.state, { type: 'up', pointerId: 1 });
    expect(tap.completed).toBeUndefined();
    expect(tap.state.points).toHaveLength(0);
  });

  it('clears the in-progress stroke on cancel', () => {
    const started = reduceStroke(createStroke(), {
      type: 'down',
      pointerId: 1,
      point: { x: 10, y: 10 },
    });
    const cancelled = reduceStroke(started.state, { type: 'cancel' });
    expect(cancelled.state).toEqual({ kind: 'idle', points: [] });
  });
});
