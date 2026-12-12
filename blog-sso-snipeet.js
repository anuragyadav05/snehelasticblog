/* ===========================================================================
   "Login with Sneh Elastic account" for blog.snehelastic.com (and any other site)
   Copy the two parts below into the other website.
   =========================================================================== */

/* ---------- PART 1: the button (runs in the browser) ---------- */
// <button id="snehLogin">Login with Sneh Elastic Account</button>
document.getElementById('snehLogin')?.addEventListener('click', () => {
  const state = crypto.randomUUID();                       // random value that we check when the person comes back
  sessionStorage.setItem('sneh_state', state);
  const back = location.origin + '/login';                 // the page on THIS site that finishes the sign-in (PART 2)
  location.href = 'https://account.snehelastic.com/?redirect=' + encodeURIComponent(back) + '&state=' + state;
});

/* ---------- PART 2: the page that receives the person (runs in the browser, on /login) ---------- */
(async () => {
  const p = new URLSearchParams(location.hash.slice(1));
  if (!p.has('sneh_token') && !p.has('error')) return;
  history.replaceState(null, '', location.pathname);       // remove the token from the address bar straight away
  if (p.get('state') !== sessionStorage.getItem('sneh_state')) return alert('Sign-in could not be verified. Please try again.');
  sessionStorage.removeItem('sneh_state');
  if (p.get('error')) return;                              // the person pressed Cancel

  // send the token to YOUR server, which checks it and starts your own session for this site
  const res = await fetch('/api/sneh-login', { method: 'POST', headers: { 'Content-Type': 'application/json' },
                                               body: JSON.stringify({ idToken: p.get('sneh_token') }) });
  if (res.ok) location.href = '/'; else alert('Sign-in failed. Please try again.');
})();

/* ---------- PART 3: YOUR SERVER (example for Node / Cloudflare Worker). Never skip this check. ---------- */
// Ask Google to verify the token. A valid answer gives the person's id (localId) and email.
//
// const r = await fetch('https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=AIzaSyDOyKI3LamM2jvpzE2DaS-set_JxBvfYPA',
//   { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ idToken }) });
// if (!r.ok) return new Response('invalid', { status: 401 });
// const user = (await r.json()).users[0];                 // user.localId = Sneh Elastic account id, user.email
// ...find or create the matching member on your blog by user.localId / user.email, then start your own session cookie.
//
// With Firebase Admin instead: const decoded = await admin.auth().verifyIdToken(idToken);  // decoded.uid, decoded.email
