// Shows the starter-pack end card (components/StarterEndCard.astro) to
// signed-out visitors whose pack isn't finished, and the "A friend picked
// this for you" line on activity pages opened from a ?via=plan link.
import { auth } from '../lib/firebase.js';
import { onAuthStateChanged } from 'firebase/auth';
import { loadStarter } from '../lib/starter-store.js';

const viaLine = document.querySelector('[data-via-plan]');
if (viaLine && new URLSearchParams(location.search).get('via') === 'plan') viaLine.hidden = false;

const card = document.querySelector('[data-starter-endcard]');
if (card) {
  const text = card.querySelector('[data-starter-endcard-text]');
  const s = loadStarter();
  if (!s.completedAt) {
    if (s.started && s.done.length > 0) {
      text.textContent = `Your starter pack: ${s.done.length} of 3 done. Finish it →`;
    }
    onAuthStateChanged(auth, (user) => { card.hidden = Boolean(user); });
  }
}
