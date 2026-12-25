#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let builder = tauri::Builder::default();

    // Rewarded ads exist only in the Android app; web and desktop stay ad-free.
    #[cfg(target_os = "android")]
    let builder = builder.plugin(tauri_plugin_ad2mob::init());

    builder
        .run(tauri::generate_context!())
        .expect("error while running KeyStrum");
}
