/* blog.snehelastic.com: "Login with SNEH Account" (same Firebase project as account.snehelastic.com) */

// 1) The button. On desktop it opens a small pop-up; on phones (or if the pop-up is blocked) it opens full screen.
//    Change from=blog to from=ai on the SNEH AI site (and use its own callback address as continue).
document.getElementById('snehLogin')?.addEventListener('click', () => {
  const link = 'https://account.snehelastic.com/?continue=' + encodeURIComponent(location.href) + '&from=blog';
  const phone = matchMedia('(max-width: 900px)').matches || /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent);
  if (phone) { location.href = link; return; }
  const w = 480, h = 720, x = Math.round(screenX + (outerWidth - w) / 2), y = Math.round(screenY + (outerHeight - h) / 2);
  // the window name must be exactly sneh_sso
  const pop = window.open(link, 'sneh_sso', 'popup=yes,width=' + w + ',height=' + h + ',left=' + x + ',top=' + y);
  if (!pop) location.href = link;      // pop-up blocked: normal full-page login
  else pop.focus();
});

// 2) On every page load of the blog: finish the sign-in if we came back with ?sneh_token=
//    (use the same Firebase `auth` object your blog already uses)
(async () => {
  const url = new URL(location.href), token = url.searchParams.get('sneh_token');
  if (!token) return;
  url.searchParams.delete('sneh_token');
  history.replaceState(null, '', url.pathname + url.search + url.hash);   // remove the token from the address bar
  try {
    await firebase.auth().signInWithCustomToken(token);                    // modular SDK: signInWithCustomToken(auth, token)
  } catch (e) { console.error(e); alert('Sign-in failed. Please try again.'); }
})();
