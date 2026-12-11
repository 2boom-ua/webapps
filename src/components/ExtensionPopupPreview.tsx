import React, { useEffect, useRef, useState } from 'react';
import { Moon, RotateCcw, Sun, Upload, Download } from 'lucide-react';
import {
  DEFAULT_SHORTCUTS,
  ShortcutEntry,
  getGoogleS2FaviconUrl,
  normalizeUrl,
} from '../data/extensionFiles';
import { triggerDownloadBlob } from '../utils/zip';

interface ExtensionPopupPreviewProps {
  shortcuts: ShortcutEntry[];
  onChangeShortcuts: (next: ShortcutEntry[]) => void;
  onSyncShortcutsFile: (shortcuts: ShortcutEntry[]) => void;
}

interface TileIconProps {
  name: string;
  url: string;
  isDark: boolean;
  compact: boolean;
}

function TileIcon({
  name,
  url,
  isDark,
  compact,
  wellBg,
  wellBorder,
  isHovered = false,
}: TileIconProps & {
  wellBg: string;
  wellBorder: string;
  isHovered?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const s2Url = getGoogleS2FaviconUrl(url);
  const iconSizeClass = compact ? 'h-[20px] w-[20px]' : 'h-[24px] w-[24px]';
  const wrapClass = compact
    ? 'h-[34px] w-[34px] rounded-[10px]'
    : 'h-[44px] w-[44px] rounded-[13px]';

  const inner =
    failed || !s2Url ? (
      <span
        className={`pointer-events-none flex ${iconSizeClass} items-center justify-center rounded-[6px] text-[12px] font-semibold select-none`}
        style={{
          backgroundColor: isDark ? '#35363a' : '#e8f0fe',
          color: isDark ? '#8ab4f8' : '#1a73e8',
        }}
        aria-hidden="true"
      >
        {(name.trim()[0] || '?').toUpperCase()}
      </span>
    ) : (
      <img
        src={s2Url}
        alt={name}
        draggable={false}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`pointer-events-none ${iconSizeClass} rounded-[6px] object-contain select-none`}
      />
    );

  return (
    <span
      className={`pointer-events-none flex shrink-0 items-center justify-center transition-[background-color,border-color,transform,box-shadow] duration-150 ${wrapClass}`}
      style={{
        backgroundColor: wellBg,
        border: `1px solid ${wellBorder}`,
        transform: isHovered ? 'scale(1.05)' : undefined,
        boxShadow: isHovered
          ? isDark
            ? '0 2px 10px rgba(0, 0, 0, 0.32)'
            : '0 2px 8px rgba(26, 115, 232, 0.12)'
          : undefined,
      }}
    >
      {inner}
    </span>
  );
}

interface DragGhostState {
  item: ShortcutEntry;
  left: number;
  top: number;
  width: number;
  height: number;
  compact: boolean;
}

interface DragSession {
  id: string;
  startX: number;
  startY: number;
  active: boolean;
  rect: DOMRect;
  offsetX: number;
  offsetY: number;
  item: ShortcutEntry;
  compact: boolean;
}

interface AdaptiveGridSpec {
  cols: number;
  widthPx: number;
  compact: boolean;
}

export function getAdaptiveGridSpec(count: number): AdaptiveGridSpec {
  if (count <= 16) return { cols: 4, widthPx: 288, compact: false };
  if (count <= 25) return { cols: 5, widthPx: 356, compact: false };
  if (count <= 36) return { cols: 6, widthPx: 424, compact: false };
  if (count <= 42) return { cols: 7, widthPx: 492, compact: false };
  if (count <= 48) return { cols: 8, widthPx: 560, compact: false };
  if (count <= 54) return { cols: 9, widthPx: 628, compact: false };
  if (count <= 60) return { cols: 10, widthPx: 696, compact: false };
  return { cols: Math.min(12, Math.ceil(count / 7)), widthPx: 800, compact: true };
}

export const ExtensionPopupPreview: React.FC<ExtensionPopupPreviewProps> = ({
  shortcuts,
  onChangeShortcuts,
  onSyncShortcutsFile,
}) => {
  const [isDark, setIsDark] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [lockedHeightPx, setLockedHeightPx] = useState<number | null>(null);
  const [editingShortcutId, setEditingShortcutId] = useState<string | null>(null);
  const [nameInput, setNameInput] = useState('');
  const [urlInput, setUrlInput] = useState('');
  const [formError, setFormError] = useState('');
  const [transferStatus, setTransferStatus] = useState<{
    message: string;
    isError: boolean;
  } | null>(null);
  const [lastLaunched, setLastLaunched] = useState<string | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dragGhost, setDragGhost] = useState<DragGhostState | null>(null);
  const [hoveredTileId, setHoveredTileId] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const nameRef = useRef<HTMLInputElement | null>(null);
  const popupFrameRef = useRef<HTMLDivElement | null>(null);
  const transferTimerRef = useRef<number | null>(null);
  const tileRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const dragSessionRef = useRef<DragSession | null>(null);
  const suppressClickIdRef = useRef<string | null>(null);
  const shortcutsRef = useRef(shortcuts);
  const onChangeShortcutsRef = useRef(onChangeShortcuts);
  const isEditModeRef = useRef(isEditMode);

  shortcutsRef.current = shortcuts;
  onChangeShortcutsRef.current = onChangeShortcuts;
  isEditModeRef.current = isEditMode;

  const endDragSession = () => {
    dragSessionRef.current = null;
    setDraggingId(null);
    setDragGhost(null);
  };

  useEffect(() => {
    const handlePointerMove = (event: PointerEvent) => {
      const session = dragSessionRef.current;
      if (!session || !isEditModeRef.current) {
        return;
      }

      const dx = event.clientX - session.startX;
      const dy = event.clientY - session.startY;

      if (!session.active) {
        if (Math.hypot(dx, dy) < 5) {
          return;
        }
        session.active = true;
        setDraggingId(session.id);
      }

      setDragGhost({
        item: session.item,
        left: event.clientX - session.offsetX,
        top: event.clientY - session.offsetY,
        width: session.rect.width,
        height: session.rect.height,
        compact: session.compact,
      });

      const currentList = shortcutsRef.current;
      let hitIndex = -1;
      for (let i = 0; i < currentList.length; i++) {
        const candidate = currentList[i];
        if (candidate.id === session.id) {
          continue;
        }
        const el = tileRefs.current.get(candidate.id);
        if (!el) {
          continue;
        }
        const rect = el.getBoundingClientRect();
        if (
          event.clientX >= rect.left &&
          event.clientX <= rect.right &&
          event.clientY >= rect.top &&
          event.clientY <= rect.bottom
        ) {
          hitIndex = i;
          break;
        }
      }

      if (hitIndex === -1) {
        return;
      }

      const fromIndex = currentList.findIndex((s) => s.id === session.id);
      if (fromIndex !== -1 && fromIndex !== hitIndex) {
        const next = currentList.slice();
        const [moved] = next.splice(fromIndex, 1);
        next.splice(hitIndex, 0, moved);
        shortcutsRef.current = next;
        onChangeShortcutsRef.current(next);
      }
    };

    const finishDrag = () => {
      const session = dragSessionRef.current;
      if (!session) {
        return;
      }
      dragSessionRef.current = null;
      if (session.active) {
        const droppedId = session.id;
        suppressClickIdRef.current = droppedId;
        window.setTimeout(() => {
          if (suppressClickIdRef.current === droppedId) {
            suppressClickIdRef.current = null;
          }
        }, 60);
        setDraggingId(null);
        setDragGhost(null);
      }
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', finishDrag);
    window.addEventListener('pointercancel', finishDrag);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', finishDrag);
      window.removeEventListener('pointercancel', finishDrag);
    };
  }, []);

  const showTransientStatus = (message: string, isError: boolean) => {
    if (transferTimerRef.current !== null) {
      window.clearTimeout(transferTimerRef.current);
    }
    setTransferStatus({ message, isError });
    transferTimerRef.current = window.setTimeout(() => {
      setTransferStatus(null);
      transferTimerRef.current = null;
    }, 3500);
  };

  const palette = isDark
    ? {
        bg: '#1e1f22',
        surface: '#282a2e',
        surfaceHover: '#32353b',
        tileWell: 'transparent',
        tileWellBorder: 'rgba(255, 255, 255, 0.08)',
        tileWellEdit: '#2d3036',
        tileWellEditBorder: 'rgba(255, 255, 255, 0.12)',
        btnBg: '#2b2d31',
        btnHover: '#36393f',
        text: '#e8eaed',
        textMuted: '#9aa0a6',
        border: '#3a3d42',
        accent: '#8ab4f8',
        accentHover: '#9ac0f9',
        accentSoft: 'rgba(138, 180, 248, 0.16)',
        accentText: '#1e1f22',
        danger: '#f28b82',
        dangerText: '#1e1f22',
        deleteBg: 'rgba(242, 139, 130, 0.16)',
        deleteFg: '#f28b82',
        deleteBorder: 'rgba(242, 139, 130, 0.3)',
        tooltipBg: '#2b2d31',
        tooltipText: '#e8eaed',
        tooltipBorder: '#4a4d51',
        inputBg: '#1e1f22',
      }
    : {
        bg: '#ffffff',
        surface: '#f4f6f9',
        surfaceHover: '#edf2fa',
        tileWell: 'transparent',
        tileWellBorder: '#eceef2',
        tileWellEdit: '#ffffff',
        tileWellEditBorder: '#e2e6ec',
        btnBg: '#f1f3f6',
        btnHover: '#e4e8ee',
        text: '#1f1f1f',
        textMuted: '#5f6368',
        border: '#e1e4e8',
        accent: '#1a73e8',
        accentHover: '#1765cc',
        accentSoft: 'rgba(26, 115, 232, 0.12)',
        accentText: '#ffffff',
        danger: '#d93025',
        dangerText: '#ffffff',
        deleteBg: '#fce8e6',
        deleteFg: '#d93025',
        deleteBorder: 'rgba(217, 48, 37, 0.24)',
        tooltipBg: '#ffffff',
        tooltipText: '#1f1f1f',
        tooltipBorder: '#dadce0',
        inputBg: '#ffffff',
      };

  const closeForm = () => {
    setEditingShortcutId(null);
    setIsAddOpen(false);
    setLockedHeightPx(null);
    setFormError('');
  };

  const lockCurrentHeightAndOpenForm = () => {
    if (!isAddOpen && popupFrameRef.current) {
      setLockedHeightPx(Math.ceil(popupFrameRef.current.getBoundingClientRect().height));
    }
    setIsAddOpen(true);
  };

  const openAddForm = () => {
    const switchingFromEdit = editingShortcutId !== null;
    const nextOpen = switchingFromEdit ? true : !isAddOpen;
    setEditingShortcutId(null);
    setFormError('');
    if (nextOpen) {
      lockCurrentHeightAndOpenForm();
      setNameInput('');
      setUrlInput('');
      setTimeout(() => nameRef.current?.focus(), 0);
    } else {
      closeForm();
    }
  };

  const openEditShortcutForm = (item: ShortcutEntry) => {
    setEditingShortcutId(item.id);
    setNameInput(item.name);
    setUrlInput(item.url);
    setFormError('');
    lockCurrentHeightAndOpenForm();
    setTimeout(() => {
      nameRef.current?.focus();
      nameRef.current?.select();
    }, 0);
  };

  const handleAddSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmedName = nameInput.trim();
    const validUrl = normalizeUrl(urlInput);

    if (!trimmedName) {
      setFormError('Please enter a shortcut name.');
      return;
    }
    if (!validUrl) {
      setFormError('Please enter a valid http or https URL.');
      return;
    }

    if (editingShortcutId !== null) {
      onChangeShortcuts(
        shortcuts.map((item) =>
          item.id === editingShortcutId ? { ...item, name: trimmedName, url: validUrl } : item
        )
      );
    } else {
      const created: ShortcutEntry = {
        id: `custom_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        name: trimmedName,
        url: validUrl,
      };
      onChangeShortcuts([...shortcuts, created]);
    }

    closeForm();
  };

  const handleDelete = (id: string) => {
    endDragSession();
    if (editingShortcutId === id) {
      closeForm();
    }
    onChangeShortcuts(shortcuts.filter((item) => item.id !== id));
  };

  const handleExportShortcuts = () => {
    const exportData = shortcuts.map((item) => ({
      name: item.name,
      url: item.url,
    }));
    const jsonText = JSON.stringify(exportData, null, 4);
    const blob = new Blob([jsonText], { type: 'application/json' });
    triggerDownloadBlob(blob, 'shortcuts.json');
    showTransientStatus(`Exported ${exportData.length} shortcuts.`, false);
  };

  const handleImportChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    try {
      const text = await file.text();
      const parsed: unknown = JSON.parse(text);
      if (!Array.isArray(parsed)) {
        throw new Error('JSON root must be an array.');
      }

      const baseTime = Date.now();
      const imported: ShortcutEntry[] = parsed.map((entry, idx) => {
        if (!entry || typeof entry !== 'object') {
          throw new Error(`Invalid item at index ${idx}.`);
        }
        const raw = entry as { name?: unknown; url?: unknown };
        const name = typeof raw.name === 'string' ? raw.name.trim() : '';
        const validUrl = typeof raw.url === 'string' ? normalizeUrl(raw.url) : null;
        if (!name || !validUrl) {
          throw new Error(`Invalid name or URL at index ${idx}.`);
        }
        return {
          id: `custom_${baseTime}_${idx}_${Math.random().toString(36).slice(2, 6)}`,
          name,
          url: validUrl,
        };
      });

      onChangeShortcuts(imported);
      showTransientStatus(`Imported ${imported.length} shortcuts.`, false);
    } catch (err) {
      showTransientStatus(
        `Import error: ${err instanceof Error ? err.message : 'Invalid JSON.'}`,
        true
      );
    } finally {
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleResetDefaults = () => {
    endDragSession();
    onChangeShortcuts(DEFAULT_SHORTCUTS.slice());
    setIsEditMode(false);
    showTransientStatus(`Restored ${DEFAULT_SHORTCUTS.length} default shortcuts.`, false);
  };

  const gridSpec = getAdaptiveGridSpec(shortcuts.length);
  const rowsCount = Math.max(4, Math.ceil(Math.max(1, shortcuts.length) / gridSpec.cols));

  return (
    <div className="flex flex-col items-center">
      <div className="mb-4 flex w-full items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">Живий перегляд вікна</h2>
          <p className="text-xs text-slate-500 tabular-nums">
            {gridSpec.cols}×{rowsCount} сітка · {gridSpec.widthPx}px · {shortcuts.length} ярликів
          </p>
        </div>
        <div
          className="flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-100 p-0.5"
          role="group"
          aria-label="Тема вікна розширення"
        >
          <button
            type="button"
            onClick={() => setIsDark(false)}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
              !isDark ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Sun className="h-3.5 w-3.5" />
            Світла
          </button>
          <button
            type="button"
            onClick={() => setIsDark(true)}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
              isDark ? 'bg-slate-800 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Moon className="h-3.5 w-3.5" />
            Темна
          </button>
        </div>
      </div>

      {/* Adaptive Chrome Extension Popup Frame (scrollable horizontally only if parent is narrower than 800px) */}
      <div className="w-full overflow-x-auto pb-1">
        <div
          ref={popupFrameRef}
          className={`mx-auto flex flex-col overflow-hidden rounded-[16px] border p-[10px] leading-normal shadow-md subpixel-antialiased transition-[width,background-color,color] duration-150 ${
            draggingId ? 'cursor-grabbing select-none' : ''
          }`}
          style={{
            width: `${gridSpec.widthPx}px`,
            minWidth: '288px',
            maxWidth: '800px',
            height: lockedHeightPx !== null ? `${lockedHeightPx}px` : undefined,
            backgroundColor: palette.bg,
            color: palette.text,
            borderColor: palette.border,
            fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif',
          }}
        >
          {/* Header */}
          <div className="relative z-40 mb-[8px] flex shrink-0 items-center justify-between pt-[2px] pb-[4px]">
            <div className="flex min-w-0 items-center gap-[8px]">
              <svg viewBox="0 0 18 18" width="18" height="18" className="shrink-0" aria-hidden="true">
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
              <span className="whitespace-nowrap text-[15px] font-semibold tracking-[-0.01em]">
                Web Apps
              </span>
            </div>
            <div className="flex shrink-0 items-center gap-[6px]">
              <button
                type="button"
                aria-label="Import shortcuts"
                onClick={() => fileInputRef.current?.click()}
                className="group relative inline-flex h-[28px] w-[28px] cursor-pointer items-center justify-center rounded-[9px] border border-transparent p-0 transition-colors"
                style={{
                  backgroundColor: palette.btnBg,
                  color: palette.textMuted,
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = palette.btnHover;
                  e.currentTarget.style.color = palette.text;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = palette.btnBg;
                  e.currentTarget.style.color = palette.textMuted;
                }}
              >
                <svg viewBox="0 0 16 16" width="15" height="15" fill="none" aria-hidden="true">
                  <path
                    d="M8 2.5V10M8 10L5.25 7.25M8 10L10.75 7.25M3 11.5V12.75C3 13.1642 3.33579 13.5 3.75 13.5H12.25C12.6642 13.5 13 13.1642 13 12.75V11.5"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-[calc(100%+6px)] right-0 z-30 whitespace-nowrap rounded-[6px] border px-[8px] py-[4px] text-[11px] font-medium leading-[1.25] opacity-0 shadow-md transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100"
                  style={{
                    backgroundColor: palette.tooltipBg,
                    color: palette.tooltipText,
                    borderColor: palette.tooltipBorder,
                  }}
                >
                  Import shortcuts JSON
                </span>
              </button>
              <button
                type="button"
                aria-label="Export shortcuts"
                onClick={handleExportShortcuts}
                className="group relative inline-flex h-[28px] w-[28px] cursor-pointer items-center justify-center rounded-[9px] border border-transparent p-0 transition-colors"
                style={{
                  backgroundColor: palette.btnBg,
                  color: palette.textMuted,
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = palette.btnHover;
                  e.currentTarget.style.color = palette.text;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = palette.btnBg;
                  e.currentTarget.style.color = palette.textMuted;
                }}
              >
                <svg viewBox="0 0 16 16" width="15" height="15" fill="none" aria-hidden="true">
                  <path
                    d="M8 10V2.5M8 2.5L5.25 5.25M8 2.5L10.75 5.25M3 11.5V12.75C3 13.1642 3.33579 13.5 3.75 13.5H12.25C12.6642 13.5 13 13.1642 13 12.75V11.5"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-[calc(100%+6px)] right-0 z-30 whitespace-nowrap rounded-[6px] border px-[8px] py-[4px] text-[11px] font-medium leading-[1.25] opacity-0 shadow-md transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100"
                  style={{
                    backgroundColor: palette.tooltipBg,
                    color: palette.tooltipText,
                    borderColor: palette.tooltipBorder,
                  }}
                >
                  Export shortcuts JSON
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  endDragSession();
                  setIsEditMode((prev) => {
                    const next = !prev;
                    if (!next && editingShortcutId !== null) {
                      closeForm();
                    }
                    return next;
                  });
                }}
                aria-pressed={isEditMode}
                aria-label={isEditMode ? 'Finish editing' : 'Edit shortcuts'}
                className="group relative inline-flex h-[28px] w-[28px] cursor-pointer items-center justify-center rounded-[9px] border p-0 transition-colors"
                style={{
                  borderColor: isEditMode ? palette.accent : 'transparent',
                  backgroundColor: isEditMode ? palette.accentSoft : palette.btnBg,
                  color: isEditMode ? palette.accent : palette.textMuted,
                }}
                onMouseEnter={(e) => {
                  if (!isEditMode) {
                    e.currentTarget.style.backgroundColor = palette.btnHover;
                    e.currentTarget.style.color = palette.text;
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isEditMode) {
                    e.currentTarget.style.backgroundColor = palette.btnBg;
                    e.currentTarget.style.color = palette.textMuted;
                  }
                }}
              >
                <svg viewBox="0 0 16 16" width="15" height="15" fill="none" aria-hidden="true">
                  <path
                    d="M11.35 2.45a1.54 1.54 0 0 1 2.18 2.18L5.3 12.86l-2.9.72.72-2.9 8.23-8.23Z"
                    stroke="currentColor"
                    strokeWidth="1.45"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M9.9 3.9l2.2 2.2"
                    stroke="currentColor"
                    strokeWidth="1.45"
                    strokeLinecap="round"
                  />
                </svg>
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-[calc(100%+6px)] right-0 z-30 whitespace-nowrap rounded-[6px] border px-[8px] py-[4px] text-[11px] font-medium leading-[1.25] opacity-0 shadow-md transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100"
                  style={{
                    backgroundColor: palette.tooltipBg,
                    color: palette.tooltipText,
                    borderColor: palette.tooltipBorder,
                  }}
                >
                  {isEditMode ? 'Finish editing' : 'Reorder, rename or delete'}
                </span>
              </button>
              <button
                type="button"
                onClick={openAddForm}
                aria-expanded={isAddOpen && editingShortcutId === null}
                aria-label="Add shortcut"
                className="group relative inline-flex h-[28px] w-[28px] cursor-pointer items-center justify-center rounded-[9px] border p-0 transition-colors"
                style={{
                  borderColor: palette.accent,
                  backgroundColor: palette.accent,
                  color: palette.accentText,
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = palette.accentHover;
                  e.currentTarget.style.borderColor = palette.accentHover;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = palette.accent;
                  e.currentTarget.style.borderColor = palette.accent;
                }}
              >
                <svg viewBox="0 0 16 16" width="15" height="15" fill="none" aria-hidden="true">
                  <path
                    d="M8 3.25V12.75M3.25 8H12.75"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                  />
                </svg>
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-[calc(100%+6px)] right-0 z-30 whitespace-nowrap rounded-[6px] border px-[8px] py-[4px] text-[11px] font-medium leading-[1.25] opacity-0 shadow-md transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100"
                  style={{
                    backgroundColor: palette.tooltipBg,
                    color: palette.tooltipText,
                    borderColor: palette.tooltipBorder,
                  }}
                >
                  Add shortcut
                </span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                onChange={handleImportChange}
                className="hidden"
              />
            </div>
          </div>

          {/* Add / Edit Form */}
          {isAddOpen && (
            <form
              onSubmit={handleAddSubmit}
              noValidate
              className="mb-[10px] shrink-0 rounded-[14px] border p-[12px]"
              style={{
                backgroundColor: palette.surface,
                borderColor: palette.border,
              }}
            >
              <p className="mb-[8px] text-[12px] font-semibold" style={{ color: palette.text }}>
                {editingShortcutId !== null ? 'Edit shortcut' : 'Add shortcut'}
              </p>
              <div className="mb-[8px] flex flex-col gap-[4px]">
                <label
                  htmlFor="sim-shortcut-name"
                  className="text-[11px] font-medium"
                  style={{ color: palette.textMuted }}
                >
                  Name
                </label>
                <input
                  ref={nameRef}
                  id="sim-shortcut-name"
                  type="text"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  placeholder="e.g. NotebookLM"
                  maxLength={32}
                  className="w-full rounded-[8px] border px-[10px] py-[7px] text-[12px] outline-none"
                  style={{
                    backgroundColor: palette.inputBg,
                    color: palette.text,
                    borderColor: palette.border,
                  }}
                />
              </div>
              <div className="mb-[8px] flex flex-col gap-[4px]">
                <label
                  htmlFor="sim-shortcut-url"
                  className="text-[11px] font-medium"
                  style={{ color: palette.textMuted }}
                >
                  URL
                </label>
                <input
                  id="sim-shortcut-url"
                  type="url"
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  placeholder="https://notebooklm.google.com"
                  className="w-full rounded-[8px] border px-[10px] py-[7px] text-[12px] outline-none"
                  style={{
                    backgroundColor: palette.inputBg,
                    color: palette.text,
                    borderColor: palette.border,
                  }}
                />
              </div>
              {formError && (
                <p role="alert" className="mb-[8px] text-[11px]" style={{ color: palette.danger }}>
                  {formError}
                </p>
              )}
              <div className="flex justify-end gap-[6px]">
                <button
                  type="button"
                  onClick={closeForm}
                  className="cursor-pointer rounded-[8px] border px-[12px] py-[5px] text-[12px] font-medium"
                  style={{
                    borderColor: palette.border,
                    backgroundColor: palette.btnBg,
                    color: palette.text,
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="cursor-pointer rounded-[8px] border px-[12px] py-[5px] text-[12px] font-medium"
                  style={{
                    borderColor: palette.accent,
                    backgroundColor: palette.accent,
                    color: palette.accentText,
                  }}
                >
                  Save
                </button>
              </div>
            </form>
          )}

          {/* Adaptive Grid: no scrollbar when form is closed; internal vertical scroll only while form holds window height */}
          <div
            className={`relative z-10 ${isAddOpen ? 'min-h-0 flex-1 overflow-y-auto overflow-x-hidden pr-[2px]' : 'flex-1 overflow-hidden'}`}
            style={!isAddOpen ? { minHeight: '300px' } : undefined}
          >
            {shortcuts.length === 0 ? (
              <p className="px-[8px] py-[28px] text-center text-[12px]" style={{ color: palette.textMuted }}>
                No shortcuts yet. Click "+" to create one.
              </p>
            ) : (
            <div
              className={`grid ${gridSpec.compact ? 'gap-[3px]' : 'gap-[4px]'}`}
              style={{
                gridTemplateColumns: `repeat(${gridSpec.cols}, minmax(0, 1fr))`,
              }}
            >
              {shortcuts.map((item) => {
                const safeUrl = normalizeUrl(item.url);
                const tileSpacing = gridSpec.compact
                  ? 'gap-[3px] px-[2px] py-[4px] rounded-[10px]'
                  : 'gap-[4px] px-[2px] pt-[5px] pb-[6px] rounded-[13px]';
                const isDragPlaceholder = draggingId === item.id;
                const wellBg = isEditMode ? palette.tileWellEdit : palette.tileWell;
                const wellBorder = isEditMode ? palette.tileWellEditBorder : palette.tileWellBorder;
                const tileContent = (
                  <>
                    <TileIcon
                      name={item.name}
                      url={item.url}
                      isDark={isDark}
                      compact={gridSpec.compact}
                      wellBg={wellBg}
                      wellBorder={wellBorder}
                      isHovered={hoveredTileId === item.id && !draggingId}
                    />
                    <span className="pointer-events-none max-w-full overflow-hidden text-ellipsis whitespace-nowrap text-[11px] font-normal leading-[1.25]">
                      {item.name}
                    </span>
                  </>
                );

                return (
                  <div
                    key={item.id}
                    ref={(el) => {
                      if (el) {
                        tileRefs.current.set(item.id, el);
                      } else {
                        tileRefs.current.delete(item.id);
                      }
                    }}
                    className="relative flex flex-col items-center hover:z-20 focus-within:z-20"
                  >
                    {!isEditMode && safeUrl ? (
                      <a
                        href={safeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => setLastLaunched(`${item.name} (${safeUrl})`)}
                        className={`flex w-full cursor-pointer flex-col items-center border-0 bg-transparent no-underline transition-colors duration-150 ${tileSpacing}`}
                        style={{ color: palette.text }}
                        onMouseEnter={(e) => {
                          setHoveredTileId(item.id);
                          e.currentTarget.style.backgroundColor = palette.surfaceHover;
                        }}
                        onMouseLeave={(e) => {
                          setHoveredTileId((prev) => (prev === item.id ? null : prev));
                          e.currentTarget.style.backgroundColor = 'transparent';
                        }}
                      >
                        {tileContent}
                      </a>
                    ) : (
                      <button
                        type="button"
                        onPointerDown={(e) => {
                          if (!isEditMode) {
                            return;
                          }
                          if (e.pointerType === 'mouse' && e.button !== 0) {
                            return;
                          }
                          const rect = e.currentTarget.getBoundingClientRect();
                          dragSessionRef.current = {
                            id: item.id,
                            startX: e.clientX,
                            startY: e.clientY,
                            active: false,
                            rect,
                            offsetX: e.clientX - rect.left,
                            offsetY: e.clientY - rect.top,
                            item,
                            compact: gridSpec.compact,
                          };
                        }}
                        onClick={() => {
                          if (suppressClickIdRef.current === item.id) {
                            suppressClickIdRef.current = null;
                            return;
                          }
                          openEditShortcutForm(item);
                        }}
                        className={`flex w-full touch-none select-none flex-col items-center border-0 transition-colors duration-150 ${
                          draggingId ? 'cursor-grabbing' : 'cursor-grab'
                        } ${tileSpacing}`}
                        style={{
                          color: palette.text,
                          backgroundColor:
                            editingShortcutId === item.id && !isDragPlaceholder
                              ? palette.accentSoft
                              : palette.surface,
                          opacity: isDragPlaceholder ? 0.25 : 1,
                          outline: isDragPlaceholder
                            ? `1.5px dashed ${palette.accent}`
                            : editingShortcutId === item.id
                              ? `1.5px solid ${palette.accent}`
                              : 'none',
                        }}
                        onMouseEnter={(e) => {
                          if (!draggingId) {
                            setHoveredTileId(item.id);
                            e.currentTarget.style.backgroundColor = palette.surfaceHover;
                          }
                        }}
                        onMouseLeave={(e) => {
                          setHoveredTileId((prev) => (prev === item.id ? null : prev));
                          if (!draggingId) {
                            e.currentTarget.style.backgroundColor =
                              editingShortcutId === item.id ? palette.accentSoft : palette.surface;
                          }
                        }}
                      >
                        {tileContent}
                      </button>
                    )}
                    {isEditMode && !isDragPlaceholder && (
                      <button
                        type="button"
                        aria-label={`Delete ${item.name}`}
                        onClick={() => handleDelete(item.id)}
                        className={`group absolute top-[2px] right-[2px] z-10 flex cursor-pointer items-center justify-center rounded-full border p-0 transition-colors duration-150 ${
                          gridSpec.compact ? 'h-[13px] w-[13px]' : 'h-[15px] w-[15px]'
                        }`}
                        style={{
                          backgroundColor: palette.deleteBg,
                          color: palette.deleteFg,
                          borderColor: palette.deleteBorder,
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = palette.danger;
                          e.currentTarget.style.borderColor = palette.danger;
                          e.currentTarget.style.color = palette.dangerText;
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = palette.deleteBg;
                          e.currentTarget.style.borderColor = palette.deleteBorder;
                          e.currentTarget.style.color = palette.deleteFg;
                        }}
                      >
                        <svg
                          viewBox="0 0 10 10"
                          width={gridSpec.compact ? 7 : 8}
                          height={gridSpec.compact ? 7 : 8}
                          fill="none"
                          aria-hidden="true"
                        >
                          <path
                            d="M2 2L8 8M8 2L2 8"
                            stroke="currentColor"
                            strokeWidth="1.6"
                            strokeLinecap="round"
                          />
                        </svg>
                        {!draggingId && (
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute top-1/2 right-[calc(100%+5px)] z-30 -translate-y-1/2 whitespace-nowrap rounded-[6px] border px-[6px] py-[2px] text-[10px] font-medium leading-[1.25] opacity-0 shadow-md transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100"
                            style={{
                              backgroundColor: palette.tooltipBg,
                              color: palette.tooltipText,
                              borderColor: palette.tooltipBorder,
                            }}
                          >
                            Delete
                          </span>
                        )}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Transient Import/Export Status */}
        {transferStatus && (
          <p
            role="status"
            className="mt-[8px] shrink-0 rounded-[10px] border px-[10px] py-[6px] text-center text-[11px] font-medium"
            style={{
              backgroundColor: transferStatus.isError ? palette.deleteBg : palette.surface,
              borderColor: transferStatus.isError ? palette.deleteBorder : palette.border,
              color: transferStatus.isError ? palette.danger : palette.textMuted,
            }}
          >
            {transferStatus.message}
          </p>
        )}
        </div>
      </div>

      {dragGhost && (
        <div
          aria-hidden="true"
          className={`pointer-events-none fixed z-50 flex flex-col items-center shadow-xl ${
            dragGhost.compact
              ? 'gap-[3px] rounded-[10px] px-[2px] py-[4px]'
              : 'gap-[4px] rounded-[13px] px-[2px] pt-[5px] pb-[6px]'
          }`}
          style={{
            left: `${dragGhost.left}px`,
            top: `${dragGhost.top}px`,
            width: `${dragGhost.width}px`,
            height: `${dragGhost.height}px`,
            backgroundColor: palette.surfaceHover,
            color: palette.text,
            transform: 'scale(1.04)',
          }}
        >
          <TileIcon
            name={dragGhost.item.name}
            url={dragGhost.item.url}
            isDark={isDark}
            compact={dragGhost.compact}
            wellBg={palette.tileWellEdit}
            wellBorder={palette.tileWellEditBorder}
          />
          <span className="pointer-events-none max-w-full overflow-hidden text-ellipsis whitespace-nowrap text-[11px] font-normal leading-[1.25]">
            {dragGhost.item.name}
          </span>
        </div>
      )}

      {/* Workbench synchronization actions below popup */}
      <div className="mt-4 flex w-full max-w-[344px] flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              onSyncShortcutsFile(shortcuts);
              showTransientStatus('Оновлено shortcuts.json у сховищі.', false);
            }}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 whitespace-nowrap transition-colors hover:bg-slate-50"
          >
            <Upload className="h-3.5 w-3.5 text-slate-500" />
            Записати у shortcuts.json
          </button>
          <button
            type="button"
            onClick={handleResetDefaults}
            className="group relative inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 whitespace-nowrap transition-colors hover:bg-slate-50"
          >
            <RotateCcw className="h-3.5 w-3.5 text-slate-500" />
            Скинути
            <span
              aria-hidden="true"
              className="pointer-events-none absolute right-0 bottom-[calc(100%+6px)] z-30 whitespace-nowrap rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-800 opacity-0 shadow-md transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100"
            >
              Скинути список до початкових {DEFAULT_SHORTCUTS.length} ярликів
            </span>
          </button>
        </div>
        {lastLaunched && (
          <p className="truncate text-center text-xs text-slate-500">
            Відкрито: {lastLaunched}
          </p>
        )}
        <div className="flex items-center justify-center gap-2 text-xs text-slate-400">
          <Download className="h-3.5 w-3.5" />
          <span>Імпорт/Експорт усередині превʼю працює так само, як у Chrome</span>
        </div>
      </div>
    </div>
  );
};
