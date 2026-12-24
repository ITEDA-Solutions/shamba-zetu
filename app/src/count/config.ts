declare const __COUNT_URL__: string;

/** True when this build has a receiver for the opt-in count. Without one the app never asks. */
export const COUNT_ON = __COUNT_URL__ !== '';

/** Sends any due count messages, loading the code only when it is needed. */
export function count(): void {
  if (COUNT_ON) import('./count').then((m) => m.runCount()).catch(() => {});
}
