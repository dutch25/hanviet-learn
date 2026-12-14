#!/usr/bin/env python3
"""
Extract New HSK 1 PPTX decks (Lessons 1..15) into lightweight structured JSON,
compressed WebP slide illustrations (<= 12 MB total), and local MP3 audio clips.

Usage:
  python scripts/extract-pptx.py
  python scripts/extract-pptx.py --input-dir D:\\Down\\hsk
"""

from __future__ import annotations

import argparse
import hashlib
import io
import json
import os
import re
import shutil
import xml.etree.ElementTree as ET
import zipfile
from collections import defaultdict
from datetime import datetime, timezone
from pathlib import Path

from PIL import Image

NS_A = "{http://schemas.openxmlformats.org/drawingml/2006/main}"
MAX_IMAGE_WIDTH = 720
WEBP_QUALITY = 68
MIN_IMAGE_BYTES = 2048
CHROME_LESSON_THRESHOLD = 5
SKIP_VECTOR_EXTS = {".svg", ".emf", ".wmf"}

ROOT_DIR = Path(__file__).resolve().parent.parent
SLIDES_JSON_PATH = ROOT_DIR / "src" / "data" / "hsk1SlidesData.json"
LOCAL_MEDIA_INDEX_PATH = ROOT_DIR / "src" / "data" / "localMediaIndex.json"
PUBLIC_MEDIA_DIR = ROOT_DIR / "public" / "media" / "hsk1"
SLIDES_OUT_DIR = PUBLIC_MEDIA_DIR / "slides"
AUDIO_OUT_DIR = PUBLIC_MEDIA_DIR / "pptx-audio"


def natural_num_key(name: str) -> tuple[int, str]:
    m = re.search(r"(\d+)", name)
    return (int(m.group(1)) if m else 0, name)


def normalize_line(text: str) -> str:
    return re.sub(r"\s+", " ", text).strip()


def extract_slide_lines(xml_bytes: bytes) -> list[str]:
    root = ET.fromstring(xml_bytes)
    lines: list[str] = []
    for p in root.iter(f"{NS_A}p"):
        raw = "".join((t.text or "") for t in p.iter(f"{NS_A}t"))
        cleaned = normalize_line(raw)
        if cleaned:
            lines.append(cleaned)
    return lines


def classify_slide(slide_num: int, total_slides: int, lines: list[str], audio_paths: list[str]) -> str:
    joined = "\n".join(lines)
    joined_lower = joined.lower()

    if slide_num == 1 or (slide_num == 2 and any("Bài" in ln or "Giáo trình" in ln for ln in lines) and "目标" not in joined):
        return "cover"
    if "目标" in joined or "Mục tiêu" in joined or "热身" in joined:
        return "objectives"
    if "学习小结" in joined or "小结" in joined or "总结" in joined or "小语的彩蛋" in joined or "Món quà của Tiểu Ngữ" in joined:
        return "summary"
    if "语音" in joined or "绕口令" in joined or "声调" in joined or "拼音" in joined or "Ngữ âm" in joined:
        return "phonetics"
    if "语法" in joined or "语言点" in joined or "注释" in joined or "Ngữ pháp" in joined or "Điểm ngôn ngữ" in joined:
        return "grammar"
    if any(k in joined for k in ("练一练", "综合练习", "课文练习", "课堂活动", "双人活动", "多人活动", "回答问题", "选择正确答案")) or "练习" in joined:
        return "practice"
    if "生 词" in joined or "生词" in joined or "Từ mới" in joined or ("汉字" in joined and "课文" not in joined):
        # Some vocab cards also have a small header tag; prefer vocab unless it's explicitly a dialogue text slide
        if not ("课文1" in joined and "课本P" in joined):
            return "vocab"
    if "课文" in joined or "Bài khoá" in joined or "Bài khóa" in joined or audio_paths:
        return "dialogue"
    if slide_num >= total_slides:
        return "summary"
    # Heuristic fallback: slides with Chinese + Pinyin + Vietnamese POS tags are vocab
    if any(pos in joined_lower for pos in ("đt.", "dt.", "tt.", "pt.", "lt.", "gt.", "trợ từ")):
        return "vocab"
    return "practice"


def pick_heading(lesson_num: int, slide_num: int, section: str, lines: list[str]) -> str:
    # Skip trivial single-number or generic book title tokens if a more specific line exists
    ignored = {"1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12", "13", "14", "15", "Bài", "新 教程", "Giáo trình New HSK 1"}
    candidates = [ln for ln in lines if ln not in ignored and len(ln) > 1]
    if candidates:
        # Prefer structural labels when present near top
        for ln in candidates[:5]:
            if any(tag in ln for tag in ("课文", "目标", "语法", "语言点", "语音", "生 词", "生词", "练习", "活动", "小结", "彩蛋", "汉字")):
                return ln[:90]
        return candidates[0][:90]
    return f"Bài {lesson_num} · Slide {slide_num} ({section})"


def scan_chrome_hashes(pptx_files: list[tuple[int, Path]]) -> set[str]:
    hash_lessons: dict[str, set[int]] = defaultdict(set)
    for lesson_num, path in pptx_files:
        with zipfile.ZipFile(path) as zf:
            for member in zf.namelist():
                if not member.startswith("ppt/media/") or member.endswith(".mp3"):
                    continue
                data = zf.read(member)
                digest = hashlib.sha256(data).hexdigest()[:16]
                hash_lessons[digest].add(lesson_num)
    return {h for h, lessons in hash_lessons.items() if len(lessons) > CHROME_LESSON_THRESHOLD}


def convert_to_webp(raw_bytes: bytes, dest_path: Path) -> bool:
    try:
        with Image.open(io.BytesIO(raw_bytes)) as img:
            if img.mode not in ("RGB", "RGBA"):
                has_alpha = "transparency" in img.info or img.mode in ("LA", "PA", "P")
                img = img.convert("RGBA" if has_alpha else "RGB")
            w, h = img.size
            if w <= 0 or h <= 0:
                return False
            if w > MAX_IMAGE_WIDTH:
                new_h = max(1, int(round(h * (MAX_IMAGE_WIDTH / w))))
                img = img.resize((MAX_IMAGE_WIDTH, new_h), Image.Resampling.LANCZOS)
            dest_path.parent.mkdir(parents=True, exist_ok=True)
            img.save(dest_path, format="WEBP", quality=WEBP_QUALITY, method=6)
            return True
    except Exception:
        return False


def rebuild_local_media_index() -> list[str]:
    # Only index tracked slide WebP illustrations in committed localMediaIndex.json.
    # Gitignored runtime binaries (pptx-audio/, workbook/, ctibooks/) are scanned at Vite/Vitest config time.
    synced: list[str] = []
    if SLIDES_OUT_DIR.exists():
        for root, _, files in os.walk(SLIDES_OUT_DIR):
            for fname in files:
                full = Path(root) / fname
                rel = full.relative_to(ROOT_DIR / "public").as_posix()
                synced.append("/" + rel)
    synced.sort()
    LOCAL_MEDIA_INDEX_PATH.parent.mkdir(parents=True, exist_ok=True)
    LOCAL_MEDIA_INDEX_PATH.write_text(
        json.dumps({"generatedAt": datetime.now(timezone.utc).isoformat(), "syncedPaths": synced}, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    return synced


def extract_all(input_dir: Path) -> None:
    pptx_files: list[tuple[int, Path]] = []
    for i in range(1, 16):
        candidate = input_dir / f"haminhduccp@gmail.com____HSK__1__{i}_.pptx"
        if not candidate.exists():
            raise FileNotFoundError(f"Missing PPTX deck for Lesson {i}: {candidate}")
        pptx_files.append((i, candidate))

    chrome_hashes = scan_chrome_hashes(pptx_files)
    print(f"Identified {len(chrome_hashes)} repeated template/chrome image hashes (> {CHROME_LESSON_THRESHOLD} lessons).")

    # Clean previous extracted slide images & pptx-audio for deterministic output
    if SLIDES_OUT_DIR.exists():
        shutil.rmtree(SLIDES_OUT_DIR)
    if AUDIO_OUT_DIR.exists():
        shutil.rmtree(AUDIO_OUT_DIR)
    SLIDES_OUT_DIR.mkdir(parents=True, exist_ok=True)
    AUDIO_OUT_DIR.mkdir(parents=True, exist_ok=True)

    lessons_payload = []
    total_slides = 0
    total_audio = 0
    total_images = 0
    total_image_bytes = 0
    skipped_images: list[str] = []

    for lesson_num, pptx_path in pptx_files:
        lesson_audio_dir = AUDIO_OUT_DIR / f"lesson-{lesson_num}"
        lesson_slides_dir = SLIDES_OUT_DIR / f"lesson-{lesson_num}"
        lesson_audio_dir.mkdir(parents=True, exist_ok=True)
        lesson_slides_dir.mkdir(parents=True, exist_ok=True)

        with zipfile.ZipFile(pptx_path) as zf:
            names = set(zf.namelist())

            # 1. Extract embedded MP3 audio clips
            mp3_members = sorted(
                (n for n in names if n.startswith("ppt/media/") and n.lower().endswith(".mp3")),
                key=lambda x: natural_num_key(os.path.basename(x)),
            )
            media_url_map: dict[str, str] = {}
            lesson_audio_urls: list[str] = []
            for m in mp3_members:
                fname = os.path.basename(m)
                out_file = lesson_audio_dir / fname
                out_file.write_bytes(zf.read(m))
                public_url = f"/media/hsk1/pptx-audio/lesson-{lesson_num}/{fname}"
                media_url_map[fname] = public_url
                lesson_audio_urls.append(public_url)
                total_audio += 1

            # 2. Extract deduplicated content illustrations as compressed WebP
            img_members = sorted(
                (n for n in names if n.startswith("ppt/media/") and not n.lower().endswith(".mp3")),
                key=lambda x: natural_num_key(os.path.basename(x)),
            )
            seen_hash_to_url: dict[str, str] = {}
            for m in img_members:
                fname = os.path.basename(m)
                ext = os.path.splitext(fname)[1].lower()
                if ext in SKIP_VECTOR_EXTS:
                    continue
                raw_bytes = zf.read(m)
                if len(raw_bytes) < MIN_IMAGE_BYTES:
                    continue
                digest = hashlib.sha256(raw_bytes).hexdigest()[:16]
                if digest in chrome_hashes:
                    continue
                if digest in seen_hash_to_url:
                    media_url_map[fname] = seen_hash_to_url[digest]
                    continue

                stem = os.path.splitext(fname)[0]
                webp_name = f"{stem}.webp"
                out_webp = lesson_slides_dir / webp_name
                if convert_to_webp(raw_bytes, out_webp):
                    public_url = f"/media/hsk1/slides/lesson-{lesson_num}/{webp_name}"
                    seen_hash_to_url[digest] = public_url
                    media_url_map[fname] = public_url
                    total_images += 1
                    total_image_bytes += out_webp.stat().st_size
                else:
                    skipped_images.append(f"L{lesson_num}/{fname}")

            # 3. Parse slides and map slide-level audio/image rels
            slide_members = sorted(
                (n for n in names if re.match(r"ppt/slides/slide\d+\.xml$", n)),
                key=lambda x: natural_num_key(os.path.basename(x)),
            )
            slide_count = len(slide_members)
            slides_list = []

            for s_member in slide_members:
                s_num = int(re.search(r"slide(\d+)\.xml$", s_member).group(1))
                lines = extract_slide_lines(zf.read(s_member))

                rels_member = f"ppt/slides/_rels/slide{s_num}.xml.rels"
                slide_audio: list[str] = []
                slide_images: list[str] = []
                if rels_member in names:
                    rroot = ET.fromstring(zf.read(rels_member))
                    for rel in rroot:
                        target = rel.attrib.get("Target", "")
                        if "../media/" not in target:
                            continue
                        media_fname = os.path.basename(target)
                        resolved = media_url_map.get(media_fname)
                        if not resolved:
                            continue
                        if media_fname.lower().endswith(".mp3"):
                            if resolved not in slide_audio:
                                slide_audio.append(resolved)
                        else:
                            if resolved not in slide_images:
                                slide_images.append(resolved)

                slide_audio.sort(key=lambda u: natural_num_key(os.path.basename(u)))
                section = classify_slide(s_num, slide_count, lines, slide_audio)
                heading = pick_heading(lesson_num, s_num, section, lines)

                slides_list.append({
                    "slideNumber": s_num,
                    "section": section,
                    "heading": heading,
                    "lines": lines,
                    "audioPaths": slide_audio,
                    "imagePaths": slide_images,
                })
                total_slides += 1

            lessons_payload.append({
                "lessonNumber": lesson_num,
                "pptxFileName": pptx_path.name,
                "slideCount": slide_count,
                "audioFiles": lesson_audio_urls,
                "slides": slides_list,
            })

        print(
            f"  Lesson {lesson_num:02d}: {slide_count:2d} slides, "
            f"{len(lesson_audio_urls):2d} mp3s, {len(seen_hash_to_url):2d} unique content WebPs"
        )

    output_doc = {
        "generatedAt": datetime.now(timezone.utc).isoformat(),
        "totalDecks": len(lessons_payload),
        "totalSlides": total_slides,
        "totalAudioFiles": total_audio,
        "totalSlideImages": total_images,
        "totalSlideImageBytes": total_image_bytes,
        "lessons": lessons_payload,
    }
    SLIDES_JSON_PATH.parent.mkdir(parents=True, exist_ok=True)
    SLIDES_JSON_PATH.write_text(
        json.dumps(output_doc, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )

    synced = rebuild_local_media_index()
    mb = total_image_bytes / (1024 * 1024)
    print(f"\nExtraction complete:")
    print(f"  Total slides: {total_slides}")
    print(f"  Total MP3s:   {total_audio}")
    print(f"  Total WebPs:  {total_images} ({mb:.2f} MB)")
    print(f"  Skipped imgs: {len(skipped_images)} ({', '.join(skipped_images) if skipped_images else 'none'})")
    print(f"  JSON output:  {SLIDES_JSON_PATH}")
    print(f"  Local index:  {LOCAL_MEDIA_INDEX_PATH} ({len(synced)} synced paths)")


def main() -> None:
    parser = argparse.ArgumentParser(description="Extract New HSK 1 PPTX decks into structured JSON and compressed media.")
    parser.add_argument(
        "--input-dir",
        type=Path,
        default=Path(r"D:\Down\hsk"),
        help="Directory containing haminhduccp@gmail.com____HSK__1__{1..15}_.pptx",
    )
    args = parser.parse_args()
    extract_all(args.input_dir)


if __name__ == "__main__":
    main()
