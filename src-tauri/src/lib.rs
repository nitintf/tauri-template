pub mod notifications;
pub mod settings;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_store::Builder::default().build())
        .plugin(tauri_plugin_notification::init())
        .invoke_handler(tauri::generate_handler![
            // Settings handlers
            settings::get_settings,
            settings::update_settings,
            settings::update_setting,
            // Notification handlers
            notifications::show_notification
        ])
        .setup(|app| {
            // Initialize autostart plugin
            app.handle()
                .plugin(tauri_plugin_autostart::Builder::new().build())?;

            // Sync autostart status on app startup
            let app_handle = app.handle().clone();
            tauri::async_runtime::spawn(async move {
                if let Ok(settings) = settings::get_settings(app_handle.clone()).await {
                    settings::sync_autostart(app_handle, settings.auto_open).await;
                }
            });
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
