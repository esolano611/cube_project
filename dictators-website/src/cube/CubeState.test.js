import { describe, expect, it } from 'vitest';
import { CubeState } from './CubeState';

describe('CubeState', () => {
  it('creates a solved 3x3 state', () => {
    const state = CubeState.createSolvedState();
    expect(state.U).toHaveLength(9);
    expect(state.R).toHaveLength(9);
    expect(state.F).toHaveLength(9);
    expect(state.D).toHaveLength(9);
    expect(state.L).toHaveLength(9);
    expect(state.B).toHaveLength(9);
    expect(new Set(state.U).size).toBe(1);
  });

  it('rejects invalid state shape', () => {
    expect(() => CubeState.validate({ U: [] })).toThrow();
  });
});
