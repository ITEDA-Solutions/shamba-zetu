import { render } from 'preact';
import { App } from './app';
import { getLang } from './i18n/i18n';
import { count } from './count/config';
import './install/install';
import './styles.css';

document.documentElement.lang = getLang();
render(<App />, document.getElementById('app')!);

addEventListener('load', () => {
  // Register the service worker after first paint, so it never slows start-up.
  if ('serviceWorker' in navigator && import.meta.env.PROD) navigator.serviceWorker.register('./sw.js');
  // The opt-in count: does nothing unless this build has a receiver and the farmer said yes.
  count();
});
