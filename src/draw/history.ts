export const MAX_HISTORY_STEPS = 20;

export interface HistoryState<T> {
  past: T[];
  present: T;
  future: T[];
  maxSteps: number;
}

export function createHistory<T>(initialPresent: T, maxSteps = MAX_HISTORY_STEPS): HistoryState<T> {
  return {
    past: [],
    present: initialPresent,
    future: [],
    maxSteps: Math.max(1, maxSteps),
  };
}

export function pushHistory<T>(state: HistoryState<T>, nextPresent: T): HistoryState<T> {
  const nextPast = [...state.past, state.present];
  if (nextPast.length > state.maxSteps) {
    nextPast.splice(0, nextPast.length - state.maxSteps);
  }
  return {
    past: nextPast,
    present: nextPresent,
    future: [],
    maxSteps: state.maxSteps,
  };
}

export function undoHistory<T>(state: HistoryState<T>): HistoryState<T> {
  if (state.past.length === 0) return state;
  const previous = state.past[state.past.length - 1];
  return {
    past: state.past.slice(0, -1),
    present: previous,
    future: [state.present, ...state.future],
    maxSteps: state.maxSteps,
  };
}

export function redoHistory<T>(state: HistoryState<T>): HistoryState<T> {
  if (state.future.length === 0) return state;
  const [nextPresent, ...restFuture] = state.future;
  const nextPast = [...state.past, state.present];
  if (nextPast.length > state.maxSteps) {
    nextPast.splice(0, nextPast.length - state.maxSteps);
  }
  return {
    past: nextPast,
    present: nextPresent,
    future: restFuture,
    maxSteps: state.maxSteps,
  };
}

export function canUndoHistory<T>(state: HistoryState<T>): boolean {
  return state.past.length > 0;
}

export function canRedoHistory<T>(state: HistoryState<T>): boolean {
  return state.future.length > 0;
}
