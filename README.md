# Web Apps Launcher (Chrome Manifest V3 + Workbench)

A lightweight **Chrome Manifest V3** popup extension for launching Google, Microsoft, AI, and custom web apps from an adaptive, customizable grid — paired with an interactive **React + Vite** workbench for live previewing, editing extension source files, and exporting a ready-to-load ZIP package.

![Version](https://img.shields.io/badge/version-1.0.1-blue.svg)

## Screenshots

| Light Theme | Dark Theme |
| :---: | :---: |
| ![Web Apps Launcher Light Theme](docs/screenshot-light.jpg) | ![Web Apps Launcher Dark Theme](docs/screenshot-dark.jpg) |

---

## Features

### Chrome Extension (`public/extension/`)
- **Adaptive Grid Layout**: Automatically scales popup width (`288px` to `800px`) and column count (4 to 12 columns) based on shortcut count, switching to compact tiles above 60 shortcuts with zero scrollbars in normal view.
- **Material You Light & Dark Themes**: Follows `prefers-color-scheme` automatically with hairline-outlined icon wells (`44×44px` regular / `34×34px` compact), crisp system typography, and a clean headerless-footer layout.
- **Edit Mode**:
  - **Drag-and-drop insertion reordering** across the grid (`Pointer Events` with live floating ghost and placeholder).
  - **Click any tile** in Edit mode to rename or update its URL.
  - **Delete** shortcuts via the compact corner `×` badge.
- **Add Shortcut Form**: Height-locked form expansion so the popup window never jumps; enables internal grid scrolling while open.
- **Native Favicon Resolution**: Uses Chrome's built-in `/_favicon/` API (`favicon` permission) with Google S2 fallback and initial-letter avatars when offline or unavailable.
- **JSON Import & Export**: Export shortcuts to `shortcuts.json` or import a custom JSON array (`[{ "name": "...", "url": "..." }]`) directly from the header icon bar, with transient status feedback.
- **25 Preloaded Shortcuts**: Includes Google Workspace, YouTube, Gemini, AI Studio, Bing, Outlook, OneDrive, Microsoft 365 web apps, Teams, OneNote, and Copilot.

### Interactive Workbench (`src/`)
- **Live Popup Preview**: Test Light/Dark themes, adaptive grid resizing, Edit-mode drag-and-drop, add/rename/delete flows, and JSON import/export directly in the browser.
- **File Vault & Editor**: Inspect and edit `manifest.json`, `popup.html`, `popup.css`, `popup.js`, and `shortcuts.json`, or sync preview changes back into `shortcuts.json`.
- **One-Click ZIP Export**: Packages the extension files and `icons/` (`16`, `48`, `128` px PNGs) client-side into `web-apps-launcher-mv3.zip`.

---

## Project Structure

```text
├── docs/
│   ├── screenshot-light.jpg # Light theme preview screenshot
│   └── screenshot-dark.jpg  # Dark theme preview screenshot
├── public/
│   └── extension/           # Standalone Chrome Manifest V3 extension
│       ├── icons/           # Extension icons (16x16, 48x48, 128x128)
│       ├── manifest.json    # MV3 manifest (storage + favicon permissions)
│       ├── popup.html       # Popup markup
│       ├── popup.css        # Material You light/dark styling & adaptive layout
│       ├── popup.js         # Grid rendering, drag-and-drop, storage, import/export
│       └── shortcuts.json   # Default 25 shortcuts preset
├── src/
│   ├── components/
│   │   ├── CodeVaultPanel.tsx         # Extension file viewer & editor
│   │   └── ExtensionPopupPreview.tsx  # Interactive live popup simulator
│   ├── data/
│   │   ├── extensionFiles.ts          # Embedded extension sources & defaults
│   │   └── extensionIcons.ts          # Base64 PNG icons for ZIP packaging
│   ├── utils/
│   │   └── zip.ts                     # Client-side ZIP archive builder
│   └── App.tsx                        # Main workbench application
├── index.html
├── package.json
└── vite.config.ts
```

---

## Installing the Chrome Extension

### Option A: Load directly from the repo
1. Open `chrome://extensions` in Google Chrome.
2. Enable **Developer mode** (top-right toggle).
3. Click **Load unpacked** and select the `public/extension` folder.
4. Pin **Web Apps Launcher** to your Chrome toolbar.

### Option B: Export from the Workbench
1. Open the web workbench and click **Завантажити ZIP** (`web-apps-launcher-mv3.zip`).
2. Extract the archive to a local folder.
3. Open `chrome://extensions`, enable **Developer mode**, click **Load unpacked**, and select the extracted folder.

---

## Shortcuts JSON Format

Import and export files use a simple array of objects with `name` and `url` (`http` or `https`):

```json
[
    {
        "name": "Search",
        "url": "https://www.google.com"
    },
    {
        "name": "GitHub",
        "url": "https://github.com"
    }
]
```

---

## Permissions (`manifest.json`)

- `storage` — Saves your custom shortcuts and order locally in `chrome.storage.local`.
- `favicon` — Loads high-resolution site icons via Chrome's internal `/_favicon/` endpoint without injecting content scripts or requesting host permissions.

---

Copyright © 2026 2boom
