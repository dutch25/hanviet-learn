import type {
  AudioTrackAsset,
  DriveSbtManifest,
  FlashcardSetAsset,
  LessonMaterials,
  PdfAsset,
  SlideItem,
  SlidesDataFile,
  VideoAsset,
} from '../types/materials';
import driveSbtJson from './driveSbtManifest.json';
import { HSK1_LESSONS } from './hsk1Lessons';
import slidesDataJson from './hsk1SlidesData.json';
import { HSK1_VOCAB } from './hsk1Vocab';

export const CTIBOOKS_SGK_BOOK_ID = 'eff4bcdc-3ec9-4485-b6cc-05beab882960';
export const CTIBOOKS_VBT_BOOK_ID = '07980bb7-7317-4665-89f0-6f771265193c';
export const CTIBOOKS_SGK_BOOK_URL = `https://giaotrinhnewhsk.vn/me/books/${CTIBOOKS_SGK_BOOK_ID}`;
export const CTIBOOKS_VBT_BOOK_URL = `https://giaotrinhnewhsk.vn/me/books/${CTIBOOKS_VBT_BOOK_ID}`;

export const HSK1_PDF_ASSETS: PdfAsset[] = [
  {
    id: '52e2ac6e-573b-43d7-9a32-85020aca896a',
    scope: 'textbook-answers',
    title: '《新HSK教程1》客观题答案 (Đáp án bài tập SGK)',
    fileName: '__HSK__1______.pdf',
    sizeBytes: 1040826,
    localPath: '/media/hsk1/ctibooks/pdfs/52e2ac6e-573b-43d7-9a32-85020aca896a.pdf',
    ctibooksBookId: CTIBOOKS_SGK_BOOK_ID,
    ctibooksAssetId: '52e2ac6e-573b-43d7-9a32-85020aca896a',
    sourceUrl: CTIBOOKS_SGK_BOOK_URL,
  },
  {
    id: 'c1d5b9c0-a940-4647-b39b-8a22d3ce4e17',
    scope: 'workbook-scripts',
    title: '《新HSK教程1+学练手册》听力材料 (Nội dung bài nghe VBT)',
    fileName: '__HSK__1__________听力材料.pdf',
    sizeBytes: 524250,
    localPath: '/media/hsk1/ctibooks/pdfs/c1d5b9c0-a940-4647-b39b-8a22d3ce4e17.pdf',
    ctibooksBookId: CTIBOOKS_VBT_BOOK_ID,
    ctibooksAssetId: 'c1d5b9c0-a940-4647-b39b-8a22d3ce4e17',
    sourceUrl: CTIBOOKS_VBT_BOOK_URL,
  },
  {
    id: 'd408eb6f-53ad-4605-aa64-d08f79ff3758',
    scope: 'workbook-answers',
    title: '《新HSK教程1+学练手册》习题答案 (Đáp án Vở bài tập)',
    fileName: '__HSK__1__________习题答案.pdf',
    sizeBytes: 665486,
    localPath: '/media/hsk1/ctibooks/pdfs/d408eb6f-53ad-4605-aa64-d08f79ff3758.pdf',
    ctibooksBookId: CTIBOOKS_VBT_BOOK_ID,
    ctibooksAssetId: 'd408eb6f-53ad-4605-aa64-d08f79ff3758',
    sourceUrl: CTIBOOKS_VBT_BOOK_URL,
  },
];

export const HSK1_VIDEO_ASSETS: VideoAsset[] = [
  {
    id: '83fa02c6-1999-439e-a4b6-c124a1d527fa',
    lessonNumber: 1,
    title: '第1课《汉语拼音》 — Video ngữ âm Pinyin',
    durationSec: 279,
    localPath: '/media/hsk1/ctibooks/videos/83fa02c6-1999-439e-a4b6-c124a1d527fa.mp4',
    ctibooksBookId: CTIBOOKS_SGK_BOOK_ID,
    ctibooksVideoId: '83fa02c6-1999-439e-a4b6-c124a1d527fa',
  },
  {
    id: '81c0bcb0-2ee0-4530-8ec9-ce2cbf37bef1',
    lessonNumber: 2,
    title: '第2课《世界各国的中文名称》 — Tên các quốc gia bằng tiếng Trung',
    durationSec: 196,
    localPath: '/media/hsk1/ctibooks/videos/81c0bcb0-2ee0-4530-8ec9-ce2cbf37bef1.mp4',
    ctibooksBookId: CTIBOOKS_SGK_BOOK_ID,
    ctibooksVideoId: '81c0bcb0-2ee0-4530-8ec9-ce2cbf37bef1',
  },
  {
    id: '98c2880f-0417-4c4f-8934-3aff1c6534a2',
    lessonNumber: 4,
    title: '第4课《年龄的问法》 — Cách hỏi tuổi trong tiếng Trung',
    durationSec: 85,
    localPath: '/media/hsk1/ctibooks/videos/98c2880f-0417-4c4f-8934-3aff1c6534a2.mp4',
    ctibooksBookId: CTIBOOKS_SGK_BOOK_ID,
    ctibooksVideoId: '98c2880f-0417-4c4f-8934-3aff1c6534a2',
  },
  {
    id: '17e58bdc-1ddb-4e77-a752-43d6fe4188be',
    lessonNumber: 5,
    title: '第5课《中国美食—饺子》 — Ẩm thực Trung Hoa: Sủi cảo',
    durationSec: 98,
    localPath: '/media/hsk1/ctibooks/videos/17e58bdc-1ddb-4e77-a752-43d6fe4188be.mp4',
    ctibooksBookId: CTIBOOKS_SGK_BOOK_ID,
    ctibooksVideoId: '17e58bdc-1ddb-4e77-a752-43d6fe4188be',
  },
  {
    id: '4f21f583-282a-4013-bc2a-252ff814f743',
    lessonNumber: 7,
    title: '第7课《学汉字》 — Bí quyết học chữ Hán',
    durationSec: 131,
    localPath: '/media/hsk1/ctibooks/videos/4f21f583-282a-4013-bc2a-252ff814f743.mp4',
    ctibooksBookId: CTIBOOKS_SGK_BOOK_ID,
    ctibooksVideoId: '4f21f583-282a-4013-bc2a-252ff814f743',
  },
  {
    id: '4c7f27bf-7b2d-4eed-9f36-ccbf9cc5633b',
    lessonNumber: 10,
    title: '第10课《认识人民币》 — Làm quen với đồng Nhân dân tệ',
    durationSec: 62,
    localPath: '/media/hsk1/ctibooks/videos/4c7f27bf-7b2d-4eed-9f36-ccbf9cc5633b.mp4',
    ctibooksBookId: CTIBOOKS_SGK_BOOK_ID,
    ctibooksVideoId: '4c7f27bf-7b2d-4eed-9f36-ccbf9cc5633b',
  },
  {
    id: '4e2cf893-bc49-4cb1-87f2-d7d197699ab8',
    lessonNumber: 13,
    title: '第13课《中国茶》 — Văn hóa trà Trung Quốc',
    durationSec: 116,
    localPath: '/media/hsk1/ctibooks/videos/4e2cf893-bc49-4cb1-87f2-d7d197699ab8.mp4',
    ctibooksBookId: CTIBOOKS_SGK_BOOK_ID,
    ctibooksVideoId: '4e2cf893-bc49-4cb1-87f2-d7d197699ab8',
  },
  {
    id: '64df9dce-b993-4e7d-83ce-a82a096d8792',
    lessonNumber: 15,
    title: '第15课《北京欢迎你》 — Bắc Kinh chào đón bạn',
    durationSec: 109,
    localPath: '/media/hsk1/ctibooks/videos/64df9dce-b993-4e7d-83ce-a82a096d8792.mp4',
    ctibooksBookId: CTIBOOKS_SGK_BOOK_ID,
    ctibooksVideoId: '64df9dce-b993-4e7d-83ce-a82a096d8792',
  },
];

export const HSK1_FLASHCARD_SETS: FlashcardSetAsset[] = [
  { id: '941bcc46-f37a-4135-aa26-37244cc31377', lessonNumber: 1, title: 'Bài 1', fileName: 'flashcard_bai01_H1.html', ctibooksBookId: CTIBOOKS_SGK_BOOK_ID, vocabCount: HSK1_LESSONS[0].vocabIds.length },
  { id: 'ec0bbe05-87ad-4498-b814-07446b50f156', lessonNumber: 2, title: 'Bài 2', fileName: 'flashcard_bai02_H1.html', ctibooksBookId: CTIBOOKS_SGK_BOOK_ID, vocabCount: HSK1_LESSONS[1].vocabIds.length },
  { id: '36bafc1c-6aa9-42f7-b902-32beedba5bfe', lessonNumber: 3, title: 'Bài 3', fileName: 'flashcard_bai03_H1.html', ctibooksBookId: CTIBOOKS_SGK_BOOK_ID, vocabCount: HSK1_LESSONS[2].vocabIds.length },
  { id: 'c16904f1-d2f3-4a1e-9ac8-c8f94bc2d20e', lessonNumber: 4, title: 'Bài 4', fileName: 'flashcard_bai04_H1.html', ctibooksBookId: CTIBOOKS_SGK_BOOK_ID, vocabCount: HSK1_LESSONS[3].vocabIds.length },
  { id: '9dfe1491-98b1-40ce-b141-24db628d8054', lessonNumber: 5, title: 'Bài 5', fileName: 'flashcard_bai05_H1.html', ctibooksBookId: CTIBOOKS_SGK_BOOK_ID, vocabCount: HSK1_LESSONS[4].vocabIds.length },
  { id: '308a97fb-b119-4070-9fc3-c3559f0640b4', lessonNumber: 6, title: 'Bài 6', fileName: 'flashcard_bai06_H1.html', ctibooksBookId: CTIBOOKS_SGK_BOOK_ID, vocabCount: HSK1_LESSONS[5].vocabIds.length },
  { id: '65de8b45-91b5-4075-842d-ceb62e8de57e', lessonNumber: 7, title: 'Bài 7', fileName: 'flashcard_bai07_H1.html', ctibooksBookId: CTIBOOKS_SGK_BOOK_ID, vocabCount: HSK1_LESSONS[6].vocabIds.length },
  { id: 'eca0db25-5978-44cd-bdc9-c39fba13ed6f', lessonNumber: 8, title: 'Bài 8', fileName: 'flashcard_bai08_H1.html', ctibooksBookId: CTIBOOKS_SGK_BOOK_ID, vocabCount: HSK1_LESSONS[7].vocabIds.length },
  { id: 'c10242a3-200c-47e3-b2e4-ce5b700d8fcd', lessonNumber: 9, title: 'Bài 9', fileName: 'flashcard_bai09_H1.html', ctibooksBookId: CTIBOOKS_SGK_BOOK_ID, vocabCount: HSK1_LESSONS[8].vocabIds.length },
  { id: 'd9679616-c474-4808-8bef-060d3d8e00bf', lessonNumber: 10, title: 'Bài 10', fileName: 'flashcard_bai10_H1.html', ctibooksBookId: CTIBOOKS_SGK_BOOK_ID, vocabCount: HSK1_LESSONS[9].vocabIds.length },
  { id: '11ee69ec-40b8-4f6d-b6a8-e294dafe6cff', lessonNumber: 11, title: 'Bài 11', fileName: 'flashcard_bai11_H1.html', ctibooksBookId: CTIBOOKS_SGK_BOOK_ID, vocabCount: HSK1_LESSONS[10].vocabIds.length },
  { id: '2ccf0a7f-0086-4996-b273-7b2cf267a039', lessonNumber: 12, title: 'Bài 12', fileName: 'flashcard_bai12_H1.html', ctibooksBookId: CTIBOOKS_SGK_BOOK_ID, vocabCount: HSK1_LESSONS[11].vocabIds.length },
  { id: '3e9d1c97-a35a-4599-abbf-ad61ed145467', lessonNumber: 13, title: 'Bài 13', fileName: 'flashcard_bai13_H1.html', ctibooksBookId: CTIBOOKS_SGK_BOOK_ID, vocabCount: HSK1_LESSONS[12].vocabIds.length },
  { id: '3ab09a25-8de8-4c33-b2c1-33e7a16f5631', lessonNumber: 14, title: 'Bài 14', fileName: 'flashcard_bai14_H1.html', ctibooksBookId: CTIBOOKS_SGK_BOOK_ID, vocabCount: HSK1_LESSONS[13].vocabIds.length },
  { id: '4dbb76c8-691e-42dc-931b-3cd4079d06b8', lessonNumber: 15, title: 'Bài 15', fileName: 'flashcard_bai15_H1.html', ctibooksBookId: CTIBOOKS_SGK_BOOK_ID, vocabCount: HSK1_LESSONS[14].vocabIds.length },
];

interface RawSgkAudioMeta {
  id: string;
  label: string;
  durationSec: number;
}

const RAW_SGK_AUDIO: RawSgkAudioMeta[] = [
  { id: '0f6e65a6-0dce-42f0-b5e6-3845cb4139bc', label: '1-1', durationSec: 6 },
  { id: 'b524a95d-d987-42c3-a6ec-444f660452b8', label: '1-2', durationSec: 7 },
  { id: '96268fad-f7f9-46ae-a389-a48448145229', label: '1-3', durationSec: 10 },
  { id: '57a750e5-5915-480c-b616-5ef88d540e98', label: '1-4', durationSec: 18 },
  { id: '6f77722b-2fcb-4791-a17f-74913d093ec1', label: '1-5', durationSec: 10 },
  { id: '281c5b2c-14ed-46c6-b757-6f5c233b0457', label: '1-6', durationSec: 12 },
  { id: 'e1f8b363-806f-41ec-bb88-23c75381ad5c', label: '1-7', durationSec: 17 },
  { id: '309a8830-f5a8-4279-a839-2eef1b9814b2', label: '2-1', durationSec: 5 },
  { id: '16a5db50-f478-4e9d-8662-2ffc14da8deb', label: '2-2', durationSec: 15 },
  { id: '1101ec00-7517-4b94-988a-047cbd12d9c1', label: '2-3', durationSec: 13 },
  { id: '075d8905-e33c-4f2d-afc5-34de0b749243', label: '2-4', durationSec: 14 },
  { id: 'ed0339b8-6747-45b3-aef9-eab7a03fec00', label: '2-5', durationSec: 12 },
  { id: '3ba53fda-c145-4e78-9270-1e48000028a9', label: '2-6', durationSec: 10 },
  { id: 'b7506e24-42c4-4ad1-9cd5-2e4e9a04a125', label: '2-7', durationSec: 23 },
  { id: 'ad0b1d77-30b0-49e0-a192-649b28920c62', label: '3-1', durationSec: 8 },
  { id: 'dd700118-ce23-4319-9e37-78827ad7defe', label: '3-2', durationSec: 14 },
  { id: 'e426cf1b-c381-4380-8c32-5cb11a224e28', label: '3-3', durationSec: 10 },
  { id: '93ccac27-05c9-4b4b-99b1-5be920650cad', label: '3-4', durationSec: 21 },
  { id: '4fa15cb9-e671-4f39-8103-67052f2bb6b5', label: '3-5', durationSec: 18 },
  { id: '1c206484-52fc-4329-ade6-45b94a284a45', label: '3-6', durationSec: 26 },
  { id: '57c3be2a-987f-44e9-8fb7-5b9cf271a0d8', label: '3-7', durationSec: 24 },
  { id: 'bb3b4f7c-6063-466d-ae41-1033da1d10a9', label: '4-1', durationSec: 10 },
  { id: 'b3973186-a403-48c8-a393-483030e7031a', label: '4-2', durationSec: 8 },
  { id: 'e60c8de6-b448-4a05-ab68-13ba044241b1', label: '4-3', durationSec: 14 },
  { id: 'e894507f-3274-4938-bbfa-5d59b55eb09e', label: '4-4', durationSec: 27 },
  { id: '6e818f8a-9643-479b-af57-675b2a43424a', label: '4-5', durationSec: 17 },
  { id: '18be1c47-e24b-4a3a-87a9-04aa99fa341c', label: '4-6', durationSec: 21 },
  { id: '84bf1e06-3cd1-45f0-9038-6f48f5cfab73', label: '5-1', durationSec: 10 },
  { id: 'e4f019de-a40e-4aca-9578-62d53fabf942', label: '5-2', durationSec: 24 },
  { id: '4116b406-8a2c-4368-9716-5580d01f13eb', label: '5-3', durationSec: 13 },
  { id: '04949498-66ab-4787-a3ee-626495b90f0d', label: '5-4', durationSec: 19 },
  { id: '05038f4b-1bf9-4574-b4bb-1a94e639545f', label: '5-5', durationSec: 13 },
  { id: '1926a1e2-0973-484d-bdee-016cc62ea27a', label: '5-6', durationSec: 18 },
  { id: '8e0a772d-51c1-4992-a086-5daf84d2d615', label: '6-1', durationSec: 21 },
  { id: '68c5fb93-1133-4818-87e0-b94fd5d443a2', label: '6-2', durationSec: 8 },
  { id: '5991dea7-5362-4fdd-a2b4-ba5a318b704e', label: '6-3', durationSec: 13 },
  { id: '3272f78d-1003-47ca-b431-cf6430aa3811', label: '6-4', durationSec: 24 },
  { id: '23111ac4-2499-4d80-9522-a7af92456817', label: '6-5', durationSec: 21 },
  { id: '00af2cd3-1089-40f5-a329-6a949dd510d1', label: '6-6', durationSec: 34 },
  { id: '3c8029d9-4d00-4daa-8796-4e9099ea622e', label: '7-1', durationSec: 14 },
  { id: '604184dd-1c1a-41bd-8b29-3af3aad9b40b', label: '7-2', durationSec: 22 },
  { id: '545601e2-6db7-49cf-849b-0d438cd31983', label: '7-3', durationSec: 19 },
  { id: '9e8c10a1-e10d-4793-8b58-4dd4c6da64e1', label: '7-4', durationSec: 22 },
  { id: '78d380d0-69d0-458f-b08d-7bd125bc8cc7', label: '7-5', durationSec: 18 },
  { id: 'bb668e9b-087a-43b0-827a-ae9c0e7bc697', label: '7-6', durationSec: 29 },
  { id: '77319647-7040-406c-bb5f-7e81bafc9c4c', label: '8-1', durationSec: 12 },
  { id: '72c1002e-39b0-47aa-b257-b57ad7d94012', label: '8-2', durationSec: 26 },
  { id: '8015b8c6-70ec-4c4f-98f0-4592fe6f011f', label: '8-3', durationSec: 14 },
  { id: '2b04827b-68ed-4208-b0b3-3bfb6850f8cf', label: '8-4', durationSec: 18 },
  { id: '9e0a9fca-7bdc-44f5-b251-66345a4c5ada', label: '8-5', durationSec: 21 },
  { id: 'e310d4f3-e300-44fc-a794-0c8be3add597', label: '8-6', durationSec: 19 },
  { id: 'db4a87c8-7d0b-48f9-b5fd-2b89b62a2853', label: '9-1', durationSec: 16 },
  { id: '3bc95f60-86c8-488a-b2d0-58d240d1994d', label: '9-2', durationSec: 17 },
  { id: '348f7db9-4fff-43f6-b749-7c6be0aa1101', label: '9-3', durationSec: 23 },
  { id: 'a14ecbce-5205-4c0a-b4d2-935684c02425', label: '9-4', durationSec: 21 },
  { id: '5986a70a-ed70-4798-89f3-57270c836c1e', label: '9-5', durationSec: 28 },
  { id: '59556aa8-eae8-4e4a-943a-818ca19a3f76', label: '9-6', durationSec: 27 },
  { id: 'd5e46ec4-b858-4d24-bd48-75ea9db57014', label: '10-1', durationSec: 21 },
  { id: 'a1155f7a-f109-4042-82ec-994ca6503e4f', label: '10-2', durationSec: 19 },
  { id: '17db4196-4585-4dea-a601-858fd40600d5', label: '10-3', durationSec: 23 },
  { id: '65f17415-357d-4a61-92ae-3d4dc7083d76', label: '10-4', durationSec: 15 },
  { id: '37769461-389b-40a4-b09f-3e88f6e2eb22', label: '10-5', durationSec: 27 },
  { id: '00a62a2c-cdf7-4c2b-b438-d2f2470aebc9', label: '10-6', durationSec: 24 },
  { id: '0726f160-0c0c-4786-b5fb-8a588e64f3ab', label: '11-1', durationSec: 18 },
  { id: '3ad35ef5-3241-44c4-b7b3-df7fd00a8da2', label: '11-2', durationSec: 19 },
  { id: '2c324034-2250-4986-87f0-3fd8873a64db', label: '11-3', durationSec: 18 },
  { id: '577489c9-6431-47a6-9fa1-e91ed19d9e0c', label: '11-4', durationSec: 15 },
  { id: '3cd053d8-b9b5-450e-bdbc-e9a0350f0a81', label: '11-5', durationSec: 21 },
  { id: 'ff4219da-f7f8-49e8-b594-15142afd57fc', label: '11-6', durationSec: 33 },
  { id: '51e0d995-a171-43bc-a040-aa0e73ad5c2a', label: '12-1', durationSec: 14 },
  { id: '9f42939c-e2d5-459e-9511-8cc294cba5d5', label: '12-2', durationSec: 23 },
  { id: '09688b02-7415-4181-b29f-96aa815e9198', label: '12-3', durationSec: 13 },
  { id: '2b22fb3a-648c-465c-911b-f9f675b9bdfb', label: '12-4', durationSec: 17 },
  { id: 'd0499b6c-830e-45f4-85ce-3acb04625bf7', label: '12-5', durationSec: 20 },
  { id: '96a0e6e0-e87e-4f06-9376-df024fb7cad8', label: '12-6', durationSec: 24 },
  { id: '40fb07cf-f3cd-4f80-a3a2-068d4b0995b8', label: '13-1', durationSec: 18 },
  { id: '2678ebf8-076d-451c-9b38-2039d337fa84', label: '13-2', durationSec: 18 },
  { id: '0281cf33-c7ae-40bb-a367-b5d5b1f46832', label: '13-3', durationSec: 22 },
  { id: '23e906b0-6c29-46bd-96a8-1b277572a425', label: '13-4', durationSec: 30 },
  { id: 'a078268b-f52b-43c6-8481-8c61f1f3ce43', label: '13-5', durationSec: 24 },
  { id: 'c6bf6e68-cf10-48c3-a211-4ec20bd8869b', label: '13-6', durationSec: 8 },
  { id: 'ec367fbd-c297-4361-ad85-5f99a1d41b4a', label: '14-1', durationSec: 15 },
  { id: 'fa5dc444-f863-4c19-b0cb-1012a55d7b3a', label: '14-2', durationSec: 18 },
  { id: 'b6ed01c2-a817-4d79-bc56-9a1c90283b48', label: '14-3', durationSec: 26 },
  { id: '2a73c718-bdb9-4df5-a4f7-e3abe3105727', label: '14-4', durationSec: 27 },
  { id: '2cdc2234-8a4f-478d-ae0e-c3feb081348b', label: '14-5', durationSec: 20 },
  { id: 'e9544641-5f3a-49e2-b354-54a07ca6d5a7', label: '14-6', durationSec: 32 },
  { id: '3b17b2f0-2247-423f-a4ce-df451c2224a5', label: '15-1', durationSec: 16 },
  { id: 'c638d366-2d81-4b2a-9d34-ee5e25f3be48', label: '15-2', durationSec: 5 },
  { id: 'c766788c-90fa-4a39-851d-819ba8978211', label: '15-3', durationSec: 21 },
  { id: 'b601778d-0777-42ea-a4db-104cf93dcedf', label: '15-4', durationSec: 19 },
  { id: '7506b273-3217-4a9b-825c-37f126b4f553', label: '15-5', durationSec: 32 },
  { id: '6cc2d288-3fa0-466e-9630-a548856260fa', label: '15-6', durationSec: 31 },
];

const slidesData = slidesDataJson as SlidesDataFile;
const driveSbtData = driveSbtJson as DriveSbtManifest;

const vocabById = new Map(HSK1_VOCAB.map((v) => [v.id, v]));

function buildSlideAudioMeta(lessonNumber: number, slides: SlideItem[], audioFiles: string[]): AudioTrackAsset[] {
  const slideByAudio = new Map<string, SlideItem>();
  for (const s of slides) {
    for (const a of s.audioPaths) {
      if (!slideByAudio.has(a)) slideByAudio.set(a, s);
    }
  }

  return audioFiles.map((localPath, idx) => {
    const slide = slideByAudio.get(localPath);
    const fname = localPath.split('/').pop() || `media${idx + 1}.mp3`;
    const clipNum = idx + 1;
    const label = `${lessonNumber}-P${clipNum}`;
    const hintTitle = slide?.heading
      ? `${slide.heading} (${fname})`
      : `Audio bài giảng PPTX #${clipNum}`;

    const chineseLines = (slide?.lines ?? []).filter((ln) => /[\u4e00-\u9fff]/.test(ln));
    return {
      id: `pptx-${lessonNumber}-${clipNum}`,
      lessonNumber,
      source: 'pptx-embedded',
      label,
      title: hintTitle,
      localPath,
      pptxAudioPath: localPath,
      fallbackText: chineseLines.slice(0, 3).join(' '),
    };
  });
}

function buildTextbookAudio(
  lessonNumber: number,
  sgkTracks: RawSgkAudioMeta[],
  pptxAudio: AudioTrackAsset[],
  slides: SlideItem[],
  lessonFallbackText: string,
): AudioTrackAsset[] {
  return sgkTracks.map((track, idx) => {
    // Try matching slide that explicitly carries this track label (e.g. "1-2"), else positional PPTX clip
    const labelMatchedSlide = slides.find((s) => s.audioPaths.length > 0 && s.lines.some((ln) => ln.includes(track.label)));
    const matchedPptxPath =
      labelMatchedSlide?.audioPaths[0] ??
      pptxAudio[idx]?.localPath ??
      pptxAudio[0]?.localPath;

    const partNum = Number(track.label.split('-')[1] || idx + 1);
    const isDialogue = partNum % 2 === 1;
    const sectionHint = isDialogue ? `Bài khóa / Hội thoại ${Math.ceil(partNum / 2)}` : `Từ mới / Luyện đọc ${Math.floor(partNum / 2)}`;

    return {
      id: `sgk-${track.label}`,
      lessonNumber,
      source: 'textbook-sgk',
      label: track.label,
      title: `SGK ${track.label} — ${sectionHint}`,
      durationSec: track.durationSec,
      localPath: `/media/hsk1/ctibooks/audio/${track.label}.mp3`,
      pptxAudioPath: matchedPptxPath,
      ctibooksTrackId: track.id,
      ctibooksBookId: CTIBOOKS_SGK_BOOK_ID,
      fallbackText: lessonFallbackText,
    };
  });
}

export const HSK1_MATERIALS_MANIFEST: LessonMaterials[] = HSK1_LESSONS.map((lesson) => {
  const lessonNumber = lesson.number;
  const slideDeck = slidesData.lessons.find((d) => d.lessonNumber === lessonNumber);
  const slides = slideDeck?.slides ?? [];
  const pptxAudio = buildSlideAudioMeta(lessonNumber, slides, slideDeck?.audioFiles ?? []);

  const dialogueText = lesson.dialogue.map((d) => d.hanzi).join(' ');
  const vocabSampleText = lesson.vocabIds
    .slice(0, 8)
    .map((id) => vocabById.get(id)?.hanzi ?? '')
    .filter(Boolean)
    .join('，');
  const lessonFallbackText = dialogueText || vocabSampleText || lesson.chineseTitle;

  const sgkMeta = RAW_SGK_AUDIO.filter((a) => a.label.startsWith(`${lessonNumber}-`));
  const textbookAudio = buildTextbookAudio(lessonNumber, sgkMeta, pptxAudio, slides, lessonFallbackText);

  const workbookAudio: AudioTrackAsset[] = driveSbtData.tracks
    .filter((t) => t.lessonNumber === lessonNumber)
    .map((t) => ({
      id: t.id,
      lessonNumber: t.lessonNumber,
      source: 'workbook-vbt',
      label: t.label,
      title: t.title,
      localPath: t.localPath,
      driveFileId: t.driveFileId,
      drivePreviewUrl: t.drivePreviewUrl,
      driveDownloadUrl: t.driveDownloadUrl,
      ctibooksBookId: CTIBOOKS_VBT_BOOK_ID,
      fallbackText: lessonFallbackText,
    }));

  const videos = HSK1_VIDEO_ASSETS.filter((v) => v.lessonNumber === lessonNumber);
  const flashcardSet = HSK1_FLASHCARD_SETS.find((f) => f.lessonNumber === lessonNumber);

  return {
    lessonId: lesson.id,
    lessonNumber,
    chineseTitle: lesson.chineseTitle,
    vietnameseTitle: lesson.title,
    vocabCount: lesson.vocabIds.length,
    textbookAudio,
    workbookAudio,
    pptxAudio,
    videos,
    slides,
    pptxFileName: slideDeck?.pptxFileName ?? `haminhduccp@gmail.com____HSK__1__${lessonNumber}_.pptx`,
    flashcardSetId: flashcardSet?.id ?? '',
    pdfs: HSK1_PDF_ASSETS,
  };
});

export function getLessonMaterials(lessonNumber: number): LessonMaterials | undefined {
  return HSK1_MATERIALS_MANIFEST.find((m) => m.lessonNumber === lessonNumber);
}

export const HSK1_TOTAL_STATS = {
  lessonCount: HSK1_MATERIALS_MANIFEST.length,
  vocabCount: HSK1_MATERIALS_MANIFEST.reduce((sum, m) => sum + m.vocabCount, 0),
  sgkAudioCount: HSK1_MATERIALS_MANIFEST.reduce((sum, m) => sum + m.textbookAudio.length, 0),
  workbookAudioCount: HSK1_MATERIALS_MANIFEST.reduce((sum, m) => sum + m.workbookAudio.length, 0),
  pptxAudioCount: HSK1_MATERIALS_MANIFEST.reduce((sum, m) => sum + m.pptxAudio.length, 0),
  videoCount: HSK1_VIDEO_ASSETS.length,
  slideDeckCount: slidesData.totalDecks,
  slideCount: HSK1_MATERIALS_MANIFEST.reduce((sum, m) => sum + m.slides.length, 0),
  pdfCount: HSK1_PDF_ASSETS.length,
  flashcardSetCount: HSK1_FLASHCARD_SETS.length,
};
