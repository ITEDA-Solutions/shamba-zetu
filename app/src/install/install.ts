// Catches Chrome's install offer so the app can show its own Install button.
// Must load before first render: Chrome can fire the event very early.

interface InstallEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

let deferred: InstallEvent | null = null;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((f) => f());

addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferred = e as InstallEvent;
  notify();
});
addEventListener('appinstalled', () => {
  deferred = null;
  notify();
});

/** True when running from the home-screen icon rather than a browser tab. */
export const installed = () => matchMedia('(display-mode: standalone)').matches;

export const canInstall = () => deferred !== null && !installed();

export function onInstallChange(f: () => void): () => void {
  listeners.add(f);
  return () => listeners.delete(f);
}

export async function install(): Promise<void> {
  if (!deferred) return;
  const e = deferred;
  deferred = null;
  await e.prompt();
  await e.userChoice;
  notify();
}
