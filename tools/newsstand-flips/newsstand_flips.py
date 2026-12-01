"""(Nov 30, Kathi: "It's December 1 tomorrow. Let's make sure we've got ALL the issues ready to go.")
The 20 Newsstand flipbooks for "20 Days of NOT RISING", made from the final issue ebooks (the same PDFs the writers get).

For each ebook (cover, inside pages, Subscribe page, back cover):
  - its cover  -> assets/img/flip/issueNN-cover.webp   (the sharpened cover, as in the PDF)
  - pages 2..N-1 -> assets/img/flip/issueNN-p01.webp ... (so pXX is the PDF's page XX + 1)
    (all in one folder, so each GitHub upload goes to one place)
  - the back cover is the same in every issue -> one shared file, assets/img/flip/issue-back.webp
  - every link in the PDF (the "Subscribe on Substack" button) becomes an invisible button on that page picture,
    in design pixels (816 x 1056 per page; the PDF's points x 4/3)
Pictures are 1400 px wide WebP, like the To Be Human flipbooks (sharp when the book fills a big screen).
Writes the data.js entries to OUT/flips.json.
usage: python3 -I newsstand_flips.py EBOOK_DIR OUT_DIR"""
import glob, json, os, subprocess, sys, tempfile
import pikepdf
from PIL import Image, ImageChops

EB, OUT = sys.argv[1], sys.argv[2]
IMG = os.path.join(OUT, "assets/img/flip"); os.makedirs(IMG, exist_ok=True)
KEYS = ("jennifer-houle jennifer-hong farida-khalaf sam-illingworth paolo-nardi neela-kavita-ragbirsingh ben-linford "
        "casey-keen mustard mia-kiraki anna-levitt rebecca-watson andrew-barban joel-l constantinos-tachtsidis "
        "rebecca-wicker marlana pragya dan-korus machine-poet").split()
W = 1400

def render(pdf, first, last, tmp):
    subprocess.run(["pdftoppm", "-f", str(first), "-l", str(last), "-scale-to-x", str(W), "-scale-to-y", "-1", "-png", pdf, f"{tmp}/r"], check=True)
    return sorted(glob.glob(f"{tmp}/r-*.png"))

entries, backs = {}, []
for n in range(1, 21):
    pdf = glob.glob(os.path.join(EB, f"NOT-RISING-Issue-{n:02d}-*.pdf"))[0]
    p = pikepdf.open(pdf); N = len(p.pages); name = p.docinfo.get("/Title")
    d = os.path.join(IMG, f"issue{n:02d}")          # file names start with this: issueNN-cover.webp, issueNN-p01.webp, ...
    for f in glob.glob(d + "-*.webp"): os.remove(f)
    with tempfile.TemporaryDirectory() as tmp:
        files = render(pdf, 1, N, tmp)
        assert len(files) == N, (pdf, len(files), N)
        Image.open(files[0]).convert("RGB").save(f"{d}-cover.webp", "WEBP", quality=84, method=6)
        for k in range(2, N):                                   # PDF page k -> p(k-1)
            Image.open(files[k - 1]).convert("RGB").save(f"{d}-p{k - 1:02d}.webp", "WEBP", quality=80, method=6)
        backs.append(Image.open(files[-1]).convert("RGB"))
    links = []
    for k, pg in enumerate(p.pages, 1):
        for a in pg.get("/Annots", []) or []:
            if a.get("/Subtype") != "/Link" or "/A" not in a or "/URI" not in a.A: continue
            x0, y0, x1, y1 = [float(v) for v in a.Rect]; s = 816 / 612
            assert 2 <= k <= N - 1, f"Issue {n}: a link on page {k} (cover or back cover)"
            links.append({"page": k - 1, "href": str(a.A.URI), "label": "",
                          "x": round(x0 * s), "y": round((792 - y1) * s), "w": round((x1 - x0) * s), "h": round((y1 - y0) * s)})
    entries[KEYS[n - 1]] = {"n": n, "title": str(name), "pageCount": N - 2, "links": links,
                            "kb": sum(os.path.getsize(f) for f in glob.glob(d + "-*.webp")) // 1024}
    print(f"Issue {n:02d} {KEYS[n-1]:<26} {N} PDF pages -> cover + p01-p{N-2:02d}, links {[(l['page'], l['href']) for l in links]}, {entries[KEYS[n-1]]['kb']} KB")

# the back cover: one file, after checking every issue's is the same picture
ref = backs[0]
worst = max(ImageChops.difference(ref, b).convert("L").getextrema()[1] for b in backs)
print("back covers: largest difference between issues", worst, "(of 255)")
ref.save(os.path.join(IMG, "issue-back.webp"), "WEBP", quality=84, method=6)
json.dump(entries, open(os.path.join(OUT, "flips.json"), "w"), indent=1)
total = sum(os.path.getsize(f) for f in glob.glob(IMG + "/*.webp"))
print(f"{len(glob.glob(IMG + '/**/*.webp', recursive=True))} pictures, {total / 2**20:.1f} MB")
