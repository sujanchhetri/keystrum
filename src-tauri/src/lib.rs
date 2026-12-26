// Ads exist only in the Android app (src-tauri/ads, same design as Namlo's); web and desktop say no.
#[tauri::command]
fn has_ads() -> bool {
    cfg!(target_os = "android")
}

/// Shows one rewarded ad. True only when the player watched it to the end.
#[tauri::command]
async fn watch_ad(app: tauri::AppHandle, test: bool) -> bool {
    #[cfg(target_os = "android")]
    return tauri::Manager::state::<keystrum_ads::Ads>(&app).watch(test).await;
    #[cfg(not(target_os = "android"))]
    {
        let _ = (app, test);
        false
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let builder = tauri::Builder::default();
    #[cfg(target_os = "android")]
    let builder = builder.plugin(keystrum_ads::init());
    builder
        .invoke_handler(tauri::generate_handler![has_ads, watch_ad])
        .run(tauri::generate_context!())
        .expect("error while running KeyStrum");
}
