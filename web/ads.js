/* KeyStrum ads — Android app only. One optional rewarded ad: after being booed off,
   the player can choose to watch an ad and keep playing. Web and desktop never load ads.
   The ads SDK lives in src-tauri/ads (same design as Namlo): it starts by itself, keeps one
   ad ready, never asks for a consent form (ads are not personalised), and always answers
   within about 8 seconds, so nothing can get stuck.

   Test ads mode: tap the KeyStrum title 7 times. It switches to Google's official sample
   rewarded ad (always fills, safe to tap) and shows the ad status line in the menu. */
(function () {
  const core = window.__TAURI__ && window.__TAURI__.core;
  const store = {
    get: k => { try { return localStorage.getItem('keystrum:' + k); } catch (e) { return null; } },
    set: (k, v) => { try { v == null ? localStorage.removeItem('keystrum:' + k) : localStorage.setItem('keystrum:' + k, v); } catch (e) {} }
  };
  const testMode = store.get('testAds') === '1';
  let on = false, busy = false, status = core ? 'checking…' : 'off (not the Android app)';
  const listeners = [];
  const setStatus = s => { status = s; console.log('KSADS ' + s); listeners.forEach(f => { try { f(s); } catch (e) {} }); };

  if (core) core.invoke('has_ads').then(v => {
    on = v === true;
    setStatus(on ? 'ready' + (testMode ? ' (test ads)' : '') : 'off (not the Android app)');
  }, () => setStatus('off'));

  window.KSAds = {
    testMode,
    status: () => status,
    onStatus: f => listeners.push(f),
    canOffer: () => on && !busy,
    toggleTestMode() { store.set('testAds', testMode ? null : '1'); location.reload(); },
    // Resolves true only if the ad was watched to the end
    async showRewarded() {
      if (!on || busy) return false;
      busy = true; setStatus('looking for an ad…');
      try {
        const got = (await core.invoke('watch_ad', { test: testMode })) === true;
        setStatus(got ? 'reward earned' : 'no reward (closed early, or no ad to show)');
        return got;
      } catch (e) { setStatus('error: ' + (e && e.message || e)); return false; }
      finally { busy = false; }
    }
  };
})();
