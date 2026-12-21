import { render } from 'preact';
import { App } from './app';
import { setLang, getLang } from './i18n/i18n';
import './install/install';
import './styles.css';

setLang(getLang());
render(<App />, document.getElementById('app')!);

// Register the service worker after first paint, so it never slows start-up.
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  addEventListener('load', () => navigator.serviceWorker.register('./sw.js'));
}
