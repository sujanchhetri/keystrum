/* KeyStrum ads — Android app only. One optional rewarded ad: after being booed off,
   the player can choose to watch an ad and keep playing. Web and desktop never load ads.
   The AdMob IDs below are public by design (they ship inside every app that uses them).

   Test ads mode: tap the KeyStrum title 7 times. It switches to Google's official sample
   rewarded ad (always fills, safe to tap) and shows the ad status line in the menu. */
window.KS_ADS = {
  androidAppId: 'ca-app-pub-8791656041929131~9957812578',
  rewarded: 'ca-app-pub-8791656041929131/5494300872',
  sampleRewarded: 'ca-app-pub-3940256099942544/5224354917' // Google's official Android rewarded test unit
};
(function () {
  const T = window.__TAURI__;
  const isAndroidApp = /Android/.test(navigator.userAgent) && !!(T && T.core && T.core.invoke);
  const store = {
    get: k => { try { return localStorage.getItem('keystrum:' + k); } catch (e) { return null; } },
    set: (k, v) => { try { v == null ? localStorage.removeItem('keystrum:' + k) : localStorage.setItem('keystrum:' + k, v); } catch (e) {} }
  };
  const testMode = store.get('testAds') === '1';
  const unitId = testMode ? KS_ADS.sampleRewarded : KS_ADS.rewarded;
  let ok = false, ready = false, loading = false, earned = false, status = isAndroidApp ? 'starting' : 'off (not the Android app)';
  const listeners = [];
  const setStatus = s => { status = s; console.log('KSADS ' + s); listeners.forEach(f => { try { f(s); } catch (e) {} }); };
  const errText = e => (e && (e.message || e.code)) ? `${e.code || ''} ${e.message || ''}`.trim() : String(e);
  const call = (cmd, args) => T.core.invoke('plugin:ad2mob|' + cmd, args);

  async function load() {
    if (!ok || ready || loading) return;
    loading = true; setStatus('loading ad…');
    try { await call('load_rewarded', { options: { adUnitId: unitId } }); ready = true; setStatus('ad ready'); }
    catch (e) { ready = false; setStatus('no ad: ' + errText(e) + ' (retrying in 30 s)'); setTimeout(load, 30000); }
    finally { loading = false; }
  }

  async function init() {
    if (!isAndroidApp) { setStatus(status); return; }
    try {
      setStatus('initialising' + (testMode ? ' (test ads)' : ''));
      // Runs Google's consent form first where the law requires it (EEA, UK, Switzerland)
      const opts = { androidAppId: KS_ADS.androidAppId, isTesting: testMode, automaticallyRequestConsent: true, debug: true };
      let r;
      try { r = await call('initialize', { options: opts }); }
      catch (e) {
        // The consent step fails until a GDPR message is published in AdMob (Privacy & messaging).
        // Don't let that block ads for everyone: start without the automatic consent flow.
        if (!/consent/i.test(errText(e))) throw e;
        setStatus('consent form unavailable (' + errText(e).slice(0, 80) + '…), continuing');
        r = await call('initialize', { options: Object.assign({}, opts, { automaticallyRequestConsent: false }) });
      }
      setStatus('initialised, consent: ' + ((r && r.consentStatus) || 'n/a'));
      await call('configure', { options: { adUnitIds: { rewarded: unitId } } });
      await T.core.addPluginListener('ad2mob', 'admob://rewarded-earned', () => { earned = true; console.log('KSADS reward earned'); });
      ok = true;
      load();
    } catch (e) { setStatus('setup failed: ' + errText(e)); }
  }

  window.KSAds = {
    testMode,
    status: () => status,
    onStatus: f => listeners.push(f),
    canOffer: () => ok && ready,
    toggleTestMode() { store.set('testAds', testMode ? null : '1'); location.reload(); },
    // Resolves true only if Google's SDK reported the reward (the ad was watched)
    async showRewarded() {
      if (!ok || !ready) return false;
      earned = false; ready = false; setStatus('showing ad');
      try { await call('show_rewarded'); } catch (e) { setStatus('show failed: ' + errText(e)); }
      await new Promise(r => setTimeout(r, 300));
      const got = earned;
      setStatus(got ? 'reward earned' : 'ad closed without reward');
      load();
      return got;
    }
  };
  init();
})();
