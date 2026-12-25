/* KeyStrum ads — Android app only. One optional rewarded ad: after being booed off,
   the player can choose to watch an ad and keep playing. Web and desktop never load ads.
   The AdMob IDs below are public by design (they ship inside every app that uses them). */
window.KS_ADS = {
  androidAppId: 'ca-app-pub-8791656041929131~9957812578',
  rewarded: 'ca-app-pub-8791656041929131/5494300872'
};
(function () {
  const T = window.__TAURI__;
  const isAndroidApp = /Android/.test(navigator.userAgent) && T && T.core && T.core.invoke;
  let ok = false, ready = false, loading = false, earned = false;
  const call = (cmd, args) => T.core.invoke('plugin:ad2mob|' + cmd, args);

  async function load() {
    if (!ok || ready || loading) return;
    loading = true;
    try { await call('load_rewarded', { options: { adUnitId: KS_ADS.rewarded } }); ready = true; }
    catch (e) { ready = false; setTimeout(load, 30000); }
    finally { loading = false; }
  }

  async function init() {
    if (!isAndroidApp) return;
    try {
      // Runs Google's consent form first where the law requires it (EEA, UK, Switzerland)
      await call('initialize', { options: { androidAppId: KS_ADS.androidAppId, isTesting: false, automaticallyRequestConsent: true } });
      await call('configure', { options: { adUnitIds: { rewarded: KS_ADS.rewarded } } });
      await T.core.addPluginListener('ad2mob', 'admob://rewarded-earned', () => { earned = true; });
      ok = true;
      load();
    } catch (e) { console.warn('KeyStrum: ads unavailable', e); }
  }

  window.KSAds = {
    canOffer: () => ok && ready,
    // Resolves true only if Google's SDK reported the reward (the ad was watched)
    async showRewarded() {
      if (!ok || !ready) return false;
      earned = false; ready = false;
      try { await call('show_rewarded'); } catch (e) { /* closed or failed to show */ }
      await new Promise(r => setTimeout(r, 300));
      const got = earned;
      load();
      return got;
    }
  };
  init();
})();
