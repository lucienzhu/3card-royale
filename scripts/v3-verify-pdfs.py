"""Check the published sheets. Run with --fix-text after printing in Chrome (pypdf 6)."""
import argparse
import re
import shutil
import unicodedata
from pathlib import Path

from pypdf import PdfReader, PdfWriter

ROOT = Path(__file__).resolve().parents[1] / "v3"
SITE = "https://lucienzhu.github.io/3card-royale/"
CARDS = {f"{suit}-{rank}" for suit in ("spade", "heart", "club", "diamond")
         for rank in ("A", *range(2, 11), "J", "Q", "K")}


def searchable(match):
    # macOS fonts sometimes map ordinary characters to lookalike radicals.
    char = chr(int(match[2], 16))
    equivalents = {"⺠": "民", "⻄": "西", "⻆": "角", "⻔": "门", "⺟": "母", "ʼ": "’"}
    char = equivalents.get(char, unicodedata.normalize("NFKC", char))
    return match[1] + b"<%04X>" % ord(char)


def fix_text(path):
    # Only change single-character ToUnicode entries, never the printed glyphs.
    writer = PdfWriter(clone_from=path)
    changed = False
    for ref in writer.pages[0]["/Resources"]["/Font"].values():
        font = ref.get_object()
        if "/ToUnicode" not in font:
            continue
        cmap = font["/ToUnicode"]
        data = cmap.get_data()
        updated = re.sub(rb"(?im)^([ \t]*<[0-9a-f]+>[ \t]+)<(2[ef][0-9a-f]{2}|02bc)>(?=[ \t]*\r?$)",
                         searchable, data)
        if updated != data:
            cmap.set_data(updated)
            changed = True
    if changed:
        writer.write(path)


def check(lang, fix):
    expected = {
        "atlas": {f"{SITE}deck.html?lang={lang}&view=all&card={key}" for key in CARDS},
        "card-proof": set(),
        "rules-print": {f"{SITE}rules.html?lang={lang}"},
    }
    for name, urls in expected.items():
        path = ROOT / f"{name}.{lang}.pdf"
        if fix:
            fix_text(path)
        reader = PdfReader(path, strict=True)
        assert len(reader.pages) == 1 and reader.root_object["/Lang"] == lang, path
        page = reader.pages[0]
        size = (842, 1191) if name == "atlas" else (595, 842)
        assert abs(page.mediabox.width - size[0]) < 1 and abs(page.mediabox.height - size[1]) < 1, path
        links = {ref.get_object()["/A"]["/URI"] for ref in page.get("/Annots", [])}
        assert urls == links, (path, urls ^ links)
        text = page.extract_text()
        assert text and not re.search(r"[\u2e80-\u2fff\ufffd]", text), path
        if lang == "zh-CN" and name != "rules-print":
            alias = ROOT / f"{name}.pdf"
            if fix:
                shutil.copyfile(path, alias)
            assert path.read_bytes() == alias.read_bytes(), alias
    print(lang, "passed: A3 atlas, A4 proof, A4 rules, searchable text and 53 destinations")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--fix-text", action="store_true")
    args = parser.parse_args()
    for locale in ("zh-CN", "en", "ja", "ko", "es"):
        check(locale, args.fix_text)
