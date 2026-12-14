export type MaterialAvailability =
  | 'local'
  | 'imported'
  | 'remote-embed'
  | 'tts-fallback'
  | 'auth-required';

export interface AudioTrackAsset {
  id: string;
  lessonNumber: number; // 1..15
  source: 'textbook-sgk' | 'workbook-vbt' | 'pptx-embedded';
  label: string; // e.g., "1-1", "语音", "听读练", "模拟测练"
  title: string; // Human-friendly Vietnamese/Chinese title
  durationSec?: number;
  localPath: string; // e.g., "/media/hsk1/workbook/lesson-1/tingdulian.mp3"
  pptxAudioPath?: string; // e.g., "/media/hsk1/pptx-audio/lesson-1/media1.mp3"
  driveFileId?: string;
  drivePreviewUrl?: string;
  driveDownloadUrl?: string;
  ctibooksTrackId?: string;
  ctibooksBookId?: string;
  fallbackText?: string; // Chinese text for Web Speech fallback
}

export interface VideoAsset {
  id: string;
  lessonNumber: number;
  title: string;
  durationSec: number;
  localPath: string; // "/media/hsk1/ctibooks/videos/<id>.mp4"
  ctibooksBookId: string;
  ctibooksVideoId: string;
}

export interface PdfAsset {
  id: string;
  scope: 'textbook-answers' | 'workbook-scripts' | 'workbook-answers';
  title: string;
  fileName: string;
  sizeBytes: number;
  localPath: string; // "/media/hsk1/ctibooks/pdfs/<id>.pdf"
  ctibooksBookId: string;
  ctibooksAssetId: string;
  sourceUrl: string;
}

export type SlideSection =
  | 'cover'
  | 'objectives'
  | 'dialogue'
  | 'vocab'
  | 'grammar'
  | 'practice'
  | 'phonetics'
  | 'summary';

export interface SlideItem {
  slideNumber: number;
  section: SlideSection;
  heading: string;
  lines: string[];
  audioPaths: string[]; // Local extracted MP3 paths referenced by this slide
  imagePaths: string[]; // Compressed WebP paths in /media/hsk1/slides/lesson-N/
}

export interface FlashcardSetAsset {
  id: string;
  lessonNumber: number;
  title: string;
  fileName: string;
  ctibooksBookId: string;
  vocabCount: number;
}

export interface LessonMaterials {
  lessonId: string; // "lesson-1" .. "lesson-15"
  lessonNumber: number; // 1 .. 15
  chineseTitle: string;
  vietnameseTitle: string;
  vocabCount: number; // Matches HSK1_LESSONS[i].vocabIds.length (sum = 330)
  textbookAudio: AudioTrackAsset[];
  workbookAudio: AudioTrackAsset[];
  pptxAudio: AudioTrackAsset[];
  videos: VideoAsset[];
  slides: SlideItem[];
  pptxFileName: string;
  flashcardSetId: string;
  pdfs: PdfAsset[]; // Relevant Textbook & Workbook PDFs accessible inline
}

export type ImportedMediaCategory = 'audio' | 'video' | 'pdf' | 'pptx' | 'flashcards';

export interface ImportedMediaRecord {
  key: string; // e.g., "pdf:workbook-answers" or "audio:lesson-1:1-1" or "video:83fa..."
  name: string;
  mimeType: string;
  sizeBytes: number;
  lessonNumber?: number;
  category: ImportedMediaCategory;
  importedAt: number;
}

export interface ResolvedMediaSource {
  availability: MaterialAvailability;
  url?: string;
  embedUrl?: string;
  fallbackText?: string;
  statusLabel: string;
  record?: ImportedMediaRecord;
}

export interface ExtractedLessonSlides {
  lessonNumber: number;
  pptxFileName: string;
  slideCount: number;
  audioFiles: string[];
  slides: SlideItem[];
}

export interface SlidesDataFile {
  generatedAt: string;
  totalDecks: number;
  totalSlides: number;
  totalAudioFiles: number;
  totalSlideImages: number;
  totalSlideImageBytes: number;
  lessons: ExtractedLessonSlides[];
}

export interface DriveSbtTrack {
  id: string;
  driveFileId: string;
  lessonNumber: number;
  isMockTest?: boolean;
  folderName: string;
  originalName: string;
  label: string;
  title: string;
  localPath: string;
  drivePreviewUrl: string;
  driveDownloadUrl: string;
  sizeBytes?: number;
}

export interface DriveSbtManifest {
  generatedAt: string;
  folderId: string;
  folderUrl: string;
  totalFiles: number;
  tracks: DriveSbtTrack[];
}

export interface LocalMediaIndex {
  generatedAt: string;
  syncedPaths: string[];
}
