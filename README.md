# Marginalia

A prompt library you can summon. Press **⇧⌘P** anywhere on your Mac and a small
library floats over whatever you were doing. Arrow around, hit **↵**, and the
prompt is on your clipboard with the window already gone.

Nothing leaves your machine: no account, no sync service, no network calls.

![The library: nine prompt cards with coloured spines, filed on four shelves](docs/screenshots/01-library.webp)

## What it looks like

**A shelf at a time.** Each shelf in the index has its own colour, and that
colour is the spine of every card filed there.

![The Writing shelf, showing three of its prompts](docs/screenshots/03-shelves.webp)

**Find it by half a memory.** Every word you type has to match a title, a tag, a
shelf name or the prompt body itself — so `review` narrows nine prompts to one.

![Search filtered down to a single prompt](docs/screenshots/02-search.webp)

**Write and edit without leaving the keyboard.** `⌘N` starts a new prompt,
`⌘E` opens the selected one, `⌘⌫` removes it, `⌘↵` files it away. A shelf is
picked from the ones you already have, or typed fresh.

![The composer with a half-written prompt](docs/screenshots/04-composer.webp)

## The interface

- **Shelves** — name a shelf when you file a prompt and it shows up in the left
  index, with its own spine colour.
- **Favourites** and **Recently used** — two smart shelves that maintain
  themselves.
- **Search** — instant, matches titles, tags, shelf names and prompt bodies.
  Every word you type has to match somewhere.
- **Cards** — the left spine takes its colour from the shelf, the star files a
  prompt into favourites, the pencil opens it.

## Keys

| Key | Does |
| --- | --- |
| `↑` `↓` `←` `→` | move around the shelves |
| `↵` | copy the prompt and dismiss |
| `⌘N` | new prompt |
| `⌘E` | edit the selected prompt |
| `⌘⌫` | remove it (with an undo toast) |
| `⌘F` / `⌘K` | jump to search |
| `⌘↵` | save while editing |
| `esc` | clear the search, then close |
| `⇧⌘P` | summon from anywhere |

The window hides itself as soon as you click away, unless you're mid-edit.

## A few honest notes

- The app keeps a **dock icon**. macOS will not reliably give keyboard focus
  to a dockless panel that a macro opens, and a launcher you can't type into is
  worse than a dock icon. Quit with `⌘Q`, or right-click the dock icon.
- The macro is claimed globally. If another app already owns the combination,
  the app says so on stderr at launch and still opens from the dock.
- Add it to **System Settings → General → Login Items** if you want it there on
  every boot.

## Where the prompts live

```
~/Library/Application Support/com.raven.promptlibrary/library.json
```

Plain JSON, safe to edit by hand while the app is closed, and easy to back up or
drop in iCloud if you want it on a second machine. Saves are atomic (write to a
temp file, then rename) and the previous version is kept as `library.json.bak`.
If the file ever comes back corrupt, the app opens an empty shelf rather than
crashing and leaves your old file untouched.

## Running it

```sh
bun install
bun run tauri dev      # hot reload
bun run tauri build    # .app + .dmg in src-tauri/target/release/bundle
```

The UI also runs in a plain browser (`bun run dev`, http://localhost:5183) with
localStorage instead of the file, which is handy for fiddling with the design.

## Changing the macro

`src-tauri/src/lib.rs`:

```rust
const SUMMON: (Modifiers, Code) = (Modifiers::ALT.union(Modifiers::SUPER), Code::KeyP);
```

If another app already owns the combination, the library keeps a normal dock
icon so you can still open it.

## Licence

Marginalia is free software under the **GNU Affero General Public License,
version 3 or later**. Use it, read it, change it, share it.

If you distribute a modified version — or run one as a network service — it has
to stay under the same licence, and this credit has to travel with it:

```
Marginalia — a prompt library you can summon
Copyright (C) 2026 PhaseLabs. Created by clschalkwyk.
https://github.com/PhaseLabs-za/prompt-library
```

The full text is in [LICENSE](LICENSE) — kept unmodified so licence scanners
recognise it. The copyright notices sit in the source headers (`SPDX-License-
Identifier: AGPL-3.0-or-later`), in `package.json`, in `Cargo.toml`, and here.

## Layout

```
src/
  App.tsx                  window state, keyboard map, actions
  components/              shelf index, cards, editor, empty shelf, toast
  lib/bridge.ts            Tauri <-> browser seam (invoke, clipboard, events)
  lib/keys.ts              how the macro is written on screen
  lib/library.ts           seed data, colours, defensive parsing
  lib/search.ts            filtering and ranking
  lib/useLibrary.ts        load, commit, save
src-tauri/
  src/lib.rs               global hotkey, window, file store, clipboard
  tauri.conf.json          frameless transparent always-on-top window
```
