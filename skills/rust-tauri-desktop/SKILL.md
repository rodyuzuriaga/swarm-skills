---
name: rust-tauri-desktop
description: Production checklist and engineering patterns for Rust and Tauri v2 desktop apps, covering standalone custom-protocol embedding, non-blocking native file dialogs, and zero-warning builds.
category: desktop
version: 1.0.0
tags: [rust, tauri, desktop, windows, cross-platform]
---

# Rust + Tauri v2 Desktop Engineering

Use this skill when building, packaging, or debugging native desktop applications with Rust and Tauri v2.

## Mandatory Configuration Checks

### 1. Standalone Binary Must Embed Frontend Assets
If you compile with `cargo build --release` directly without the Tauri CLI, Tauri v2 defaults to `dev` mode (`devUrl: http://localhost:PORT`) unless `custom-protocol` is enabled by default in `src-tauri/Cargo.toml`.

Always declare:

```toml
[features]
default = ["custom-protocol"]
custom-protocol = ["tauri/custom-protocol"]
```

Verify after building:
- Ensure `dist/` exists before compiling Rust.
- Check that the resulting executable embeds the compressed frontend bundle (typically 7 MB to 20 MB depending on dependencies) and launches offline with no dev server running.

### 2. Native File Dialogs Without Blocking the UI Thread
Never rely on `<a download>` inside WebView2: Windows WebView2 silently writes downloads into the executable directory or default Downloads folder without prompting the user.

Use `rfd` inside `tauri::async_runtime::spawn_blocking`:

```rust
#[tauri::command]
async fn save_file_with_dialog(
    default_name: String,
    filter_name: String,
    extension: String,
    data: Vec<u8>,
) -> Result<Option<String>, String> {
    tauri::async_runtime::spawn_blocking(move || {
        let picked = rfd::FileDialog::new()
            .set_file_name(&default_name)
            .add_filter(&filter_name, &[&extension])
            .save_file();

        match picked {
            Some(mut path) => {
                if path.extension().is_none() && !extension.is_empty() {
                    path.set_extension(&extension);
                }
                std::fs::write(&path, &data).map_err(|e| e.to_string())?;
                Ok(Some(path.to_string_lossy().into_owned()))
            }
            None => Ok(None),
        }
    })
    .await
    .map_err(|e| e.to_string())?
}
```

### 3. Avoid Popups for Printing or PDF Export
`window.open("", "_blank")` and `win.print()` are frequently blocked or ignored in WebView2. Generate binary PDF 1.4 or SVG/PNG bytes directly in memory and route them through the native save dialog command.

### 4. Dual Web + Desktop Portability
Set `"withGlobalTauri": true` under `app` in `src-tauri/tauri.conf.json`. Guard desktop calls with a runtime probe (`window.__TAURI__?.core?.invoke`) so the exact same frontend runs cleanly on GitHub Pages and in Playwright E2E without requiring `@tauri-apps/api` in browser bundles.

## Verification Gate

Run all checks before tagging any release:

```bash
npm run build
cargo clippy --manifest-path src-tauri/Cargo.toml --all-targets -- -D warnings
cargo test --manifest-path src-tauri/Cargo.toml
cargo build --release --manifest-path src-tauri/Cargo.toml
```
