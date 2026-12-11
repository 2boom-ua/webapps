// Chrome Manifest V3 extension script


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
    { id: "aistudio", name: "AI Studio", url: "https://aistudio.google.com" }
];

const appsGridEl = document.getElementById("appsGrid");
const emptyStateEl = document.getElementById("emptyState");
const toggleEditBtn = document.getElementById("toggleEditBtn");
const toggleAddBtn = document.getElementById("toggleAddBtn");
const addFormEl = document.getElementById("addForm");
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

function renderGrid() {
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

        const openBtn = document.createElement("button");
        openBtn.type = "button";
        openBtn.className = "tile-open";
        openBtn.title = item.name;
        openBtn.addEventListener("click", () => {
            if (isEditMode) {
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
        const label = document.createElement("span");
        label.className = "tile-label";
        label.textContent = item.name;

        openBtn.appendChild(img);
        openBtn.appendChild(label);

        const deleteBtn = document.createElement("button");
        deleteBtn.type = "button";
        deleteBtn.className = "tile-delete";
        deleteBtn.title = "Delete " + item.name;
        deleteBtn.setAttribute("aria-label", "Delete " + item.name);
        deleteBtn.textContent = "×";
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
    await saveState();
    renderGrid();
}

function setAddFormVisible(visible) {
    addFormEl.classList.toggle("hidden", !visible);
    toggleAddBtn.setAttribute("aria-expanded", String(visible));
    formErrorEl.classList.add("hidden");
    formErrorEl.textContent = "";

    if (visible) {
        shortcutNameInput.value = "";
        shortcutUrlInput.value = "";
        shortcutNameInput.focus();
    }
}

function showFormError(message) {
    formErrorEl.textContent = message;
    formErrorEl.classList.remove("hidden");
}

toggleEditBtn.addEventListener("click", () => {
    isEditMode = !isEditMode;
    toggleEditBtn.textContent = isEditMode ? "Done" : "Edit";
    toggleEditBtn.setAttribute("aria-pressed", String(isEditMode));
    renderGrid();
});

toggleAddBtn.addEventListener("click", () => {
    const isCurrentlyHidden = addFormEl.classList.contains("hidden");
    setAddFormVisible(isCurrentlyHidden);
});

cancelAddBtn.addEventListener("click", () => {
    setAddFormVisible(false);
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

    const newShortcut = {
        id: "custom_" + Date.now() + "_" + Math.random().toString(36).slice(2, 7),
        name: name,
        url: validUrl
    };

    shortcutsState.push(newShortcut);
    await saveState();
    setAddFormVisible(false);
    renderGrid();
});

// [ADDED]
function showTransferStatus(message, isError) {
    transferStatusEl.textContent = message;
    transferStatusEl.classList.toggle("error", Boolean(isError));
    transferStatusEl.classList.remove("hidden");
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
});