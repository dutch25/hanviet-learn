import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Check,
  Copy,
  FileText,
  FileUp,
  Film,
  FolderOpen,
  HardDrive,
  Headphones,
  Terminal,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { HSK1_PDF_ASSETS, HSK1_VIDEO_ASSETS } from '../data/hsk1MaterialsManifest';
import type { ImportedMediaRecord } from '../types/materials';
import {
  deleteImportedMedia,
  importMediaFiles,
  listImportedMedia,
} from '../utils/mediaStore';

export interface MaterialImporterModalProps {
  open: boolean;
  onClose: () => void;
  onImported: () => void;
  defaultLessonNumber?: number;
}

interface CliCommandSpec {
  id: string;
  title: string;
  description: string;
  command: string;
}

const CLI_COMMANDS: CliCommandSpec[] = [
  {
    id: 'drive-sync',
    title: '1. Đồng bộ 34 file nghe Sổ tay bài tập (Google Drive công khai)',
    description: 'Tải toàn bộ MP3 VBT về public/media/hsk1/workbook/ để phát ngoại tuyến không lỗi CORS/CORP.',
    command: 'npm run sync:materials',
  },
  {
    id: 'ctibooks-cookie',
    title: '2. Đồng bộ PDF & Video CTIBooks bằng Cookie phiên đăng nhập',
    description: 'Đăng nhập giaotrinhnewhsk.vn trên trình duyệt, sao chép Cookie rồi chạy lệnh Node CLI an toàn:',
    command: 'node scripts/crawl-hsk1-materials.mjs --cookie "better-auth.session_token=YOUR_SESSION_TOKEN"',
  },
  {
    id: 'ctibooks-email',
    title: '3. Hoặc đồng bộ CTIBooks bằng Email & Mật khẩu qua Node CLI',
    description: 'Chạy trực tiếp trên máy cá nhân (thông tin đăng nhập không gửi từ trình duyệt):',
    command: 'node scripts/crawl-hsk1-materials.mjs --email "you@example.com" --password "YOUR_PASSWORD"',
  },
];

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

const CATEGORY_LABELS: Record<ImportedMediaRecord['category'], string> = {
  audio: 'Audio',
  video: 'Video',
  pdf: 'PDF',
  pptx: 'PPTX',
  flashcards: 'Flashcards',
};

const MaterialImporterDialogContent: React.FC<Omit<MaterialImporterModalProps, 'open'>> = ({
  onClose,
  onImported,
  defaultLessonNumber,
}) => {
  const [activeTab, setActiveTab] = useState<'local' | 'cli'>('local');
  const [isDragging, setIsDragging] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [records, setRecords] = useState<ImportedMediaRecord[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const folderInputRef = useRef<HTMLInputElement | null>(null);

  const refreshRecords = useCallback(async () => {
    const items = await listImportedMedia();
    setRecords(items);
  }, []);

  useEffect(() => {
    let cancelled = false;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    void listImportedMedia().then((items) => {
      if (!cancelled) {
        setRecords(items);
      }
    });

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      cancelled = true;
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose]);

  const handleImportFiles = async (files: FileList | File[] | null, explicitKey?: string) => {
    if (!files || files.length === 0) return;
    setIsImporting(true);
    setStatusMessage(null);
    try {
      const imported = await importMediaFiles(files, {
        defaultLessonNumber,
        explicitKey,
      });
      await refreshRecords();
      if (imported.length > 0) {
        setStatusMessage(`Đã nhập thành công ${imported.length} tệp vào bộ nhớ trình duyệt (IndexedDB).`);
        onImported();
      } else {
        setStatusMessage('Không có tệp hợp lệ nào được nhập.');
      }
    } catch {
      setStatusMessage('Có lỗi khi đọc hoặc lưu tệp. Vui lòng thử lại.');
    } finally {
      setIsImporting(false);
    }
  };

  const handleDeleteRecord = async (key: string) => {
    await deleteImportedMedia(key);
    await refreshRecords();
    setStatusMessage('Đã xóa tệp đã nhập.');
    onImported();
  };

  const handleCopyCommand = async (id: string, command: string) => {
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(command);
        setCopiedId(id);
        window.setTimeout(() => {
          setCopiedId((curr) => (curr === id ? null : curr));
        }, 2000);
      }
    } catch {
      // Clipboard access denied; user can still select text manually
    }
  };

  const lessonVideo = defaultLessonNumber
    ? HSK1_VIDEO_ASSETS.find((v) => v.lessonNumber === defaultLessonNumber)
    : undefined;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/55 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="importer-modal-title"
        data-testid="material-importer-modal"
        className="w-full max-w-3xl max-h-[90vh] flex flex-col rounded-2xl border border-[#EAE3D5] dark:border-[#342F29] bg-[#FBF9F5] dark:bg-[#141210] shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-4 border-b border-[#EAE3D5] dark:border-[#342F29] bg-white dark:bg-[#1C1A17]">
          <div className="flex items-center gap-3 min-w-0">
            <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#C9372C]/10 dark:bg-[#F87171]/15 text-[#C9372C] dark:text-[#FCA5A5] shrink-0">
              <HardDrive className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <h2
                id="importer-modal-title"
                className="text-base sm:text-lg font-bold text-[#1C1B18] dark:text-[#F3EFE8] truncate"
              >
                Nhập & Đồng bộ Tài liệu New HSK 1
              </h2>
              <p className="text-xs text-[#5C574F] dark:text-[#A8A095] truncate">
                {defaultLessonNumber
                  ? `Đang mở cho Bài ${defaultLessonNumber} · Lưu cục bộ trong IndexedDB hoặc đồng bộ CLI`
                  : 'Lưu cục bộ trong IndexedDB hoặc đồng bộ qua Node CLI'}
              </p>
            </div>
          </div>

          <button
            type="button"
            data-testid="close-importer-btn"
            onClick={onClose}
            aria-label="Đóng hộp thoại nhập tài liệu"
            className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-xl text-[#5C574F] dark:text-[#A8A095] hover:bg-[#F4EFE6] dark:hover:bg-[#25221E] hover:text-[#1C1B18] dark:hover:text-[#F3EFE8] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Tabs */}
        <div className="flex items-center gap-2 px-4 sm:px-6 py-3 border-b border-[#EAE3D5] dark:border-[#342F29] bg-[#FCFBF8] dark:bg-[#1C1A17]/60">
          <button
            type="button"
            data-testid="importer-tab-local"
            onClick={() => setActiveTab('local')}
            className={`inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
              activeTab === 'local'
                ? 'bg-[#C9372C] dark:bg-[#DC4B40] text-white border-[#C9372C] dark:border-[#DC4B40]'
                : 'bg-white dark:bg-[#1C1A17] text-[#1C1B18] dark:text-[#F3EFE8] border-[#EAE3D5] dark:border-[#342F29]'
            }`}
          >
            <Upload className="w-4 h-4" />
            <span>Nhập tệp cục bộ (Trình duyệt)</span>
          </button>

          <button
            type="button"
            data-testid="importer-tab-cli"
            onClick={() => setActiveTab('cli')}
            className={`inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
              activeTab === 'cli'
                ? 'bg-[#C9372C] dark:bg-[#DC4B40] text-white border-[#C9372C] dark:border-[#DC4B40]'
                : 'bg-white dark:bg-[#1C1A17] text-[#1C1B18] dark:text-[#F3EFE8] border-[#EAE3D5] dark:border-[#342F29]'
            }`}
          >
            <Terminal className="w-4 h-4" />
            <span>Lệnh CLI (CTIBooks & Drive)</span>
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
          {statusMessage && (
            <div
              role="status"
              data-testid="importer-status-msg"
              className="rounded-xl border border-[#1D7A67]/30 bg-[#1D7A67]/10 dark:bg-[#34D399]/15 px-4 py-3 text-xs font-semibold text-[#1D7A67] dark:text-[#6EE7B7]"
            >
              {statusMessage}
            </div>
          )}

          {activeTab === 'local' ? (
            <>
              {/* Drag & Drop + Multi-file / Folder / ZIP Picker */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  void handleImportFiles(e.dataTransfer.files);
                }}
                className={`rounded-2xl border-2 border-dashed p-5 text-center transition-colors ${
                  isDragging
                    ? 'border-[#C9372C] bg-[#FDF2F0] dark:bg-[#2A1C1A]'
                    : 'border-[#EAE3D5] dark:border-[#342F29] bg-white dark:bg-[#1C1A17]'
                }`}
              >
                <FileUp className="w-8 h-8 mx-auto mb-2 text-[#C9372C] dark:text-[#FCA5A5]" />
                <p className="text-sm font-bold text-[#1C1B18] dark:text-[#F3EFE8]">
                  Kéo & thả tệp PDF, MP3, MP4, PPTX hoặc gói ZIP vào đây
                </p>
                <p className="mt-1 text-xs text-[#5C574F] dark:text-[#A8A095]">
                  Hệ thống tự nhận diện mã bài (1-1..15-6), file SBT Drive, PDF đáp án/nghe và giải nén tệp .zip.
                </p>

                <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
                  <input
                    ref={fileInputRef}
                    data-testid="importer-file-input"
                    type="file"
                    multiple
                    accept=".pdf,.mp3,.m4a,.wav,.mp4,.webm,.mov,.pptx,.zip,.json,.csv,.html"
                    className="hidden"
                    onChange={(e) => {
                      void handleImportFiles(e.target.files);
                      e.target.value = '';
                    }}
                  />
                  <button
                    type="button"
                    disabled={isImporting}
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl text-xs font-semibold bg-[#C9372C] dark:bg-[#DC4B40] text-white hover:bg-[#A62920] cursor-pointer disabled:opacity-50"
                  >
                    <Upload className="w-4 h-4" />
                    <span>{isImporting ? 'Đang nhập...' : 'Chọn nhiều tệp / ZIP'}</span>
                  </button>

                  <input
                    ref={folderInputRef}
                    data-testid="importer-folder-input"
                    type="file"
                    multiple
                    {...({ webkitdirectory: '' } as React.InputHTMLAttributes<HTMLInputElement>)}
                    className="hidden"
                    onChange={(e) => {
                      void handleImportFiles(e.target.files);
                      e.target.value = '';
                    }}
                  />
                  <button
                    type="button"
                    disabled={isImporting}
                    onClick={() => folderInputRef.current?.click()}
                    className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl text-xs font-semibold bg-[#F4EFE6] dark:bg-[#25221E] text-[#1C1B18] dark:text-[#F3EFE8] border border-[#EAE3D5] dark:border-[#342F29] hover:border-[#C9372C]/50 cursor-pointer disabled:opacity-50"
                  >
                    <FolderOpen className="w-4 h-4" />
                    <span>Chọn cả thư mục</span>
                  </button>
                </div>
              </div>

              {/* Targeted Quick-Upload Slots */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#5C574F] dark:text-[#A8A095]">
                  Nạp nhanh từng tài liệu chính thức
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {HSK1_PDF_ASSETS.map((pdf) => {
                    const existing = records.find((r) => r.key === `pdf:${pdf.scope}`);
                    return (
                      <label
                        key={pdf.id}
                        className="flex flex-col justify-between gap-2 rounded-xl border border-[#EAE3D5] dark:border-[#342F29] bg-white dark:bg-[#1C1A17] p-3.5 cursor-pointer hover:border-[#C9372C]/50 transition-colors"
                      >
                        <div className="flex items-start gap-2.5">
                          <FileText className="w-4 h-4 shrink-0 mt-0.5 text-[#C4871D] dark:text-[#FBBF24]" />
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-[#1C1B18] dark:text-[#F3EFE8]">
                              {pdf.title}
                            </p>
                            <p className="text-[11px] font-mono text-[#5C574F] dark:text-[#A8A095] truncate">
                              ID: {pdf.ctibooksAssetId.slice(0, 8)}...
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-semibold text-[#1D7A67] dark:text-[#6EE7B7]">
                            {existing ? `Đã nạp: ${existing.name}` : 'Chưa có tệp'}
                          </span>
                          <span className="inline-flex items-center justify-center min-h-[44px] px-3 py-1.5 rounded-lg bg-[#FDF2F0] dark:bg-[#2A1C1A] text-[#C9372C] dark:text-[#FCA5A5] text-xs font-semibold">
                            Chọn PDF
                          </span>
                        </div>

                        <input
                          type="file"
                          accept=".pdf,application/pdf"
                          className="hidden"
                          onChange={(e) => {
                            void handleImportFiles(e.target.files, `pdf:${pdf.scope}`);
                            e.target.value = '';
                          }}
                        />
                      </label>
                    );
                  })}

                  {lessonVideo && (
                    <label className="flex flex-col justify-between gap-2 rounded-xl border border-[#EAE3D5] dark:border-[#342F29] bg-white dark:bg-[#1C1A17] p-3.5 cursor-pointer hover:border-[#2B5EB8]/50 transition-colors">
                      <div className="flex items-start gap-2.5">
                        <Film className="w-4 h-4 shrink-0 mt-0.5 text-[#2B5EB8] dark:text-[#60A5FA]" />
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-[#1C1B18] dark:text-[#F3EFE8]">
                            {lessonVideo.title}
                          </p>
                          <p className="text-[11px] font-mono text-[#5C574F] dark:text-[#A8A095] truncate">
                            Video Bài {defaultLessonNumber} ({lessonVideo.ctibooksVideoId.slice(0, 8)}...)
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold text-[#1D7A67] dark:text-[#6EE7B7]">
                          {records.some((r) => r.key === `video:${lessonVideo.ctibooksVideoId}`)
                            ? 'Đã nạp video'
                            : 'Chưa có MP4'}
                        </span>
                        <span className="inline-flex items-center justify-center min-h-[44px] px-3 py-1.5 rounded-lg bg-[#2B5EB8]/10 dark:bg-[#60A5FA]/15 text-[#2B5EB8] dark:text-[#93C5FD] text-xs font-semibold">
                          Chọn MP4
                        </span>
                      </div>

                      <input
                        type="file"
                        accept=".mp4,.webm,.mov,video/*"
                        className="hidden"
                        onChange={(e) => {
                          void handleImportFiles(
                            e.target.files,
                            `video:${lessonVideo.ctibooksVideoId}`,
                          );
                          e.target.value = '';
                        }}
                      />
                    </label>
                  )}

                  {defaultLessonNumber && (
                    <label className="flex flex-col justify-between gap-2 rounded-xl border border-[#EAE3D5] dark:border-[#342F29] bg-white dark:bg-[#1C1A17] p-3.5 cursor-pointer hover:border-[#1D7A67]/50 transition-colors">
                      <div className="flex items-start gap-2.5">
                        <Headphones className="w-4 h-4 shrink-0 mt-0.5 text-[#1D7A67] dark:text-[#34D399]" />
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-[#1C1B18] dark:text-[#F3EFE8]">
                            Audio Bài {defaultLessonNumber} (SGK / VBT)
                          </p>
                          <p className="text-[11px] text-[#5C574F] dark:text-[#A8A095]">
                            Chọn nhiều MP3 (ví dụ: {defaultLessonNumber}-1.mp3, 听读练.mp3...)
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-end">
                        <span className="inline-flex items-center justify-center min-h-[44px] px-3 py-1.5 rounded-lg bg-[#1D7A67]/12 dark:bg-[#34D399]/15 text-[#1D7A67] dark:text-[#6EE7B7] text-xs font-semibold">
                          Chọn Audio
                        </span>
                      </div>

                      <input
                        type="file"
                        multiple
                        accept=".mp3,.m4a,.wav,audio/*"
                        className="hidden"
                        onChange={(e) => {
                          void handleImportFiles(e.target.files);
                          e.target.value = '';
                        }}
                      />
                    </label>
                  )}
                </div>
              </div>

              {/* Already-Imported Records */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#5C574F] dark:text-[#A8A095]">
                    Tệp đã lưu trong trình duyệt ({records.length})
                  </h3>
                </div>

                {records.length === 0 ? (
                  <p className="rounded-xl border border-[#EAE3D5] dark:border-[#342F29] bg-white dark:bg-[#1C1A17] p-4 text-xs text-[#5C574F] dark:text-[#A8A095]">
                    Chưa có tệp nào được nhập vào IndexedDB. Các tệp nhập tại đây sẽ phát tức thì ngoại tuyến.
                  </p>
                ) : (
                  <div className="space-y-2" data-testid="imported-records-list">
                    {records.map((rec) => (
                      <div
                        key={rec.key}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#EAE3D5] dark:border-[#342F29] bg-white dark:bg-[#1C1A17] px-3.5 py-2.5"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="px-2 py-0.5 rounded-md bg-[#F4EFE6] dark:bg-[#25221E] text-[11px] font-bold text-[#1C1B18] dark:text-[#F3EFE8]">
                              {CATEGORY_LABELS[rec.category]}
                            </span>
                            {rec.lessonNumber && (
                              <span className="px-2 py-0.5 rounded-md bg-[#1D7A67]/10 text-[11px] font-semibold text-[#1D7A67] dark:text-[#6EE7B7]">
                                Bài {rec.lessonNumber}
                              </span>
                            )}
                            <span className="text-xs font-semibold text-[#1C1B18] dark:text-[#F3EFE8] truncate">
                              {rec.name}
                            </span>
                          </div>
                          <p className="mt-0.5 text-[11px] text-[#5C574F] dark:text-[#A8A095] font-mono truncate">
                            {rec.key} · {formatFileSize(rec.sizeBytes)}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => void handleDeleteRecord(rec.key)}
                          aria-label={`Xóa ${rec.name}`}
                          className="inline-flex items-center justify-center gap-1 min-w-[44px] min-h-[44px] px-3 py-2 rounded-xl text-xs font-semibold text-[#C9372C] dark:text-[#FCA5A5] hover:bg-[#FDF2F0] dark:hover:bg-[#2A1C1A] cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                          <span className="hidden sm:inline">Xóa</span>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="space-y-4">
              <div className="rounded-xl border border-[#2B5EB8]/25 bg-[#2B5EB8]/8 dark:bg-[#60A5FA]/10 p-4 text-xs text-[#1C1B18] dark:text-[#F3EFE8] leading-relaxed">
                Để bảo vệ phiên đăng nhập và tránh lỗi CORS từ <code className="font-mono">giaotrinhnewhsk.vn</code>, trình duyệt không gửi yêu cầu đăng nhập chéo miền. Hãy chạy công cụ đồng bộ Node CLI dưới đây để tải toàn bộ MP3, PDF và Video về thư mục <code className="font-mono">public/media/hsk1/</code>.
              </div>

              {CLI_COMMANDS.map((item) => {
                const isCopied = copiedId === item.id;
                return (
                  <div
                    key={item.id}
                    className="rounded-xl border border-[#EAE3D5] dark:border-[#342F29] bg-white dark:bg-[#1C1A17] p-4 space-y-2.5"
                  >
                    <p className="text-sm font-bold text-[#1C1B18] dark:text-[#F3EFE8]">
                      {item.title}
                    </p>
                    <p className="text-xs text-[#5C574F] dark:text-[#A8A095]">
                      {item.description}
                    </p>
                    <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                      <pre className="flex-1 overflow-x-auto rounded-xl bg-[#141210] text-[#F3EFE8] px-3.5 py-2.5 text-xs font-mono">
                        <code>{item.command}</code>
                      </pre>
                      <button
                        type="button"
                        data-testid={`copy-cli-${item.id}`}
                        onClick={() => void handleCopyCommand(item.id, item.command)}
                        className="inline-flex items-center justify-center gap-1.5 shrink-0 min-h-[44px] px-4 py-2 rounded-xl text-xs font-semibold bg-[#F4EFE6] dark:bg-[#25221E] text-[#1C1B18] dark:text-[#F3EFE8] border border-[#EAE3D5] dark:border-[#342F29] hover:border-[#C9372C]/50 cursor-pointer"
                      >
                        {isCopied ? (
                          <>
                            <Check className="w-4 h-4 text-[#1D7A67]" />
                            <span>Đã chép</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-4 h-4" />
                            <span>Sao chép</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 px-4 sm:px-6 py-3.5 border-t border-[#EAE3D5] dark:border-[#342F29] bg-white dark:bg-[#1C1A17]">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center justify-center min-h-[44px] px-5 py-2 rounded-xl text-xs font-bold bg-[#1C1B18] dark:bg-[#F3EFE8] text-[#FBF9F5] dark:text-[#141210] hover:opacity-90 cursor-pointer"
          >
            Xong
          </button>
        </div>
      </div>
    </div>
  );
};

export const MaterialImporterModal: React.FC<MaterialImporterModalProps> = ({
  open,
  onClose,
  onImported,
  defaultLessonNumber,
}) => {
  if (!open) return null;

  return (
    <MaterialImporterDialogContent
      onClose={onClose}
      onImported={onImported}
      defaultLessonNumber={defaultLessonNumber}
    />
  );
};
