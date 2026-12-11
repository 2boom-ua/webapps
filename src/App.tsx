import { useEffect, useMemo, useState } from 'react';
import { Archive, CheckCircle2, FolderArchive, RotateCcw } from 'lucide-react';
import { CodeVaultPanel, VaultSelectionId } from './components/CodeVaultPanel';
import { ExtensionPopupPreview } from './components/ExtensionPopupPreview';
import {
  DEFAULT_SHORTCUTS,
  ExtensionFileId,
  ExtensionFileItem,
  ORIGINAL_EXTENSION_FILES,
  ShortcutEntry,
  formatBytes,
} from './data/extensionFiles';
import {
  EXTENSION_ICONS,
  base64ToUint8Array,
  iconToDataUrl,
} from './data/extensionIcons';
import { createZipBlob, triggerDownloadBlob } from './utils/zip';

const STORAGE_FILES_KEY = 'web_apps_launcher_saved_files_v16';
const STORAGE_SHORTCUTS_KEY = 'web_apps_launcher_preview_shortcuts_v3';

type ActiveSection = 'workbench' | 'files' | 'install';

export default function App() {
  const [section, setSection] = useState<ActiveSection>('workbench');
  const [activeItemId, setActiveItemId] = useState<VaultSelectionId>('manifest.json');
  const [zipStatus, setZipStatus] = useState<string | null>(null);

  const [files, setFiles] = useState<ExtensionFileItem[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_FILES_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Record<string, string>;
        return ORIGINAL_EXTENSION_FILES.map((orig) => ({
          ...orig,
          content: typeof parsed[orig.id] === 'string' ? parsed[orig.id] : orig.content,
        }));
      }
    } catch {
      // Fall back to original preserved files
    }
    return ORIGINAL_EXTENSION_FILES;
  });

  const [shortcuts, setShortcuts] = useState<ShortcutEntry[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_SHORTCUTS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch {
      // Fall back to default shortcuts
    }
    return DEFAULT_SHORTCUTS;
  });

  useEffect(() => {
    try {
      const contentMap: Record<string, string> = {};
      for (const file of files) {
        contentMap[file.id] = file.content;
      }
      localStorage.setItem(STORAGE_FILES_KEY, JSON.stringify(contentMap));
    } catch {
      // Ignore storage quota issues
    }
  }, [files]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SHORTCUTS_KEY, JSON.stringify(shortcuts));
    } catch {
      // Ignore storage quota issues
    }
  }, [shortcuts]);

  const totalBytes = useMemo(() => {
    const textBytes = files.reduce((sum, file) => sum + formatBytes(file.content), 0);
    const iconBytes = EXTENSION_ICONS.reduce((sum, icon) => sum + icon.bytes, 0);
    return textBytes + iconBytes;
  }, [files]);

  const totalFileCount = files.length + EXTENSION_ICONS.length;

  const hasAnyModifications = useMemo(
    () =>
      files.some((file) => {
        const orig = ORIGINAL_EXTENSION_FILES.find((o) => o.id === file.id);
        return orig ? orig.content !== file.content : false;
      }),
    [files]
  );

  const handleUpdateFileContent = (id: ExtensionFileId, nextContent: string) => {
    setFiles((prev) =>
      prev.map((file) => (file.id === id ? { ...file, content: nextContent } : file))
    );
  };

  const handleRestoreFile = (id: ExtensionFileId) => {
    const orig = ORIGINAL_EXTENSION_FILES.find((item) => item.id === id);
    if (!orig) return;
    setFiles((prev) =>
      prev.map((file) => (file.id === id ? { ...file, content: orig.content } : file))
    );
  };

  const handleRestoreAll = () => {
    setFiles(ORIGINAL_EXTENSION_FILES);
    setShortcuts(DEFAULT_SHORTCUTS);
  };

  const handleSyncShortcutsFile = (currentShortcuts: ShortcutEntry[]) => {
    const formattedJson = JSON.stringify(
      currentShortcuts.map((item) => ({
        name: item.name,
        url: item.url,
      })),
      null,
      4
    );
    handleUpdateFileContent('shortcuts.json', formattedJson);
    setActiveItemId('shortcuts.json');
  };

  const handleDownloadZip = () => {
    const blob = createZipBlob([
      ...files.map((file) => ({
        name: file.filename,
        content: file.content,
      })),
      ...EXTENSION_ICONS.map((icon) => ({
        name: icon.zipPath,
        content: base64ToUint8Array(icon.base64),
      })),
    ]);
    triggerDownloadBlob(blob, 'web-apps-launcher-mv3.zip');
    setZipStatus('Архів web-apps-launcher-mv3.zip сформовано');
    setTimeout(() => setZipStatus(null), 3500);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Three-Zone Top Bar Contract */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[1360px] items-center justify-between gap-8 px-6 py-4">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setSection('workbench');
            }}
            className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            Web Apps Launcher
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <button
              type="button"
              onClick={() => setSection('workbench')}
              className={`cursor-pointer whitespace-nowrap shrink-0 border-b-2 py-1 transition-colors ${
                section === 'workbench'
                  ? 'border-blue-600 text-slate-900'
                  : 'border-transparent hover:text-slate-900'
              }`}
            >
              Огляд і превʼю
            </button>
            <button
              type="button"
              onClick={() => setSection('files')}
              className={`cursor-pointer whitespace-nowrap shrink-0 border-b-2 py-1 transition-colors ${
                section === 'files'
                  ? 'border-blue-600 text-slate-900'
                  : 'border-transparent hover:text-slate-900'
              }`}
            >
              Архів файлів
            </button>
            <button
              type="button"
              onClick={() => setSection('install')}
              className={`cursor-pointer whitespace-nowrap shrink-0 border-b-2 py-1 transition-colors ${
                section === 'install'
                  ? 'border-blue-600 text-slate-900'
                  : 'border-transparent hover:text-slate-900'
              }`}
            >
              Встановлення в Chrome
            </button>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handleDownloadZip}
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-blue-700"
            >
              <Archive className="h-3.5 w-3.5" />
              Завантажити ZIP
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1360px] px-6 py-8">
        {/* Compact Summary Header */}
        <section className="mb-8 flex flex-wrap items-end justify-between gap-6 border-b border-slate-200 pb-6">
          <div className="max-w-2xl">
            <div className="mb-2 flex flex-wrap items-center gap-2 text-xs text-slate-500 tabular-nums">
              <span>Manifest V3</span>
              <span aria-hidden="true">·</span>
              <span>Версія 1.0.0</span>
              <span aria-hidden="true">·</span>
              <span>{totalFileCount} збережених файлів</span>
              <span aria-hidden="true">·</span>
              <span>{(totalBytes / 1024).toFixed(1)} КБ</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl text-balance">
              Збережений пакет Chrome-розширення
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Усі пʼять вихідних файлів та три PNG-іконки (16, 48, 128 px) збережені у проєкті та
              доступні для перегляду, редагування і завантаження єдиним архівом. Праворуч працює
              інтерактивна копія спливаючого вікна.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {zipStatus && (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                <CheckCircle2 className="h-4 w-4" />
                {zipStatus}
              </span>
            )}
            {hasAnyModifications && (
              <button
                type="button"
                onClick={handleRestoreAll}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 whitespace-nowrap transition-colors hover:bg-slate-50"
              >
                <RotateCcw className="h-3.5 w-3.5 text-slate-500" />
                Відновити всі оригінали
              </button>
            )}
          </div>
        </section>

        {/* Mobile section switch */}
        <div className="mb-6 flex items-center gap-1 rounded-lg bg-slate-200/70 p-1 md:hidden">
          <button
            type="button"
            onClick={() => setSection('workbench')}
            className={`flex-1 rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap ${
              section === 'workbench' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
            }`}
          >
            Превʼю
          </button>
          <button
            type="button"
            onClick={() => setSection('files')}
            className={`flex-1 rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap ${
              section === 'files' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
            }`}
          >
            Файли
          </button>
          <button
            type="button"
            onClick={() => setSection('install')}
            className={`flex-1 rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap ${
              section === 'install' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
            }`}
          >
            Chrome
          </button>
        </div>

        {/* Section Content */}
        {section === 'workbench' && (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
            <div className={shortcuts.length > 36 ? 'lg:col-span-12' : 'lg:col-span-7'}>
              <CodeVaultPanel
                files={files}
                activeItemId={activeItemId}
                onSelectItem={setActiveItemId}
                onUpdateFileContent={handleUpdateFileContent}
                onRestoreFile={handleRestoreFile}
              />
            </div>

            <aside
              className={
                shortcuts.length > 36
                  ? 'lg:col-span-12 rounded-xl border border-slate-200 bg-white p-6'
                  : 'lg:col-span-5 rounded-xl border border-slate-200 bg-white p-6'
              }
            >
              <ExtensionPopupPreview
                shortcuts={shortcuts}
                onChangeShortcuts={setShortcuts}
                onSyncShortcutsFile={handleSyncShortcutsFile}
              />
            </aside>
          </div>
        )}

        {section === 'files' && (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
            <div className="lg:col-span-4 overflow-hidden rounded-xl border border-slate-200 bg-white">
              <div className="border-b border-slate-200 px-4 py-3">
                <h2 className="text-sm font-semibold text-slate-900">Склад пакету</h2>
                <p className="text-xs text-slate-500">Коренева папка та /icons</p>
              </div>
              <div className="divide-y divide-slate-100">
                {files.map((file) => {
                  const selected = file.id === activeItemId;
                  const size = formatBytes(file.content);
                  const lineCount = file.content.split('\n').length;
                  return (
                    <button
                      key={file.id}
                      type="button"
                      onClick={() => setActiveItemId(file.id)}
                      className={`flex w-full cursor-pointer items-start justify-between gap-3 px-4 py-3 text-left transition-colors ${
                        selected ? 'bg-blue-50/70' : 'hover:bg-slate-50'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="font-mono text-xs font-semibold text-slate-900">
                          {file.filename}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500">{file.role}</p>
                      </div>
                      <div className="shrink-0 text-right font-mono text-[11px] text-slate-500 tabular-nums">
                        <div>{size.toLocaleString('uk-UA')} Б</div>
                        <div>{lineCount} ряд.</div>
                      </div>
                    </button>
                  );
                })}

                {EXTENSION_ICONS.map((icon) => {
                  const selected = icon.id === activeItemId;
                  return (
                    <button
                      key={icon.id}
                      type="button"
                      onClick={() => setActiveItemId(icon.id)}
                      className={`flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3 text-left transition-colors ${
                        selected ? 'bg-blue-50/70' : 'hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <img
                          src={iconToDataUrl(icon)}
                          alt={icon.zipPath}
                          width={24}
                          height={24}
                          referrerPolicy="no-referrer"
                          className="h-6 w-6 shrink-0 rounded-sm object-contain"
                        />
                        <div className="min-w-0">
                          <p className="font-mono text-xs font-semibold text-slate-900">
                            /{icon.zipPath}
                          </p>
                          <p className="mt-0.5 truncate text-xs text-slate-500">{icon.role}</p>
                        </div>
                      </div>
                      <div className="shrink-0 text-right font-mono text-[11px] text-slate-500 tabular-nums">
                        <div>{icon.bytes.toLocaleString('uk-UA')} Б</div>
                        <div>
                          {icon.sizePx}×{icon.sizePx}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-8">
              <CodeVaultPanel
                files={files}
                activeItemId={activeItemId}
                onSelectItem={setActiveItemId}
                onUpdateFileContent={handleUpdateFileContent}
                onRestoreFile={handleRestoreFile}
              />
            </div>
          </div>
        )}

        {section === 'install' && (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
            <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
              <div className="mb-6 flex items-center gap-3">
                <FolderArchive className="h-5 w-5 text-blue-600" />
                <h2 className="text-lg font-semibold text-slate-900">
                  Як встановити збережене розширення у Chrome
                </h2>
              </div>

              <ol className="space-y-6 text-sm text-slate-700">
                <li className="flex gap-4">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-slate-200 bg-slate-50 font-mono text-xs font-semibold text-slate-700 tabular-nums">
                    01
                  </span>
                  <div>
                    <p className="font-semibold text-slate-900">Завантажте та розпакуйте архів</p>
                    <p className="mt-1 text-slate-600">
                      Натисніть кнопку «Завантажити ZIP» у верхньому меню та розпакуйте{' '}
                      <span className="font-mono text-xs text-slate-800">
                        web-apps-launcher-mv3.zip
                      </span>{' '}
                      в окрему папку на диску.
                    </p>
                  </div>
                </li>

                <li className="flex gap-4">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-slate-200 bg-slate-50 font-mono text-xs font-semibold text-slate-700 tabular-nums">
                    02
                  </span>
                  <div>
                    <p className="font-semibold text-slate-900">Увімкніть режим розробника</p>
                    <p className="mt-1 text-slate-600">
                      Відкрийте у браузері сторінку{' '}
                      <span className="font-mono text-xs text-slate-800">chrome://extensions</span> та
                      активуйте перемикач «Режим розробника» (Developer mode) у правому верхньому куті.
                    </p>
                  </div>
                </li>

                <li className="flex gap-4">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-slate-200 bg-slate-50 font-mono text-xs font-semibold text-slate-700 tabular-nums">
                    03
                  </span>
                  <div>
                    <p className="font-semibold text-slate-900">Завантажте розпаковане розширення</p>
                    <p className="mt-1 text-slate-600">
                      Натисніть «Завантажити розпаковане» (Load unpacked) і виберіть папку з файлами{' '}
                      <span className="font-mono text-xs text-slate-800">manifest.json</span>,{' '}
                      <span className="font-mono text-xs text-slate-800">popup.html</span>,{' '}
                      <span className="font-mono text-xs text-slate-800">popup.css</span> та{' '}
                      <span className="font-mono text-xs text-slate-800">popup.js</span>.
                    </p>
                  </div>
                </li>

                <li className="flex gap-4">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-slate-200 bg-slate-50 font-mono text-xs font-semibold text-slate-700 tabular-nums">
                    04
                  </span>
                  <div>
                    <p className="font-semibold text-slate-900">Імпорт резервного списку ярликів</p>
                    <p className="mt-1 text-slate-600">
                      За потреби скористайтеся кнопкою «Import» у нижній частині вікна розширення та
                      виберіть збережений файл{' '}
                      <span className="font-mono text-xs text-slate-800">shortcuts.json</span>.
                    </p>
                  </div>
                </li>
              </ol>

              <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-slate-200 pt-6">
                <button
                  type="button"
                  onClick={handleDownloadZip}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white whitespace-nowrap transition-colors hover:bg-blue-700"
                >
                  <Archive className="h-3.5 w-3.5" />
                  Завантажити ZIP-пакет
                </button>
                <button
                  type="button"
                  onClick={() => setSection('workbench')}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 whitespace-nowrap transition-colors hover:bg-slate-50"
                >
                  Повернутися до перегляду
                </button>
              </div>
            </div>

            <aside className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-6">
              <ExtensionPopupPreview
                shortcuts={shortcuts}
                onChangeShortcuts={setShortcuts}
                onSyncShortcutsFile={handleSyncShortcutsFile}
              />
            </aside>
          </div>
        )}
      </main>
    </div>
  );
}
