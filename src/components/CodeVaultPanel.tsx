import React, { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  FileCode2,
  FileJson,
  FileText,
  Image as ImageIcon,
  Pencil,
  RotateCcw,
} from 'lucide-react';
import {
  ExtensionFileId,
  ExtensionFileItem,
  ORIGINAL_EXTENSION_FILES,
  formatBytes,
} from '../data/extensionFiles';
import {
  EXTENSION_ICONS,
  ExtensionIconAsset,
  base64ToUint8Array,
  iconToDataUrl,
} from '../data/extensionIcons';
import { triggerDownloadBlob } from '../utils/zip';

export type VaultSelectionId = ExtensionFileId | ExtensionIconAsset['id'];

interface CodeVaultPanelProps {
  files: ExtensionFileItem[];
  activeItemId: VaultSelectionId;
  onSelectItem: (id: VaultSelectionId) => void;
  onUpdateFileContent: (id: ExtensionFileId, content: string) => void;
  onRestoreFile: (id: ExtensionFileId) => void;
}

function getFileIcon(language: ExtensionFileItem['language']) {
  if (language === 'json') {
    return <FileJson className="h-4 w-4 shrink-0 text-amber-600" />;
  }
  if (language === 'html' || language === 'css') {
    return <FileText className="h-4 w-4 shrink-0 text-blue-600" />;
  }
  return <FileCode2 className="h-4 w-4 shrink-0 text-emerald-600" />;
}

export const CodeVaultPanel: React.FC<CodeVaultPanelProps> = ({
  files,
  activeItemId,
  onSelectItem,
  onUpdateFileContent,
  onRestoreFile,
}) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isEditingCode, setIsEditingCode] = useState(false);

  const activeIcon = useMemo(
    () => EXTENSION_ICONS.find((icon) => icon.id === activeItemId) ?? null,
    [activeItemId]
  );

  const activeFile = useMemo(
    () => files.find((item) => item.id === activeItemId) ?? files[0],
    [files, activeItemId]
  );

  const originalFile = useMemo(
    () => ORIGINAL_EXTENSION_FILES.find((item) => item.id === activeFile.id),
    [activeFile.id]
  );

  const isModified = !activeIcon && originalFile ? originalFile.content !== activeFile.content : false;
  const lines = useMemo(() => activeFile.content.split('\n'), [activeFile.content]);
  const bytes = useMemo(() => formatBytes(activeFile.content), [activeFile.content]);

  const handleCopy = async () => {
    if (activeIcon) return;
    try {
      await navigator.clipboard.writeText(activeFile.content);
      setCopiedId(activeFile.id);
      setTimeout(() => {
        setCopiedId((prev) => (prev === activeFile.id ? null : prev));
      }, 1800);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  const handleDownloadSingle = () => {
    if (activeIcon) {
      const pngBytes = base64ToUint8Array(activeIcon.base64);
      const blob = new Blob([pngBytes.buffer as ArrayBuffer], { type: 'image/png' });
      triggerDownloadBlob(blob, activeIcon.filename);
      return;
    }

    const mimeMap: Record<ExtensionFileItem['language'], string> = {
      json: 'application/json',
      html: 'text/html',
      css: 'text/css',
      javascript: 'text/javascript',
    };
    const blob = new Blob([activeFile.content], {
      type: mimeMap[activeFile.language],
    });
    triggerDownloadBlob(blob, activeFile.filename);
  };

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      {/* File & Icon Tabs Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50/70 px-4 py-2.5">
        <div className="flex flex-wrap items-center gap-1" role="tablist" aria-label="Файли розширення">
          {files.map((file) => {
            const selected = file.id === activeItemId;
            const orig = ORIGINAL_EXTENSION_FILES.find((o) => o.id === file.id);
            const dirty = orig ? orig.content !== file.content : false;

            return (
              <button
                key={file.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => {
                  onSelectItem(file.id);
                  setIsEditingCode(false);
                }}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  selected
                    ? 'bg-white text-slate-900 shadow-xs ring-1 ring-slate-200'
                    : 'text-slate-600 hover:bg-white/60 hover:text-slate-900'
                }`}
              >
                {getFileIcon(file.language)}
                <span className="font-mono">{file.filename}</span>
                {dirty && <span className="text-[10px] text-amber-600">*</span>}
              </button>
            );
          })}

          {EXTENSION_ICONS.map((icon) => {
            const selected = icon.id === activeItemId;
            return (
              <button
                key={icon.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => {
                  onSelectItem(icon.id);
                  setIsEditingCode(false);
                }}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  selected
                    ? 'bg-white text-slate-900 shadow-xs ring-1 ring-slate-200'
                    : 'text-slate-600 hover:bg-white/60 hover:text-slate-900'
                }`}
              >
                <ImageIcon className="h-4 w-4 shrink-0 text-indigo-600" />
                <span className="font-mono">{icon.zipPath}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* File Meta & Actions Row */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-3">
        <div className="min-w-0">
          {activeIcon ? (
            <>
              <div className="flex items-center gap-2 text-xs text-slate-500 tabular-nums">
                <span className="font-mono font-medium text-slate-900">{activeIcon.zipPath}</span>
                <span aria-hidden="true">·</span>
                <span>
                  {activeIcon.sizePx}×{activeIcon.sizePx} px
                </span>
                <span aria-hidden="true">·</span>
                <span>{activeIcon.bytes.toLocaleString('uk-UA')} Б</span>
                <span aria-hidden="true">·</span>
                <span>PNG RGBA</span>
              </div>
              <p className="mt-0.5 truncate text-xs text-slate-500">{activeIcon.role}</p>
            </>
          ) : (
            <>
              <div className="flex items-center gap-2 text-xs text-slate-500 tabular-nums">
                <span className="font-mono font-medium text-slate-900">{activeFile.filename}</span>
                <span aria-hidden="true">·</span>
                <span>{lines.length} рядків</span>
                <span aria-hidden="true">·</span>
                <span>{bytes.toLocaleString('uk-UA')} Б</span>
                {isModified && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-medium text-amber-700">Змінено локально</span>
                  </>
                )}
              </div>
              <p className="mt-0.5 truncate text-xs text-slate-500">{activeFile.role}</p>
            </>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {!activeIcon && isModified && (
            <button
              type="button"
              onClick={() => onRestoreFile(activeFile.id)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 whitespace-nowrap transition-colors hover:bg-slate-50"
            >
              <RotateCcw className="h-3.5 w-3.5 text-slate-500" />
              Оригінал
            </button>
          )}
          {!activeIcon && (
            <>
              <button
                type="button"
                onClick={() => setIsEditingCode((prev) => !prev)}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  isEditingCode
                    ? 'border-blue-600 bg-blue-50 text-blue-700'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Pencil className="h-3.5 w-3.5" />
                {isEditingCode ? 'Перегляд' : 'Редагувати'}
              </button>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 whitespace-nowrap transition-colors hover:bg-slate-50"
              >
                {copiedId === activeFile.id ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                    Скопійовано
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5 text-slate-500" />
                    Копіювати
                  </>
                )}
              </button>
            </>
          )}
          <button
            type="button"
            onClick={handleDownloadSingle}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 whitespace-nowrap transition-colors hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5 text-slate-500" />
            Зберегти файл
          </button>
        </div>
      </div>

      {/* Icon Preview or Code Editor/Viewer */}
      {activeIcon ? (
        <div className="bg-slate-50 p-6 sm:p-8">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
            {EXTENSION_ICONS.map((icon) => {
              const isCurrent = icon.id === activeIcon.id;
              return (
                <button
                  key={icon.id}
                  type="button"
                  onClick={() => onSelectItem(icon.id)}
                  className={`flex cursor-pointer flex-col items-center justify-between rounded-xl border p-5 text-center transition-colors ${
                    isCurrent
                      ? 'border-blue-500 bg-white ring-1 ring-blue-500/20'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="flex h-36 w-full items-center justify-center rounded-lg border border-slate-100 bg-[linear-gradient(45deg,#f1f5f9_25%,transparent_25%,transparent_75%,#f1f5f9_75%,#f1f5f9),linear-gradient(45deg,#f1f5f9_25%,transparent_25%,transparent_75%,#f1f5f9_75%,#f1f5f9)] bg-[length:16px_16px] bg-[position:0_0,8px_8px]">
                    <img
                      src={iconToDataUrl(icon)}
                      alt={icon.zipPath}
                      width={icon.sizePx}
                      height={icon.sizePx}
                      referrerPolicy="no-referrer"
                      style={{ width: icon.sizePx, height: icon.sizePx }}
                    />
                  </div>
                  <div className="mt-4">
                    <p className="font-mono text-xs font-semibold text-slate-900">
                      {icon.zipPath}
                    </p>
                    <p className="mt-1 text-xs text-slate-500 tabular-nums">
                      {icon.sizePx}×{icon.sizePx} px · {icon.bytes.toLocaleString('uk-UA')} Б
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      ) : isEditingCode ? (
        <div className="bg-slate-950 p-4">
          <textarea
            value={activeFile.content}
            onChange={(e) => onUpdateFileContent(activeFile.id, e.target.value)}
            spellCheck={false}
            aria-label={`Редагування ${activeFile.filename}`}
            className="h-[520px] w-full resize-y rounded-lg border border-slate-800 bg-slate-900 p-4 font-mono text-[12.5px] leading-relaxed text-slate-100 outline-none focus:border-blue-500"
          />
        </div>
      ) : (
        <div className="max-h-[540px] overflow-auto bg-slate-950 py-4 font-mono text-[12.5px] leading-[1.6] text-slate-200">
          <table className="w-full border-collapse">
            <tbody>
              {lines.map((line, index) => (
                <tr key={index} className="hover:bg-slate-900/70">
                  <td className="w-12 select-none pr-4 pl-4 text-right align-top text-slate-600 tabular-nums">
                    {index + 1}
                  </td>
                  <td className="pr-4 whitespace-pre text-slate-100">{line || ' '}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
