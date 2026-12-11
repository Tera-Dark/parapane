import type { CardProjectState } from '../types/card';

export interface CardHistoryState {
  project: CardProjectState;
  past: CardProjectState[];
  future: CardProjectState[];
}

export type CardHistoryAction =
  | { type: 'COMMIT'; updater: (prev: CardProjectState) => CardProjectState }
  | { type: 'UPDATE_TRANSIENT'; updater: (prev: CardProjectState) => CardProjectState }
  | { type: 'HYDRATE_SILENT'; updater: (prev: CardProjectState) => CardProjectState }
  | { type: 'UNDO' }
  | { type: 'REDO' };

const MAX_HISTORY = 25;

export function createCardHistoryState(initialProject: CardProjectState): CardHistoryState {
  return {
    project: initialProject,
    past: [],
    future: [],
  };
}

/**
 * Pure atomic reducer managing project edits and Undo/Redo history without
 * nested setState calls or stale closure bugs.
 */
export function cardProjectReducer(
  state: CardHistoryState,
  action: CardHistoryAction
): CardHistoryState {
  switch (action.type) {
    case 'COMMIT': {
      const next = action.updater(state.project);
      if (next === state.project) return state;
      return {
        project: next,
        past: [...state.past.slice(-(MAX_HISTORY - 1)), state.project],
        future: [],
      };
    }
    case 'UPDATE_TRANSIENT':
    case 'HYDRATE_SILENT': {
      const next = action.updater(state.project);
      if (next === state.project) return state;
      return {
        ...state,
        project: next,
      };
    }
    case 'UNDO': {
      if (state.past.length === 0) return state;
      const previous = state.past[state.past.length - 1];
      return {
        project: previous,
        past: state.past.slice(0, -1),
        future: [state.project, ...state.future.slice(0, MAX_HISTORY - 1)],
      };
    }
    case 'REDO': {
      if (state.future.length === 0) return state;
      const next = state.future[0];
      return {
        project: next,
        past: [...state.past.slice(-(MAX_HISTORY - 1)), state.project],
        future: state.future.slice(1),
      };
    }
  }
}
