export type ExtensionFileId =
  | 'manifest.json'
  | 'popup.html'
  | 'popup.css'
  | 'popup.js'
  | 'shortcuts.json';

export interface ExtensionFileItem {
  id: ExtensionFileId;
  filename: ExtensionFileId;
  language: 'json' | 'html' | 'css' | 'javascript';
  role: string;
  content: string;
}

export interface ShortcutEntry {
  id: string;
  name: string;
  url: string;
}

export const DEFAULT_SHORTCUTS: ShortcutEntry[] = [
  { id: 'search', name: 'Search', url: 'https://www.google.com' },
  { id: 'gmail', name: 'Gmail', url: 'https://mail.google.com' },
  { id: 'drive', name: 'Drive', url: 'https://drive.google.com' },
  { id: 'calendar', name: 'Calendar', url: 'https://calendar.google.com' },
  { id: 'docs', name: 'Docs', url: 'https://docs.google.com' },
  { id: 'sheets', name: 'Sheets', url: 'https://docs.google.com/spreadsheets' },
  { id: 'slides', name: 'Slides', url: 'https://docs.google.com/presentation' },
  { id: 'meet', name: 'Meet', url: 'https://meet.google.com' },
  { id: 'keep', name: 'Keep', url: 'https://keep.google.com' },
  { id: 'translate', name: 'Translate', url: 'https://translate.google.com' },
  { id: 'maps', name: 'Maps', url: 'https://maps.google.com' },
  { id: 'photos', name: 'Photos', url: 'https://photos.google.com' },
  { id: 'youtube', name: 'YouTube', url: 'https://www.youtube.com' },
  { id: 'contacts', name: 'Contacts', url: 'https://contacts.google.com' },
  { id: 'gemini', name: 'Gemini', url: 'https://gemini.google.com' },
  { id: 'aistudio', name: 'AI Studio', url: 'https://aistudio.google.com' },
  { id: 'bing', name: 'Bing', url: 'https://www.bing.com' },
  { id: 'outlook', name: 'Outlook', url: 'https://outlook.live.com' },
  { id: 'onedrive', name: 'OneDrive', url: 'https://onedrive.live.com' },
  { id: 'word', name: 'Word', url: 'https://word.cloud.microsoft' },
  { id: 'excel', name: 'Excel', url: 'https://excel.cloud.microsoft' },
  { id: 'powerpoint', name: 'PowerPoint', url: 'https://powerpoint.cloud.microsoft' },
  { id: 'teams', name: 'Teams', url: 'https://teams.microsoft.com' },
  { id: 'onenote', name: 'OneNote', url: 'https://www.onenote.com' },
  { id: 'copilot', name: 'Copilot', url: 'https://copilot.microsoft.com' },
];

export const ORIGINAL_EXTENSION_FILES: ExtensionFileItem[] = [
  {
    id: 'manifest.json',
    filename: 'manifest.json',
    language: 'json',
    role: 'Конфігурація Manifest V3 та дозволи storage / favicon',
    content: `{
    "manifest_version": 3,
    "name": "Web Apps Launcher",
    "version": "1.0.0",
    "description": "Quick adaptive grid launcher for Google and Microsoft web applications.",
    "icons": {
        "16": "icons/icon16.png",
        "48": "icons/icon48.png",
        "128": "icons/icon128.png"
    },
    "permissions": [
        "storage",
        "favicon"
    ],
    "action": {
        "default_title": "Web Apps",
        "default_popup": "popup.html",
        "default_icon": {
            "16": "icons/icon16.png",
            "48": "icons/icon48.png",
            "128": "icons/icon128.png"
        }
    }
}`,
  },
  {
    id: 'popup.html',
    filename: 'popup.html',
    language: 'html',
    role: 'Розмітка спливаючого вікна, панель іконок дій та форма ярликів',
    content: `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Web Apps</title>
    <link rel="stylesheet" href="popup.css">
</head>
<body>
    <header class="header">
        <div class="brand">
            <svg class="brand-logo" viewBox="0 0 18 18" width="18" height="18" aria-hidden="true">
                <rect x="1" y="1" width="4" height="4" rx="1.2" fill="#4285F4" />
                <rect x="7" y="1" width="4" height="4" rx="1.2" fill="#EA4335" />
                <rect x="13" y="1" width="4" height="4" rx="1.2" fill="#FBBC04" />
                <rect x="1" y="7" width="4" height="4" rx="1.2" fill="#34A853" />
                <rect x="7" y="7" width="4" height="4" rx="1.2" fill="#4285F4" />
                <rect x="13" y="7" width="4" height="4" rx="1.2" fill="#EA4335" />
                <rect x="1" y="13" width="4" height="4" rx="1.2" fill="#FBBC04" />
                <rect x="7" y="13" width="4" height="4" rx="1.2" fill="#34A853" />
                <rect x="13" y="13" width="4" height="4" rx="1.2" fill="#4285F4" />
            </svg>
            <h1 class="title">Web Apps</h1>
        </div>
        <div class="header-actions">
            <button type="button" id="importBtn" class="icon-btn" aria-label="Import shortcuts" data-tooltip="Import shortcuts JSON">
                <svg viewBox="0 0 16 16" width="15" height="15" fill="none" aria-hidden="true">
                    <path d="M8 2.5V10M8 10L5.25 7.25M8 10L10.75 7.25M3 11.5V12.75C3 13.1642 3.33579 13.5 3.75 13.5H12.25C12.6642 13.5 13 13.1642 13 12.75V11.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
            </button>
            <button type="button" id="exportBtn" class="icon-btn" aria-label="Export shortcuts" data-tooltip="Export shortcuts JSON">
                <svg viewBox="0 0 16 16" width="15" height="15" fill="none" aria-hidden="true">
                    <path d="M8 10V2.5M8 2.5L5.25 5.25M8 2.5L10.75 5.25M3 11.5V12.75C3 13.1642 3.33579 13.5 3.75 13.5H12.25C12.6642 13.5 13 13.1642 13 12.75V11.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
            </button>
            <button type="button" id="toggleEditBtn" class="icon-btn" aria-pressed="false" aria-label="Edit shortcuts" data-tooltip="Reorder, rename or delete">
                <svg viewBox="0 0 16 16" width="15" height="15" fill="none" aria-hidden="true">
                    <path d="M11.35 2.45a1.54 1.54 0 0 1 2.18 2.18L5.3 12.86l-2.9.72.72-2.9 8.23-8.23Z" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" />
                    <path d="M9.9 3.9l2.2 2.2" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" />
                </svg>
            </button>
            <button type="button" id="toggleAddBtn" class="icon-btn icon-btn-primary" aria-expanded="false" aria-label="Add shortcut" data-tooltip="Add shortcut">
                <svg viewBox="0 0 16 16" width="15" height="15" fill="none" aria-hidden="true">
                    <path d="M8 3.25V12.75M3.25 8H12.75" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" />
                </svg>
            </button>
            <input type="file" id="importFileInput" class="hidden" accept=".json,application/json">
        </div>
    </header>

    <form id="addForm" class="add-form hidden" novalidate>
        <p id="formTitle" class="form-title">Add shortcut</p>
        <div class="form-row">
            <label for="shortcutName" class="form-label">Name</label>
            <input type="text" id="shortcutName" class="form-input" placeholder="e.g. NotebookLM" maxlength="32" required>
        </div>
        <div class="form-row">
            <label for="shortcutUrl" class="form-label">URL</label>
            <input type="url" id="shortcutUrl" class="form-input" placeholder="https://notebooklm.google.com" required>
        </div>
        <p id="formError" class="form-error hidden" role="alert"></p>
        <div class="form-actions">
            <button type="button" id="cancelAddBtn" class="header-btn">Cancel</button>
            <button type="submit" class="header-btn header-btn-primary">Save</button>
        </div>
    </form>

    <main class="grid-container">
        <div id="appsGrid" class="apps-grid"></div>
        <p id="emptyState" class="empty-state hidden">No shortcuts yet. Click "+" to create one.</p>
    </main>

    <p id="transferStatus" class="transfer-status hidden" role="status"></p>

    <script src="popup.js"></script>
</body>
</html>`,
  },
  {
    id: 'popup.css',
    filename: 'popup.css',
    language: 'css',
    role: 'Адаптивні стилі Material You зі світлою та темною темою',
    content: `:root {
    --bg: #ffffff;
    --surface: #f4f6f9;
    --surface-hover: #edf2fa;
    --tile-well: transparent;
    --tile-well-border: #eceef2;
    --tile-well-edit: #ffffff;
    --tile-well-edit-border: #e2e6ec;
    --btn-bg: #f1f3f6;
    --btn-hover: #e4e8ee;
    --text: #1f1f1f;
    --text-muted: #5f6368;
    --border: #e1e4e8;
    --accent: #1a73e8;
    --accent-hover: #1765cc;
    --accent-soft: rgba(26, 115, 232, 0.12);
    --accent-text: #ffffff;
    --danger: #d93025;
    --danger-text: #ffffff;
    --delete-bg: #fce8e6;
    --delete-fg: #d93025;
    --delete-border: rgba(217, 48, 37, 0.24);
    --tooltip-bg: #ffffff;
    --tooltip-text: #1f1f1f;
    --tooltip-border: #dadce0;
    --tooltip-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
    --well-hover-shadow: 0 2px 8px rgba(26, 115, 232, 0.12);
    --input-bg: #ffffff;
    --shadow: 0 1px 2px rgba(0, 0, 0, 0.08);
}

@media (prefers-color-scheme: dark) {
    :root {
        --bg: #1e1f22;
        --surface: #282a2e;
        --surface-hover: #32353b;
        --tile-well: transparent;
        --tile-well-border: rgba(255, 255, 255, 0.08);
        --tile-well-edit: #2d3036;
        --tile-well-edit-border: rgba(255, 255, 255, 0.12);
        --btn-bg: #2b2d31;
        --btn-hover: #36393f;
        --text: #e8eaed;
        --text-muted: #9aa0a6;
        --border: #3a3d42;
        --accent: #8ab4f8;
        --accent-hover: #9ac0f9;
        --accent-soft: rgba(138, 180, 248, 0.16);
        --accent-text: #1e1f22;
        --danger: #f28b82;
        --danger-text: #1e1f22;
        --delete-bg: rgba(242, 139, 130, 0.16);
        --delete-fg: #f28b82;
        --delete-border: rgba(242, 139, 130, 0.3);
        --tooltip-bg: #2b2d31;
        --tooltip-text: #e8eaed;
        --tooltip-border: #4a4d51;
        --tooltip-shadow: 0 4px 12px rgba(0, 0, 0, 0.36);
        --well-hover-shadow: 0 2px 10px rgba(0, 0, 0, 0.32);
        --input-bg: #1e1f22;
        --shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
    }
}

* {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
}

button,
input {
    font-family: inherit;
}

body {
    width: var(--popup-width, 288px);
    min-width: 288px;
    max-width: 800px;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif;
    background-color: var(--bg);
    color: var(--text);
    padding: 10px;
}

.hidden {
    display: none !important;
}

.header {
    position: relative;
    z-index: 40;
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-shrink: 0;
    margin-bottom: 8px;
    padding: 2px 0 4px;
}

.brand {
    display: flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
}

.brand-logo {
    flex-shrink: 0;
    display: block;
}

.title {
    font-size: 15px;
    font-weight: 600;
    letter-spacing: -0.01em;
    white-space: nowrap;
}

.header-actions {
    display: flex;
    align-items: center;
    gap: 6px;
    flex-shrink: 0;
}

.icon-btn {
    width: 28px;
    height: 28px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border: 1px solid transparent;
    background-color: var(--btn-bg);
    color: var(--text-muted);
    border-radius: 9px;
    padding: 0;
    cursor: pointer;
    transition: background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease;
}

.icon-btn:hover {
    background-color: var(--btn-hover);
    color: var(--text);
}

.icon-btn.is-active {
    background-color: var(--accent-soft);
    border-color: var(--accent);
    color: var(--accent);
}

.icon-btn-primary {
    background-color: var(--accent);
    color: var(--accent-text);
    border-color: var(--accent);
}

.icon-btn-primary:hover {
    background-color: var(--accent-hover);
    border-color: var(--accent-hover);
    color: var(--accent-text);
}

.header-btn {
    border: 1px solid var(--border);
    background-color: var(--btn-bg);
    color: var(--text);
    border-radius: 8px;
    padding: 5px 12px;
    font-size: 12px;
    font-weight: 500;
    white-space: nowrap;
    cursor: pointer;
    transition: background-color 0.15s ease, border-color 0.15s ease;
}

.header-btn:hover {
    background-color: var(--btn-hover);
}

.header-btn-primary {
    background-color: var(--accent);
    color: var(--accent-text);
    border-color: var(--accent);
}

.header-btn-primary:hover {
    background-color: var(--accent-hover);
    border-color: var(--accent-hover);
}

.add-form {
    flex-shrink: 0;
    background-color: var(--surface);
    border: 1px solid var(--border);
    border-radius: 14px;
    padding: 12px;
    margin-bottom: 10px;
}

.form-title {
    font-size: 12px;
    font-weight: 600;
    color: var(--text);
    margin-bottom: 8px;
}

.form-row {
    display: flex;
    flex-direction: column;
    gap: 4px;
    margin-bottom: 8px;
}

.form-label {
    font-size: 11px;
    color: var(--text-muted);
    font-weight: 500;
}

.form-input {
    width: 100%;
    padding: 7px 10px;
    font-size: 12px;
    border: 1px solid var(--border);
    border-radius: 8px;
    background-color: var(--input-bg);
    color: var(--text);
    outline: none;
    transition: border-color 0.15s ease, box-shadow 0.15s ease;
}

.form-input:focus {
    border-color: var(--accent);
    box-shadow: 0 0 0 2px var(--accent-soft);
}

.form-error {
    font-size: 11px;
    color: var(--danger);
    margin-bottom: 8px;
}

.form-actions {
    display: flex;
    justify-content: flex-end;
    gap: 6px;
}

.grid-container {
    position: relative;
    z-index: 10;
    flex: 1 1 auto;
    min-height: 300px;
    overflow: hidden;
}

body.form-open .grid-container {
    min-height: 0;
    overflow-y: auto;
    padding-right: 2px;
}

.apps-grid {
    display: grid;
    grid-template-columns: repeat(var(--grid-cols, 4), minmax(0, 1fr));
    gap: 4px;
}

.apps-grid.compact {
    gap: 3px;
}

.tile {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
}

.tile:hover,
.tile:focus-within {
    z-index: 20;
}

.tile-open {
    width: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
    padding: 5px 2px 6px;
    border: none;
    border-radius: 13px;
    background: transparent;
    color: var(--text);
    cursor: pointer;
    transition: background-color 0.16s ease;
}

.apps-grid.compact .tile-open {
    gap: 3px;
    padding: 4px 2px;
    border-radius: 10px;
}

.tile-open:hover {
    background-color: var(--surface-hover);
}

.tile-open:hover .tile-icon-wrap {
    transform: scale(1.05);
    box-shadow: var(--well-hover-shadow);
}

.apps-grid.edit-mode .tile-open {
    cursor: grab;
    background-color: var(--surface);
    user-select: none;
    touch-action: none;
}

.apps-grid.edit-mode .tile-open:hover {
    background-color: var(--surface-hover);
}

.apps-grid.edit-mode .tile.editing .tile-open {
    outline: 1.5px solid var(--accent);
    background-color: var(--accent-soft);
}

body.is-dragging,
body.is-dragging .apps-grid.edit-mode .tile-open {
    cursor: grabbing !important;
    user-select: none;
}

.tile.drag-placeholder .tile-open {
    opacity: 0.25;
    outline: 1.5px dashed var(--accent);
    background-color: var(--surface) !important;
}

.tile.drag-placeholder .tile-delete {
    display: none !important;
}

.tile-drag-ghost {
    position: fixed;
    z-index: 9999;
    pointer-events: none;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
    padding: 5px 2px 6px;
    border: none;
    border-radius: 13px;
    background-color: var(--surface-hover);
    color: var(--text);
    box-shadow: 0 10px 24px rgba(0, 0, 0, 0.18);
    transform: scale(1.04);
}

.tile-drag-ghost.compact {
    gap: 3px;
    padding: 4px 2px;
    border-radius: 10px;
}

.tile-icon-wrap {
    width: 44px;
    height: 44px;
    border-radius: 13px;
    background-color: var(--tile-well);
    border: 1px solid var(--tile-well-border);
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    pointer-events: none;
    transition: background-color 0.16s ease, border-color 0.16s ease, transform 0.16s ease, box-shadow 0.16s ease;
}

.apps-grid.edit-mode .tile-icon-wrap,
.tile-drag-ghost .tile-icon-wrap {
    background-color: var(--tile-well-edit);
    border-color: var(--tile-well-edit-border);
}

.apps-grid.compact .tile-icon-wrap,
.tile-drag-ghost.compact .tile-icon-wrap {
    width: 34px;
    height: 34px;
    border-radius: 10px;
}

.tile-icon {
    width: 24px;
    height: 24px;
    object-fit: contain;
    border-radius: 6px;
    pointer-events: none;
    -webkit-user-drag: none;
}

.apps-grid.compact .tile-icon,
.tile-drag-ghost.compact .tile-icon {
    width: 20px;
    height: 20px;
}

.tile-label {
    font-size: 11px;
    font-weight: 400;
    line-height: 1.25;
    max-width: 100%;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    pointer-events: none;
}

.tile-delete {
    position: absolute;
    top: 2px;
    right: 2px;
    z-index: 5;
    width: 15px;
    height: 15px;
    border: 1px solid var(--delete-border);
    border-radius: 50%;
    background-color: var(--delete-bg);
    color: var(--delete-fg);
    padding: 0;
    cursor: pointer;
    display: none;
    align-items: center;
    justify-content: center;
    transition: background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease;
}

.apps-grid.edit-mode .tile-delete {
    display: flex;
}

.tile-delete:hover,
.tile-delete:focus-visible {
    background-color: var(--danger);
    border-color: var(--danger);
    color: var(--danger-text);
}

.apps-grid.compact .tile-delete {
    width: 13px;
    height: 13px;
}

.apps-grid.compact .tile-delete svg {
    width: 7px;
    height: 7px;
}

.empty-state {
    text-align: center;
    color: var(--text-muted);
    font-size: 12px;
    padding: 28px 8px;
}

.transfer-status {
    flex-shrink: 0;
    margin-top: 8px;
    padding: 6px 10px;
    border-radius: 10px;
    background-color: var(--surface);
    border: 1px solid var(--border);
    font-size: 11px;
    font-weight: 500;
    color: var(--text-muted);
    text-align: center;
}

.transfer-status.error {
    color: var(--danger);
    border-color: var(--delete-border);
    background-color: var(--delete-bg);
}

[data-tooltip]:not(.tile-delete) {
    position: relative;
}

[data-tooltip]::after {
    content: attr(data-tooltip);
    position: absolute;
    z-index: 200;
    padding: 4px 8px;
    border-radius: 6px;
    background-color: var(--tooltip-bg);
    color: var(--tooltip-text);
    border: 1px solid var(--tooltip-border);
    font-size: 11px;
    font-weight: 500;
    line-height: 1.25;
    white-space: nowrap;
    pointer-events: none;
    opacity: 0;
    transition: opacity 0.14s ease, transform 0.14s ease;
    box-shadow: var(--tooltip-shadow);
}

.header [data-tooltip]::after {
    top: calc(100% + 6px);
    right: 0;
    transform: translateY(-2px);
}

.header [data-tooltip]:hover::after,
.header [data-tooltip]:focus-visible::after {
    opacity: 1;
    transform: translateY(0);
}

.tile-delete[data-tooltip]::after {
    top: 50%;
    right: calc(100% + 5px);
    padding: 2px 6px;
    font-size: 10px;
    transform: translate(2px, -50%);
}

.tile-delete[data-tooltip]:hover::after,
.tile-delete[data-tooltip]:focus-visible::after {
    opacity: 1;
    transform: translate(0, -50%);
}

body.is-dragging [data-tooltip]::after {
    opacity: 0 !important;
}`,
  },
  {
    id: 'popup.js',
    filename: 'popup.js',
    language: 'javascript',
    role: 'Логіка сховища, іконок (_favicon + S2 fallback) та імпорту/експорту',
    content: `// Chrome Manifest V3 extension script


const DEFAULT_SHORTCUTS = [
    { id: "search", name: "Search", url: "https://www.google.com" },
    { id: "gmail", name: "Gmail", url: "https://mail.google.com" },
    { id: "drive", name: "Drive", url: "https://drive.google.com" },
    { id: "calendar", name: "Calendar", url: "https://calendar.google.com" },
    { id: "docs", name: "Docs", url: "https://docs.google.com" },
    { id: "sheets", name: "Sheets", url: "https://docs.google.com/spreadsheets" },
    { id: "slides", name: "Slides", url: "https://docs.google.com/presentation" },
    { id: "meet", name: "Meet", url: "https://meet.google.com" },
    { id: "keep", name: "Keep", url: "https://keep.google.com" },
    { id: "translate", name: "Translate", url: "https://translate.google.com" },
    { id: "maps", name: "Maps", url: "https://maps.google.com" },
    { id: "photos", name: "Photos", url: "https://photos.google.com" },
    { id: "youtube", name: "YouTube", url: "https://www.youtube.com" },
    { id: "contacts", name: "Contacts", url: "https://contacts.google.com" },
    { id: "gemini", name: "Gemini", url: "https://gemini.google.com" },
    { id: "aistudio", name: "AI Studio", url: "https://aistudio.google.com" },
    { id: "bing", name: "Bing", url: "https://www.bing.com" },
    { id: "outlook", name: "Outlook", url: "https://outlook.live.com" },
    { id: "onedrive", name: "OneDrive", url: "https://onedrive.live.com" },
    { id: "word", name: "Word", url: "https://word.cloud.microsoft" },
    { id: "excel", name: "Excel", url: "https://excel.cloud.microsoft" },
    { id: "powerpoint", name: "PowerPoint", url: "https://powerpoint.cloud.microsoft" },
    { id: "teams", name: "Teams", url: "https://teams.microsoft.com" },
    { id: "onenote", name: "OneNote", url: "https://www.onenote.com" },
    { id: "copilot", name: "Copilot", url: "https://copilot.microsoft.com" }
];

const appsGridEl = document.getElementById("appsGrid");
const emptyStateEl = document.getElementById("emptyState");
const toggleEditBtn = document.getElementById("toggleEditBtn");
const toggleAddBtn = document.getElementById("toggleAddBtn");
const addFormEl = document.getElementById("addForm");
const formTitleEl = document.getElementById("formTitle");
const cancelAddBtn = document.getElementById("cancelAddBtn");
const shortcutNameInput = document.getElementById("shortcutName");
const shortcutUrlInput = document.getElementById("shortcutUrl");
const formErrorEl = document.getElementById("formError");
// [ADDED]
const exportBtn = document.getElementById("exportBtn");
const importBtn = document.getElementById("importBtn");
const importFileInput = document.getElementById("importFileInput");
const transferStatusEl = document.getElementById("transferStatus");

let shortcutsState = [];
let isEditMode = false;
let editingShortcutId = null;
let dragSession = null;
let suppressNextClickId = null;
let transferStatusTimer = null;

function normalizeUrl(rawUrl) {
    const trimmed = rawUrl.trim();
    if (!trimmed) {
        return null;
    }
    const withScheme = /^https?:\\/\\//i.test(trimmed) ? trimmed : "https://" + trimmed;
    try {
        const parsed = new URL(withScheme);
        if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
            return null;
        }
        return parsed.href;
    } catch (err) {
        return null;
    }
}

function getGoogleS2FaviconUrl(targetUrl) {
    try {
        const parsed = new URL(targetUrl);
        return "https://www.google.com/s2/favicons?domain=" + encodeURIComponent(parsed.hostname) + "&sz=64";
    } catch (err) {
        return "";
    }
}

// [ADDED]
let defaultGlobeDataUrlPromise = null;

function getBrowserFaviconUrl(targetUrl) {
    const url = new URL(chrome.runtime.getURL("/_favicon/"));
    url.searchParams.set("pageUrl", targetUrl);
    url.searchParams.set("size", "64");
    return url.toString();
}

function imageToDataUrl(imgEl) {
    const canvas = document.createElement("canvas");
    canvas.width = imgEl.naturalWidth || 16;
    canvas.height = imgEl.naturalHeight || 16;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
        return "";
    }
    ctx.drawImage(imgEl, 0, 0);
    return canvas.toDataURL("image/png");
}

function getDefaultGlobeDataUrl() {
    if (!defaultGlobeDataUrlPromise) {
        defaultGlobeDataUrlPromise = new Promise((resolve) => {
            const probe = new Image();
            probe.onload = () => {
                try {
                    resolve(imageToDataUrl(probe));
                } catch (err) {
                    resolve("");
                }
            };
            probe.onerror = () => resolve("");
            probe.src = getBrowserFaviconUrl("https://nonexistent.invalid");
        });
    }
    return defaultGlobeDataUrlPromise;
}

// [CHANGED]
function resolveIconSrc(shortcut) {
    return getBrowserFaviconUrl(shortcut.url);
}

// [CHANGED]
async function loadState() {
    const stored = await chrome.storage.local.get(["shortcuts", "icons"]);
    if (Object.prototype.hasOwnProperty.call(stored, "icons")) {
        await chrome.storage.local.remove("icons");
    }
    if (!Array.isArray(stored.shortcuts)) {
        shortcutsState = DEFAULT_SHORTCUTS.slice();
        await chrome.storage.local.set({
            shortcuts: shortcutsState
        });
        return;
    }

    shortcutsState = stored.shortcuts;
}

// [CHANGED]
async function saveState() {
    await chrome.storage.local.set({
        shortcuts: shortcutsState
    });
}

async function saveState() {
    await chrome.storage.local.set({
        shortcuts: shortcutsState
    });
}

function getAdaptiveGridSpec(count) {
    if (count <= 16) {
        return { cols: 4, widthPx: 288, compact: false };
    }
    if (count <= 20) {
        return { cols: 5, widthPx: 356, compact: false };
    }
    if (count <= 25) {
        return { cols: 5, widthPx: 356, compact: false };
    }
    if (count <= 30) {
        return { cols: 6, widthPx: 424, compact: false };
    }
    if (count <= 36) {
        return { cols: 6, widthPx: 424, compact: false };
    }
    if (count <= 42) {
        return { cols: 7, widthPx: 492, compact: false };
    }
    if (count <= 48) {
        return { cols: 8, widthPx: 560, compact: false };
    }
    if (count <= 54) {
        return { cols: 9, widthPx: 628, compact: false };
    }
    if (count <= 60) {
        return { cols: 10, widthPx: 696, compact: false };
    }
    const cols = Math.min(12, Math.ceil(count / 7));
    return { cols: cols, widthPx: 800, compact: true };
}

function updateAdaptiveLayout() {
    const spec = getAdaptiveGridSpec(shortcutsState.length);
    document.documentElement.style.setProperty("--grid-cols", String(spec.cols));
    document.documentElement.style.setProperty("--popup-width", spec.widthPx + "px");
    appsGridEl.classList.toggle("compact", spec.compact);
}

function createDragGhost(sourceBtn, rect, clientX, clientY) {
    const ghost = sourceBtn.cloneNode(true);
    ghost.className = "tile-drag-ghost" + (appsGridEl.classList.contains("compact") ? " compact" : "");
    ghost.style.width = rect.width + "px";
    ghost.style.height = rect.height + "px";
    ghost.style.left = rect.left + "px";
    ghost.style.top = rect.top + "px";
    document.body.appendChild(ghost);
    return {
        el: ghost,
        offsetX: clientX - rect.left,
        offsetY: clientY - rect.top
    };
}

function getTileAtPoint(clientX, clientY, excludeEl) {
    const tiles = appsGridEl.children;
    for (let i = 0; i < tiles.length; i++) {
        const candidate = tiles[i];
        if (candidate === excludeEl) {
            continue;
        }
        const rect = candidate.getBoundingClientRect();
        if (
            clientX >= rect.left &&
            clientX <= rect.right &&
            clientY >= rect.top &&
            clientY <= rect.bottom
        ) {
            return { el: candidate, index: i };
        }
    }
    return null;
}

function endDragSession(commit) {
    if (!dragSession) {
        return;
    }
    const session = dragSession;
    dragSession = null;

    if (session.active) {
        suppressNextClickId = session.id;
        setTimeout(() => {
            if (suppressNextClickId === session.id) {
                suppressNextClickId = null;
            }
        }, 60);
        session.tileEl.classList.remove("drag-placeholder");
        document.body.classList.remove("is-dragging");
        if (session.ghost && session.ghost.el) {
            session.ghost.el.remove();
        }
        if (commit && session.moved) {
            saveState();
        }
    }
}

document.addEventListener("pointermove", (event) => {
    if (!dragSession || !isEditMode) {
        return;
    }
    const dx = event.clientX - dragSession.startX;
    const dy = event.clientY - dragSession.startY;

    if (!dragSession.active) {
        if (Math.hypot(dx, dy) < 5) {
            return;
        }
        dragSession.active = true;
        const rect = dragSession.openBtn.getBoundingClientRect();
        dragSession.ghost = createDragGhost(dragSession.openBtn, rect, event.clientX, event.clientY);
        dragSession.tileEl.classList.add("drag-placeholder");
        document.body.classList.add("is-dragging");
    }

    if (dragSession.ghost) {
        dragSession.ghost.el.style.left = (event.clientX - dragSession.ghost.offsetX) + "px";
        dragSession.ghost.el.style.top = (event.clientY - dragSession.ghost.offsetY) + "px";
    }

    const hit = getTileAtPoint(event.clientX, event.clientY, dragSession.tileEl);
    if (!hit) {
        return;
    }
    const fromIndex = shortcutsState.findIndex((s) => s.id === dragSession.id);
    const toIndex = hit.index;
    if (fromIndex !== -1 && toIndex !== -1 && fromIndex !== toIndex) {
        const movedItems = shortcutsState.splice(fromIndex, 1);
        shortcutsState.splice(toIndex, 0, movedItems[0]);
        if (fromIndex < toIndex) {
            appsGridEl.insertBefore(dragSession.tileEl, hit.el.nextSibling);
        } else {
            appsGridEl.insertBefore(dragSession.tileEl, hit.el);
        }
        dragSession.moved = true;
    }
});

document.addEventListener("pointerup", () => {
    endDragSession(true);
});

document.addEventListener("pointercancel", () => {
    endDragSession(false);
});

function renderGrid() {
    endDragSession(false);
    updateAdaptiveLayout();
    appsGridEl.innerHTML = "";
    appsGridEl.classList.toggle("edit-mode", isEditMode);

    if (shortcutsState.length === 0) {
        emptyStateEl.classList.remove("hidden");
        return;
    }
    emptyStateEl.classList.add("hidden");

    const fragment = document.createDocumentFragment();
    for (const item of shortcutsState) {
        const tile = document.createElement("div");
        tile.className = "tile";
        if (isEditMode && editingShortcutId === item.id) {
            tile.classList.add("editing");
        }

        const openBtn = document.createElement("button");
        openBtn.type = "button";
        openBtn.className = "tile-open";
        openBtn.addEventListener("pointerdown", (event) => {
            if (!isEditMode) {
                return;
            }
            if (event.pointerType === "mouse" && event.button !== 0) {
                return;
            }
            dragSession = {
                id: item.id,
                tileEl: tile,
                openBtn: openBtn,
                startX: event.clientX,
                startY: event.clientY,
                active: false,
                moved: false,
                ghost: null
            };
        });
        openBtn.addEventListener("click", () => {
            if (suppressNextClickId === item.id) {
                suppressNextClickId = null;
                return;
            }
            if (isEditMode) {
                openEditForm(item);
                return;
            }
            const safeUrl = normalizeUrl(item.url);
            if (safeUrl) {
                chrome.tabs.create({ url: safeUrl });
            }
        });

    const img = document.createElement("img");
        img.className = "tile-icon";
        img.alt = item.name;
        img.draggable = false;
        // [CHANGED]
        let fallbackApplied = false;
        const applyS2Fallback = () => {
            if (fallbackApplied) {
                return;
            }
            fallbackApplied = true;
            const s2Url = getGoogleS2FaviconUrl(item.url);
            if (s2Url) {
                img.src = s2Url;
            }
        };

        img.addEventListener("error", applyS2Fallback);
        img.addEventListener("load", async () => {
            if (fallbackApplied) {
                return;
            }
            try {
                const defaultGlobe = await getDefaultGlobeDataUrl();
                if (defaultGlobe && imageToDataUrl(img) === defaultGlobe) {
                    applyS2Fallback();
                }
            } catch (err) {
                // Keep browser favicon if canvas check fails
            }
        });
        img.src = resolveIconSrc(item);
        const iconWrap = document.createElement("span");
        iconWrap.className = "tile-icon-wrap";
        iconWrap.appendChild(img);

        const label = document.createElement("span");
        label.className = "tile-label";
        label.textContent = item.name;

        openBtn.appendChild(iconWrap);
        openBtn.appendChild(label);

        const deleteBtn = document.createElement("button");
        deleteBtn.type = "button";
        deleteBtn.className = "tile-delete";
        deleteBtn.setAttribute("data-tooltip", "Delete");
        deleteBtn.setAttribute("aria-label", "Delete " + item.name);

        const svgNS = "http://www.w3.org/2000/svg";
        const deleteIcon = document.createElementNS(svgNS, "svg");
        deleteIcon.setAttribute("viewBox", "0 0 10 10");
        deleteIcon.setAttribute("width", "8");
        deleteIcon.setAttribute("height", "8");
        deleteIcon.setAttribute("fill", "none");
        deleteIcon.setAttribute("aria-hidden", "true");
        const deletePath = document.createElementNS(svgNS, "path");
        deletePath.setAttribute("d", "M2 2L8 8M8 2L2 8");
        deletePath.setAttribute("stroke", "currentColor");
        deletePath.setAttribute("stroke-width", "1.6");
        deletePath.setAttribute("stroke-linecap", "round");
        deleteIcon.appendChild(deletePath);
        deleteBtn.appendChild(deleteIcon);

        deleteBtn.addEventListener("click", async () => {
            await deleteShortcut(item.id);
        });

        tile.appendChild(openBtn);
        tile.appendChild(deleteBtn);
        fragment.appendChild(tile);
    }

    appsGridEl.appendChild(fragment);
}

// [CHANGED]
async function deleteShortcut(id) {
    shortcutsState = shortcutsState.filter((item) => item.id !== id);
    if (editingShortcutId === id) {
        setAddFormVisible(false);
    }
    await saveState();
    renderGrid();
}

function setAddFormVisible(visible) {
    if (visible && !document.body.classList.contains("form-open")) {
        const currentHeight = Math.ceil(document.body.getBoundingClientRect().height);
        document.body.style.height = currentHeight + "px";
        document.body.classList.add("form-open");
    } else if (!visible) {
        document.body.classList.remove("form-open");
        document.body.style.height = "";
    }

    addFormEl.classList.toggle("hidden", !visible);
    toggleAddBtn.setAttribute("aria-expanded", String(visible && editingShortcutId === null));
    formErrorEl.classList.add("hidden");
    formErrorEl.textContent = "";

    if (!visible) {
        editingShortcutId = null;
        return;
    }

    if (editingShortcutId === null) {
        formTitleEl.textContent = "Add shortcut";
        shortcutNameInput.value = "";
        shortcutUrlInput.value = "";
        shortcutNameInput.focus();
    }
}

function openEditForm(item) {
    editingShortcutId = item.id;
    formTitleEl.textContent = "Edit shortcut";
    shortcutNameInput.value = item.name;
    shortcutUrlInput.value = item.url;
    setAddFormVisible(true);
    renderGrid();
    shortcutNameInput.focus();
    shortcutNameInput.select();
}

function showFormError(message) {
    formErrorEl.textContent = message;
    formErrorEl.classList.remove("hidden");
}

toggleEditBtn.addEventListener("click", () => {
    isEditMode = !isEditMode;
    toggleEditBtn.classList.toggle("is-active", isEditMode);
    toggleEditBtn.setAttribute("aria-pressed", String(isEditMode));
    toggleEditBtn.setAttribute("aria-label", isEditMode ? "Finish editing" : "Edit shortcuts");
    toggleEditBtn.setAttribute("data-tooltip", isEditMode ? "Finish editing" : "Reorder, rename or delete");
    if (!isEditMode && editingShortcutId !== null) {
        setAddFormVisible(false);
    }
    renderGrid();
});

toggleAddBtn.addEventListener("click", () => {
    const isCurrentlyHidden = addFormEl.classList.contains("hidden");
    const isSwitchingFromEdit = editingShortcutId !== null;
    editingShortcutId = null;
    setAddFormVisible(isCurrentlyHidden || isSwitchingFromEdit);
    renderGrid();
});

cancelAddBtn.addEventListener("click", () => {
    setAddFormVisible(false);
    renderGrid();
});

addFormEl.addEventListener("submit", async (event) => {
    event.preventDefault();

    const name = shortcutNameInput.value.trim();
    const validUrl = normalizeUrl(shortcutUrlInput.value);

    if (!name) {
        showFormError("Please enter a shortcut name.");
        return;
    }
    if (!validUrl) {
        showFormError("Please enter a valid http or https URL.");
        return;
    }

    if (editingShortcutId !== null) {
        shortcutsState = shortcutsState.map((item) =>
            item.id === editingShortcutId ? { ...item, name: name, url: validUrl } : item
        );
    } else {
        const newShortcut = {
            id: "custom_" + Date.now() + "_" + Math.random().toString(36).slice(2, 7),
            name: name,
            url: validUrl
        };
        shortcutsState.push(newShortcut);
    }

    await saveState();
    setAddFormVisible(false);
    renderGrid();
});

// [ADDED]
function showTransferStatus(message, isError) {
    if (transferStatusTimer) {
        clearTimeout(transferStatusTimer);
    }
    transferStatusEl.textContent = message;
    transferStatusEl.classList.toggle("error", Boolean(isError));
    transferStatusEl.classList.remove("hidden");
    transferStatusTimer = setTimeout(() => {
        transferStatusEl.classList.add("hidden");
        transferStatusTimer = null;
    }, 3500);
}

function buildImportedShortcuts(rawData) {
    if (!Array.isArray(rawData)) {
        throw new Error("JSON root must be an array.");
    }
    const result = [];
    const baseTime = Date.now();
    for (let i = 0; i < rawData.length; i++) {
        const entry = rawData[i];
        if (!entry || typeof entry !== "object") {
            throw new Error("Invalid item at index " + i + ".");
        }
        const name = typeof entry.name === "string" ? entry.name.trim() : "";
        const validUrl = typeof entry.url === "string" ? normalizeUrl(entry.url) : null;
        if (!name || !validUrl) {
            throw new Error("Invalid name or URL at index " + i + ".");
        }
        result.push({
            id: "custom_" + baseTime + "_" + i + "_" + Math.random().toString(36).slice(2, 6),
            name: name,
            url: validUrl
        });
    }
    return result;
}

exportBtn.addEventListener("click", () => {
    const exportData = shortcutsState.map((item) => ({
        name: item.name,
        url: item.url
    }));
    const jsonText = JSON.stringify(exportData, null, 4);
    const blob = new Blob([jsonText], { type: "application/json" });
    const blobUrl = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = blobUrl;
    link.download = "shortcuts.json";
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
    showTransferStatus("Exported " + exportData.length + " shortcuts.", false);
});

importBtn.addEventListener("click", () => {
    importFileInput.value = "";
    importFileInput.click();
});

importFileInput.addEventListener("change", async (event) => {
    const file = event.target.files && event.target.files[0];
    if (!file) {
        return;
    }
    try {
        const text = await file.text();
        const parsed = JSON.parse(text);
        const importedShortcuts = buildImportedShortcuts(parsed);
        await chrome.storage.local.clear();
        shortcutsState = importedShortcuts;
        await saveState();
        renderGrid();
        showTransferStatus("Imported " + importedShortcuts.length + " shortcuts.", false);
    } catch (err) {
        showTransferStatus("Import error: " + (err && err.message ? err.message : "Invalid JSON."), true);
    } finally {
        importFileInput.value = "";
    }
});

document.addEventListener("DOMContentLoaded", async () => {
    await loadState();
    renderGrid();
});`,
  },
  {
    id: 'shortcuts.json',
    filename: 'shortcuts.json',
    language: 'json',
    role: 'Резервний список 25 ярликів Google і Microsoft у форматі JSON',
    content: `[
    {
        "name": "Search",
        "url": "https://www.google.com"
    },
    {
        "name": "Gmail",
        "url": "https://mail.google.com"
    },
    {
        "name": "Drive",
        "url": "https://drive.google.com"
    },
    {
        "name": "Calendar",
        "url": "https://calendar.google.com"
    },
    {
        "name": "Docs",
        "url": "https://docs.google.com"
    },
    {
        "name": "Sheets",
        "url": "https://docs.google.com/spreadsheets"
    },
    {
        "name": "Slides",
        "url": "https://docs.google.com/presentation"
    },
    {
        "name": "Meet",
        "url": "https://meet.google.com"
    },
    {
        "name": "Keep",
        "url": "https://keep.google.com"
    },
    {
        "name": "Translate",
        "url": "https://translate.google.com"
    },
    {
        "name": "Maps",
        "url": "https://maps.google.com"
    },
    {
        "name": "Photos",
        "url": "https://photos.google.com"
    },
    {
        "name": "YouTube",
        "url": "https://www.youtube.com"
    },
    {
        "name": "Contacts",
        "url": "https://contacts.google.com"
    },
    {
        "name": "Gemini",
        "url": "https://gemini.google.com"
    },
    {
        "name": "AI Studio",
        "url": "https://aistudio.google.com"
    },
    {
        "name": "Bing",
        "url": "https://www.bing.com"
    },
    {
        "name": "Outlook",
        "url": "https://outlook.live.com"
    },
    {
        "name": "OneDrive",
        "url": "https://onedrive.live.com"
    },
    {
        "name": "Word",
        "url": "https://word.cloud.microsoft"
    },
    {
        "name": "Excel",
        "url": "https://excel.cloud.microsoft"
    },
    {
        "name": "PowerPoint",
        "url": "https://powerpoint.cloud.microsoft"
    },
    {
        "name": "Teams",
        "url": "https://teams.microsoft.com"
    },
    {
        "name": "OneNote",
        "url": "https://www.onenote.com"
    },
    {
        "name": "Copilot",
        "url": "https://copilot.microsoft.com"
    }
]`,
  },
];

export function normalizeUrl(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return null;
  }
  const withScheme = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(withScheme);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null;
    }
    return parsed.href;
  } catch {
    return null;
  }
}

export function getGoogleS2FaviconUrl(targetUrl: string): string {
  try {
    const parsed = new URL(targetUrl);
    return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(parsed.hostname)}&sz=64`;
  } catch {
    return '';
  }
}

export function formatBytes(text: string): number {
  return new TextEncoder().encode(text).length;
}
