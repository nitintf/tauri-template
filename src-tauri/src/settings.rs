use serde::{Deserialize, Serialize};
use std::path::PathBuf;
use tauri::AppHandle;
use tauri_plugin_store::StoreBuilder;
use ts_rs::TS;

#[derive(Debug, Clone, Serialize, Deserialize, TS)]
#[ts(export, export_to = "../src/types/settings.ts")]
#[serde(default)]
pub struct Settings {
    pub theme: String,
    pub language: String,
    pub auto_save: bool,
    pub auto_open: bool,
}

impl Default for Settings {
    fn default() -> Self {
        Self {
            theme: "system".to_string(),
            language: "en".to_string(),
            auto_save: true,
            auto_open: false,
        }
    }
}

#[tauri::command]
pub async fn get_settings(app: tauri::AppHandle) -> Result<Settings, String> {
    let path = PathBuf::from("settings.json");
    let store = StoreBuilder::new(&app, path)
        .build()
        .map_err(|e| e.to_string())?;

    let settings: Settings = store
        .get("settings")
        .and_then(|v| serde_json::from_value(v.clone()).ok())
        .unwrap_or_default();

    Ok(settings)
}

#[tauri::command]
pub async fn update_settings(app: tauri::AppHandle, settings: Settings) -> Result<(), String> {
    let path = PathBuf::from("settings.json");
    let store = StoreBuilder::new(&app, path)
        .build()
        .map_err(|e| e.to_string())?;

    // Get current settings to check if auto_open changed
    let current_settings: Settings = store
        .get("settings")
        .and_then(|v| serde_json::from_value(v.clone()).ok())
        .unwrap_or_default();

    let auto_open_changed = current_settings.auto_open != settings.auto_open;

    let value = serde_json::to_value(&settings).map_err(|e| e.to_string())?;
    store.set("settings".to_string(), value);
    store.save().map_err(|e| e.to_string())?;

    // Sync autostart if auto_open changed
    if auto_open_changed {
        sync_autostart(app, settings.auto_open).await;
    }

    Ok(())
}

#[tauri::command]
pub async fn update_setting(
    app: tauri::AppHandle,
    key: String,
    value: serde_json::Value,
) -> Result<(), String> {
    let path = PathBuf::from("settings.json");
    let store = StoreBuilder::new(&app, path)
        .build()
        .map_err(|e| e.to_string())?;

    let mut settings: Settings = store
        .get("settings")
        .and_then(|v| serde_json::from_value(v.clone()).ok())
        .unwrap_or_default();

    // Update the specific field
    let should_sync_autostart = match key.as_str() {
        "theme" => {
            settings.theme = value.as_str().unwrap_or(&settings.theme).to_string();
            false
        }
        "language" => {
            settings.language = value.as_str().unwrap_or(&settings.language).to_string();
            false
        }
        "auto_save" => {
            settings.auto_save = value.as_bool().unwrap_or(settings.auto_save);
            false
        }
        "auto_open" => {
            let new_value = value.as_bool().unwrap_or(settings.auto_open);
            settings.auto_open = new_value;
            true // Need to sync autostart
        }
        _ => return Err(format!("Unknown setting key: {}", key)),
    };

    let value = serde_json::to_value(&settings).map_err(|e| e.to_string())?;
    store.set("settings".to_string(), value);
    store.save().map_err(|e| e.to_string())?;

    // Sync autostart if auto_open was changed
    if should_sync_autostart {
        sync_autostart(app.clone(), settings.auto_open).await;
    }

    Ok(())
}

/// Sync autostart status with system
pub async fn sync_autostart(app: AppHandle, enabled: bool) {
    use tauri_plugin_autostart::ManagerExt;

    let autostart_manager = app.autolaunch();

    match autostart_manager.is_enabled() {
        Ok(current_status) => {
            if current_status != enabled {
                if enabled {
                    if let Err(e) = autostart_manager.enable() {
                        eprintln!("Failed to enable autostart: {}", e);
                    }
                } else {
                    if let Err(e) = autostart_manager.disable() {
                        eprintln!("Failed to disable autostart: {}", e);
                    }
                }
            }
        }
        Err(e) => {
            eprintln!("Failed to check autostart status: {}", e);
        }
    }
}
