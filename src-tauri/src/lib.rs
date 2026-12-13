// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 PhaseLabs. Created by clschalkwyk.

use std::fs;
use std::path::PathBuf;

use tauri::{AppHandle, Emitter, Manager, WindowEvent};
use tauri_plugin_clipboard_manager::ClipboardExt;
use tauri_plugin_global_shortcut::{Code, GlobalShortcutExt, Modifiers, Shortcut, ShortcutState};

/// The macro that summons the library. Change this if it collides with
/// something you already use — and keep `SUMMON_LABEL` in the UI in step.
const SUMMON: (Modifiers, Code) = (Modifiers::SHIFT.union(Modifiers::SUPER), Code::KeyP);

const WINDOW: &str = "main";

fn library_file(app: &AppHandle) -> Result<PathBuf, String> {
    let dir = app
        .path()
        .app_data_dir()
        .map_err(|e| format!("no app data directory: {e}"))?;
    Ok(dir.join("library.json"))
}

fn window(app: &AppHandle) -> Option<tauri::WebviewWindow> {
    app.get_webview_window(WINDOW)
}

fn summon(app: &AppHandle) {
    let Some(win) = window(app) else { return };
    let handle = app.clone();

    // Show and focus from inside the main thread, so `show()` has already made
    // the window visible by the time macOS is asked to activate it. Tauri queues
    // window calls from other threads, and macOS refuses to activate an app
    // whose window is not on screen yet — which is what left the keyboard focus
    // behind in whichever app was previously in front.
    let _ = app.run_on_main_thread(move || {
        let _ = win.unminimize();
        let _ = win.show();
        let _ = win.set_focus();
        let _ = handle.emit("library://summoned", ());
    });
}

fn dismiss(app: &AppHandle) {
    if let Some(win) = window(app) {
        let _ = win.hide();
    }
}

fn toggle(app: &AppHandle) {
    match window(app) {
        Some(win) if win.is_visible().unwrap_or(false) => dismiss(app),
        _ => summon(app),
    }
}

/// Read the raw library JSON. `None` means "first run, nothing saved yet".
#[tauri::command]
fn load_library(app: AppHandle) -> Result<Option<String>, String> {
    let path = library_file(&app)?;
    if !path.exists() {
        return Ok(None);
    }
    fs::read_to_string(&path)
        .map(Some)
        .map_err(|e| format!("could not read {}: {e}", path.display()))
}

/// Write the library atomically, keeping the previous version as a `.bak`.
/// The payload is parsed first so a bug in the UI can never corrupt the shelf.
#[tauri::command]
fn save_library(app: AppHandle, json: String) -> Result<(), String> {
    serde_json::from_str::<serde_json::Value>(&json)
        .map_err(|e| format!("refusing to save malformed library: {e}"))?;

    let path = library_file(&app)?;
    if let Some(dir) = path.parent() {
        fs::create_dir_all(dir).map_err(|e| format!("could not create {}: {e}", dir.display()))?;
    }
    if path.exists() {
        let _ = fs::copy(&path, path.with_extension("json.bak"));
    }

    let staged = path.with_extension("json.tmp");
    fs::write(&staged, json).map_err(|e| format!("could not write {}: {e}", staged.display()))?;
    fs::rename(&staged, &path).map_err(|e| format!("could not replace {}: {e}", path.display()))?;
    Ok(())
}

/// Put the prompt on the clipboard and get out of the way.
#[tauri::command]
fn copy_and_dismiss(app: AppHandle, text: String) -> Result<(), String> {
    app.clipboard()
        .write_text(text)
        .map_err(|e| format!("could not reach the clipboard: {e}"))?;
    dismiss(&app);
    Ok(())
}

#[tauri::command]
fn hide_window(app: AppHandle) {
    dismiss(&app);
}

#[tauri::command]
fn show_window(app: AppHandle) {
    summon(&app);
}

#[tauri::command]
fn library_location(app: AppHandle) -> Result<String, String> {
    Ok(library_file(&app)?.display().to_string())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_clipboard_manager::init())
        .invoke_handler(tauri::generate_handler![
            load_library,
            save_library,
            copy_and_dismiss,
            hide_window,
            show_window,
            library_location
        ])
        .setup(|app| {
            let handle = app.handle().clone();
            let shortcut = Shortcut::new(Some(SUMMON.0), SUMMON.1);

            app.handle().plugin(
                tauri_plugin_global_shortcut::Builder::new()
                    .with_handler(move |_app, pressed, event| {
                        if pressed == &shortcut && event.state() == ShortcutState::Pressed {
                            toggle(&handle);
                        }
                    })
                    .build(),
            )?;

            // If the macro is already taken by another app, keep a normal dock
            // icon so the library is still reachable.
            let macro_ready = match app.global_shortcut().register(shortcut) {
                Ok(()) => true,
                Err(err) => {
                    eprintln!("prompt library: could not claim ⇧⌘P ({err}); using the dock icon instead");
                    false
                }
            };

            #[cfg(target_os = "macos")]
            if macro_ready {
                // A regular app (dock icon) is the only policy macOS reliably
                // activates when the macro opens the window. An accessory one
                // shows the panel without keyboard focus, which means typing
                // carries on in whatever app was in front.
                app.set_activation_policy(tauri::ActivationPolicy::Regular);
            }

            if let Some(win) = window(app.handle()) {
                let closer = app.handle().clone();
                win.on_window_event(move |event| {
                    if let WindowEvent::CloseRequested { api, .. } = event {
                        api.prevent_close();
                        dismiss(&closer);
                    }
                });
            }

            // Handy on first launch and in development: prove the window paints.
            summon(app.handle());
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running the prompt library");
}
