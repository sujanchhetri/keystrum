//! A thin bridge to android/, where the Google Mobile Ads SDK lives (same design as Namlo's ads plugin).
#![cfg(target_os = "android")]
use serde::Deserialize;
use tauri::{plugin::{Builder, PluginHandle, TauriPlugin}, Manager, Wry};

pub struct Ads(PluginHandle<Wry>);

#[derive(Deserialize)]
struct Shown {
    earned: bool,
}

impl Ads {
    /// Shows one rewarded ad. True only when the player watched enough of it to earn the reward.
    /// `test` uses Google's sample ad unit, which always fills and is safe to tap.
    pub async fn watch(&self, test: bool) -> bool {
        let cmd = if test { "watchTest" } else { "watch" };
        self.0.run_mobile_plugin_async::<Shown>(cmd, ()).await.map(|s| s.earned).unwrap_or(false)
    }
}

pub fn init() -> TauriPlugin<Wry> {
    Builder::new("keystrum-ads")
        .setup(|app, api| {
            app.manage(Ads(api.register_android_plugin("com.sujanchhetri.keystrum.ads", "AdsPlugin")?));
            Ok(())
        })
        .build()
}
