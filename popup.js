// Chrome Manifest V3 extension script


const DEFAULT_SHORTCUTS = [
    { id: "search", name: "Search", url: "https://www.google.com/" },
    { id: "gmail", name: "Gmail", url: "https://mail.google.com/" },
    { id: "translate", name: "Translate", url: "https://translate.google.com/" },
    { id: "youtube", name: "YouTube", url: "https://www.youtube.com/" },
    { id: "maps", name: "Maps", url: "https://maps.google.com/" },
    { id: "gemini", name: "Gemini", url: "https://gemini.google.com/" },
    { id: "docs", name: "Docs", url: "https://docs.google.com/" },
    { id: "sheets", name: "Sheets", url: "https://docs.google.com/spreadsheets" },
    { id: "slides", name: "Slides", url: "https://docs.google.com/presentation" },
    { id: "chat", name: "Chat", url: "https://chat.google.com/" },
    { id: "meet", name: "Meet", url: "https://meet.google.com/" },
    { id: "forms", name: "Forms", url: "https://docs.google.com/forms" },
    { id: "drive", name: "Drive", url: "https://drive.google.com/" },
    { id: "keep", name: "Keep", url: "https://keep.google.com/" },
    { id: "calendar", name: "Calendar", url: "https://calendar.google.com/" },
    { id: "photos", name: "Photos", url: "https://photos.google.com/" },
    { id: "contacts", name: "Contacts", url: "https://contacts.google.com/" },
    { id: "tasks", name: "Tasks", url: "https://tasks.google.com/" },
    { id: "aistudio", name: "AI Studio", url: "https://aistudio.google.com/" },
    { id: "notebooklm", name: "NotebookLM", url: "https://notebooklm.google.com/" },
    { id: "bing", name: "Bing", url: "https://www.bing.com/" },
    { id: "outlook", name: "Outlook", url: "https://outlook.live.com/" },
    { id: "onedrive", name: "OneDrive", url: "https://onedrive.live.com/" },
    { id: "word", name: "Word", url: "https://word.cloud.microsoft/" },
    { id: "excel", name: "Excel", url: "https://excel.cloud.microsoft/" },
    { id: "powerpoint", name: "PowerPoint", url: "https://powerpoint.cloud.microsoft/" },
    { id: "teams", name: "Teams", url: "https://teams.microsoft.com/" },
    { id: "onenote", name: "OneNote", url: "https://www.onenote.com/" },
    { id: "copilot", name: "Copilot", url: "https://copilot.microsoft.com/" },
    { id: "todo", name: "To Do", url: "https://to-do.microsoft.com/" }
];

// [ADDED] 12 columns x 7 rows, popup has no scroll
const MAX_SHORTCUTS = 84;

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

// [ADDED] Apply last known popup width synchronously, before async storage is loaded
try {
    const cachedWidth = localStorage.getItem("popupWidth");
    if (cachedWidth) {
        document.documentElement.style.setProperty("--popup-width", cachedWidth + "px");
    }
} catch (err) {
    // Ignore: cache is optional
}

// [ADDED]
function i18n(key, params) {
    const message = chrome.i18n.getMessage(key, params);
    return message || key;
}

// [ADDED]
function applyI18n() {
    const elements = document.querySelectorAll("[data-i18n], [data-i18n-tooltip], [data-i18n-aria-label]");
    for (const el of elements) {
        const textKey = el.getAttribute("data-i18n");
        if (textKey) {
            el.textContent = i18n(textKey);
        }
        const tooltipKey = el.getAttribute("data-i18n-tooltip");
        if (tooltipKey) {
            el.setAttribute("data-tooltip", i18n(tooltipKey));
        }
        const ariaKey = el.getAttribute("data-i18n-aria-label");
        if (ariaKey) {
            el.setAttribute("aria-label", i18n(ariaKey));
        }
    }
}

function normalizeUrl(rawUrl) {
    const trimmed = rawUrl.trim();
    if (!trimmed) {
        return null;
    }
    const withScheme = /^https?:\/\//i.test(trimmed) ? trimmed : "https://" + trimmed;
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

let defaultGlobeDataUrlPromise = null;
// [ADDED] url -> "browser" | "s2", so re-renders skip the globe check
const iconSourceCache = new Map();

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

function resolveIconSrc(shortcut) {
    return getBrowserFaviconUrl(shortcut.url);
}

async function loadShortcutsFromBundle() {
    try {
        const response = await fetch(chrome.runtime.getURL("shortcuts.json"));
        if (!response.ok) {
            return null;
        }
        const rawData = await response.json();
        if (!Array.isArray(rawData)) {
            return null;
        }
        const baseTime = Date.now();
        const result = [];
        for (let i = 0; i < rawData.length; i++) {
            const entry = rawData[i];
            if (!entry || typeof entry !== "object") {
                return null;
            }
            const name = typeof entry.name === "string" ? entry.name.trim() : "";
            const validUrl = typeof entry.url === "string" ? normalizeUrl(entry.url) : null;
            if (!name || !validUrl) {
                return null;
            }
            result.push({
                id: "bundle_" + baseTime + "_" + i + "_" + Math.random().toString(36).slice(2, 6),
                name: name,
                url: validUrl
            });
        }
        return result;
    } catch (err) {
        return null;
    }
}

async function loadState() {
    const stored = await chrome.storage.local.get(["shortcuts", "icons"]);
    if (Object.prototype.hasOwnProperty.call(stored, "icons")) {
        await chrome.storage.local.remove("icons");
    }
    if (!Array.isArray(stored.shortcuts)) {
        const bundleShortcuts = await loadShortcutsFromBundle();
        if (Array.isArray(bundleShortcuts)) {
            shortcutsState = bundleShortcuts;
        } else {
            shortcutsState = DEFAULT_SHORTCUTS.slice();
        }
        await chrome.storage.local.set({
            shortcuts: shortcutsState
        });
        return;
    }

    // [CHANGED] Keep only valid entries so one bad item cannot break renderGrid
    shortcutsState = stored.shortcuts
        .filter((item) => item && typeof item === "object" && typeof item.id === "string" && typeof item.name === "string" && typeof item.url === "string" && normalizeUrl(item.url))
        .map((item) => ({ ...item, url: normalizeUrl(item.url) }));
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
    // [REMOVED] duplicate branch (count <= 20), covered by the next one
    if (count <= 25) {
        return { cols: 5, widthPx: 356, compact: false };
    }
    // [REMOVED] duplicate branch (count <= 30), covered by the next one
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
    // [ADDED] Remember width for the next popup open
    try {
        localStorage.setItem("popupWidth", String(spec.widthPx));
    } catch (err) {
        // Ignore: cache is optional
    }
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
            // [CHANGED] Handle storage write errors (function is sync, so no await)
            saveState().catch((err) => {
                console.error("Failed to save shortcuts order:", err);
            });
        }
        // [ADDED] Revert in-memory order if drag was cancelled
        if (!commit && session.moved) {
            shortcutsState = session.originalOrder;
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
        // [ADDED] Snapshot of the order to restore it on cancel
        dragSession.originalOrder = shortcutsState.slice();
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
    // [ADDED] Re-render so DOM matches the restored order
    renderGrid();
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
            // [ADDED] Keep receiving pointer events even outside the popup
            openBtn.setPointerCapture(event.pointerId);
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
        let fallbackApplied = false;
        // [ADDED] True if the icon source for this url was already resolved earlier
        const cachedSource = iconSourceCache.get(item.url);
        const applyS2Fallback = () => {
            if (fallbackApplied) {
                return;
            }
            fallbackApplied = true;
            const s2Url = getGoogleS2FaviconUrl(item.url);
            if (s2Url) {
                // [ADDED]
                iconSourceCache.set(item.url, "s2");
                img.src = s2Url;
            }
        };

        // [CHANGED] Second failure (S2 also failed): show default globe or hide the image
        let globeApplied = false;
        img.addEventListener("error", async () => {
            if (!fallbackApplied) {
                applyS2Fallback();
                return;
            }
            if (globeApplied) {
                return;
            }
            globeApplied = true;
            const defaultGlobe = await getDefaultGlobeDataUrl();
            if (defaultGlobe) {
                img.src = defaultGlobe;
            } else {
                img.style.visibility = "hidden";
            }
        });
        img.addEventListener("load", async () => {
            // [CHANGED] Skip the check if the source is already known
            if (fallbackApplied || cachedSource !== undefined) {
                return;
            }
            try {
                const defaultGlobe = await getDefaultGlobeDataUrl();
                if (defaultGlobe && imageToDataUrl(img) === defaultGlobe) {
                    applyS2Fallback();
                } else {
                    // [ADDED]
                    iconSourceCache.set(item.url, "browser");
                }
            } catch (err) {
                // Keep browser favicon if canvas check fails
            }
        });
        // [CHANGED] Use the known working source right away
        if (cachedSource === "s2") {
            fallbackApplied = true;
            img.src = getGoogleS2FaviconUrl(item.url);
        } else {
            img.src = resolveIconSrc(item);
        }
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
        // [CHANGED]
        deleteBtn.setAttribute("data-tooltip", i18n("deleteTooltip"));
        // [CHANGED]
        deleteBtn.setAttribute("aria-label", i18n("deleteAriaLabel", [item.name]));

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
        // [CHANGED]
        formTitleEl.textContent = i18n("formAddTitle");
        shortcutNameInput.value = "";
        shortcutUrlInput.value = "";
        shortcutNameInput.focus();
    }
}

function openEditForm(item) {
    editingShortcutId = item.id;
    // [CHANGED]
    formTitleEl.textContent = i18n("formEditTitle");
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
    // [CHANGED]
    toggleEditBtn.setAttribute("aria-label", i18n(isEditMode ? "finishEditAriaLabel" : "editAriaLabel"));
    // [CHANGED]
    toggleEditBtn.setAttribute("data-tooltip", i18n(isEditMode ? "finishEditTooltip" : "editTooltip"));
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
        // [CHANGED]
        showFormError(i18n("errorNameRequired"));
        return;
    }
    if (!validUrl) {
        // [CHANGED]
        showFormError(i18n("errorUrlInvalid"));
        return;
    }

    if (editingShortcutId !== null) {
        shortcutsState = shortcutsState.map((item) =>
            item.id === editingShortcutId ? { ...item, name: name, url: validUrl } : item
        );
    } else {
        // [ADDED]
        if (shortcutsState.length >= MAX_SHORTCUTS) {
            showFormError(i18n("errorLimitReached", [String(MAX_SHORTCUTS)]));
            return;
        }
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

// [CHANGED]
function showTransferStatus(key, params, isError) {
    if (transferStatusTimer) {
        clearTimeout(transferStatusTimer);
    }
    transferStatusEl.textContent = i18n(key, params);
    transferStatusEl.classList.toggle("error", Boolean(isError));
    transferStatusEl.classList.remove("hidden");
    transferStatusTimer = setTimeout(() => {
        transferStatusEl.classList.add("hidden");
        transferStatusTimer = null;
    }, 3500);
}

function buildImportedShortcuts(rawData) {
    if (!Array.isArray(rawData)) {
        // [CHANGED]
        throw new Error(i18n("errorJsonRoot"));
    }
    const result = [];
    const baseTime = Date.now();
    // [CHANGED] Only the first MAX_SHORTCUTS entries are imported
    for (let i = 0; i < Math.min(rawData.length, MAX_SHORTCUTS); i++) {
        const entry = rawData[i];
        if (!entry || typeof entry !== "object") {
            // [CHANGED]
            throw new Error(i18n("errorInvalidItem", [String(i)]));
        }
        // [CHANGED] Limit imported name to 32 chars, same as maxlength in the form
        const name = typeof entry.name === "string" ? entry.name.trim().slice(0, 32) : "";
        const validUrl = typeof entry.url === "string" ? normalizeUrl(entry.url) : null;
        if (!name || !validUrl) {
            // [CHANGED]
            throw new Error(i18n("errorInvalidNameUrl", [String(i)]));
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
    // [CHANGED]
    showTransferStatus("exportedCount", [String(exportData.length)], false);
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
        // [REMOVED] await chrome.storage.local.clear();
        // [ADDED] Keep old state to roll back if the write fails
        const previousShortcuts = shortcutsState;
        shortcutsState = importedShortcuts;
        try {
            await saveState();
        } catch (saveErr) {
            shortcutsState = previousShortcuts;
            throw saveErr;
        }
        renderGrid();
        // [CHANGED]
        if (parsed.length > MAX_SHORTCUTS) {
            showTransferStatus("importedTruncated", [String(importedShortcuts.length), String(parsed.length)], false);
        } else {
            showTransferStatus("importedCount", [String(importedShortcuts.length)], false);
        }
    } catch (err) {
        // [CHANGED]
        showTransferStatus("importErrorPrefix", [err && err.message ? err.message : "Invalid JSON."], true);
    } finally {
        importFileInput.value = "";
    }
});

document.addEventListener("DOMContentLoaded", async () => {
    // [ADDED]
    applyI18n();
    await loadState();
    renderGrid();
});
