// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 PhaseLabs. Created by clschalkwyk.

// Prevents an extra console window on Windows in release builds.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

fn main() {
    prompt_library_lib::run()
}
