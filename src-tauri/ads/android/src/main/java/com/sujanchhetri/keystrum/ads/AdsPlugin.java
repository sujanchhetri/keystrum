package com.sujanchhetri.keystrum.ads;

import android.app.Activity;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.util.Log;
import android.webkit.WebView;
import androidx.annotation.NonNull;
import app.tauri.annotation.Command;
import app.tauri.annotation.TauriPlugin;
import app.tauri.plugin.Invoke;
import app.tauri.plugin.JSObject;
import app.tauri.plugin.Plugin;
import com.google.ads.mediation.admob.AdMobAdapter;
import com.google.android.gms.ads.AdError;
import com.google.android.gms.ads.AdRequest;
import com.google.android.gms.ads.FullScreenContentCallback;
import com.google.android.gms.ads.LoadAdError;
import com.google.android.gms.ads.MobileAds;
import com.google.android.gms.ads.rewarded.RewardedAd;
import com.google.android.gms.ads.rewarded.RewardedAdLoadCallback;

/** One rewarded ad at a time, only when the player asks for one after being booed off.
 *  Same design as Namlo's AdsPlugin: no consent step to get stuck on (ads are not personalised),
 *  and every request is always answered, earned or not, within PATIENCE. */
@TauriPlugin
public class AdsPlugin extends Plugin {
    private static final String TAG = "KeyStrumAds";
    private static final long PATIENCE = 8000;   // milliseconds to look for an ad before saying that there is none
    private final Activity activity;
    private final Handler clock = new Handler(Looper.getMainLooper());
    private RewardedAd ad;
    private String adUnit;           // the unit the cached ad came from
    private String wantUnit;         // the unit the player's request needs
    private Invoke waiting;          // the player has asked, and no answer has been sent yet
    private boolean loading, ready, earned, showing;

    public AdsPlugin(@NonNull Activity activity) {
        super(activity);
        this.activity = activity;
    }

    @Override
    public void load(@NonNull WebView webView) {
        super.load(webView);
        wantUnit = BuildConfig.REWARDED;
        new Thread(() -> MobileAds.initialize(activity, status -> activity.runOnUiThread(() -> { Log.i(TAG, "SDK started"); ready = true; fetch(); }))).start();
    }

    @Command
    public void watch(@NonNull Invoke invoke) { ask(invoke, BuildConfig.REWARDED); }

    @Command
    public void watchTest(@NonNull Invoke invoke) { ask(invoke, BuildConfig.SAMPLE_REWARDED); }

    private void ask(Invoke invoke, String unit) {
        activity.runOnUiThread(() -> {
            if (waiting != null) { answer(invoke, false); return; }
            waiting = invoke;
            earned = false;
            wantUnit = unit;
            if (ad != null && !unit.equals(adUnit)) ad = null;   // switched between real and test ads
            if (ad != null) { show(); return; }
            clock.postDelayed(() -> { if (waiting == invoke && !showing) finish(); }, PATIENCE);   // one that comes later is kept for next time
            if (ready) fetch();
        });
    }

    private void fetch() {           // all of this runs on the main thread
        if (loading || ad != null) return;
        loading = true;
        final String unit = wantUnit;
        Log.i(TAG, "loading " + unit);
        Bundle plain = new Bundle();
        plain.putString("npa", "1"); // not personalised
        AdRequest request = new AdRequest.Builder().addNetworkExtrasBundle(AdMobAdapter.class, plain).build();
        RewardedAd.load(activity, unit, request, new RewardedAdLoadCallback() {
            @Override
            public void onAdLoaded(@NonNull RewardedAd loaded) {
                Log.i(TAG, "ad loaded");
                loading = false;
                ad = loaded;
                adUnit = unit;
                if (waiting != null) { if (unit.equals(wantUnit)) show(); else { ad = null; fetch(); } }
            }

            @Override
            public void onAdFailedToLoad(@NonNull LoadAdError error) {
                Log.w(TAG, "no ad: " + error.getCode() + " " + error.getMessage());
                loading = false;
                finish();
            }
        });
    }

    private void show() {
        RewardedAd now = ad;
        ad = null;
        showing = true;
        now.setFullScreenContentCallback(new FullScreenContentCallback() {
            @Override
            public void onAdDismissedFullScreenContent() {
                finish();
                fetch();             // have the next one ready
            }

            @Override
            public void onAdFailedToShowFullScreenContent(@NonNull AdError error) {
                earned = false;      // often it was simply too old
                finish();
                fetch();
            }
        });
        Log.i(TAG, "showing ad");
        now.show(activity, reward -> { Log.i(TAG, "reward earned"); earned = true; });
    }

    private void finish() {
        showing = false;
        if (waiting == null) return;
        answer(waiting, earned);
        waiting = null;
    }

    private static void answer(Invoke invoke, boolean earned) {
        JSObject out = new JSObject();
        out.put("earned", earned);
        invoke.resolve(out);
    }
}
