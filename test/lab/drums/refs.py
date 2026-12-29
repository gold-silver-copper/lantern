# python3 test/lab/drums/refs.py: fetches what test/like/drums*.js are held against
# into refs/ (measured only, never kept in the repository). VSCO 2 is fetched by
# test/like.js itself. VCSL (CC0) and Iowa (free for any use) come file by file;
# of the DrumGizmo kits (CC BY 4.0) only the strokes named, out of their archives,
# into $DRUMGIZMO.
import io, os, re, sys, time, urllib.error, urllib.parse, urllib.request, zipfile

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, "..", "..", "..")
TEXT = "".join(open(os.path.join(ROOT, "test", "like", f)).read() for f in ("drums.js", "drums-held.js"))
VCSL = "https://raw.githubusercontent.com/sgossner/VCSL/master/"
IOWA = "https://theremin.music.uiowa.edu/sound files/"
OLD, NEW = IOWA + "MIS/Percussion/", IOWA + "MIS Pitches - 2014/Percussion/Cymbals/"
WHERE = [("orchcrash", NEW + "Crash Cymbals/"), ("hihat", NEW + "Hihat/"), ("tamtam", OLD + "gongs & tamtams/"), ("tambourine", OLD + "tambourines/"),
         ("triangle", OLD + "hand percussion/triangles/"), ("stick", OLD + "cymbals/suspended cymbals/stick/")]
KITS = {"crocell": "CrocellKit/CrocellKit1_1.zip", "muldjord": "MuldjordKit/MuldjordKit3.zip", "shitty": "ShittyKit/ShittyKit1_2.zip", "snare_pos": "snare-position.zip"}
missing = []


def get(url, start=None, end=None):
    """One at a time and not in haste; who is told to wait does so, once."""
    ask = urllib.request.Request(urllib.parse.quote(url, safe=":/"), headers={} if start is None else {"Range": f"bytes={start}-{end}"})
    time.sleep(0.3)
    try:
        return urllib.request.urlopen(ask, timeout=60)
    except urllib.error.HTTPError as wrong:
        if wrong.code != 429:
            raise
        said = wrong.headers.get("Retry-After") or ""
        time.sleep(min(120, int(said) if said.isdigit() else 60))
        return urllib.request.urlopen(ask, timeout=60)


def save(path, *urls):
    if os.path.exists(path):
        return
    os.makedirs(os.path.dirname(path), exist_ok=True)
    for url in urls:
        try:
            data = get(url).read()
        except OSError:
            continue
        with open(path, "wb") as out:
            out.write(data)
        return
    missing.append(path)


class Far(io.RawIOBase):
    """An archive read where it lies, a stretch at a time."""

    def __init__(self, url):
        self.url, self.at = url, 0
        with get(url, 0, 0) as answer:
            self.size = int(answer.headers["Content-Range"].split("/")[1])

    def seekable(self):
        return True

    def readable(self):
        return True

    def tell(self):
        return self.at

    def seek(self, to, whence=0):
        self.at = to + (0, self.at, self.size)[whence]
        return self.at

    def readinto(self, into):
        end = min(self.size, self.at + len(into))
        if end <= self.at:
            return 0
        data = get(self.url, self.at, end - 1).read()
        into[: len(data)] = data
        self.at += len(data)
        return len(data)


for prefix, name in sorted(set(re.findall(r'\b([CS]) \+ "([^"]+\.wav)"', TEXT))):
    path = ("Snare Drum, " if prefix == "S" else "") + name
    save(os.path.join(ROOT, "refs", "vcsl", "drums", path), VCSL + "Membranophones/Struck Membranophones/" + path, VCSL + "Idiophones/Struck Idiophones/" + path)
for name in sorted(set(re.findall(r'\bI \+ "([^"]+)"', TEXT))):
    save(os.path.join(ROOT, "refs", "iowa", "drums", name), next(at for word, at in WHERE if word in name) + name)
strokes = sorted(set(re.findall(r'\bkit\("(\w+)", "([^"]+)"\)', TEXT)))
for kit, archive in KITS.items():
    want = {file for k, file in strokes if k == kit and not os.path.exists(os.path.join(ROOT, "refs", "kits", f"{kit}-{file}"))}
    if not want:
        continue
    folder = os.path.join(os.environ["DRUMGIZMO"], kit)
    os.makedirs(folder, exist_ok=True)
    try:
        with zipfile.ZipFile(io.BufferedReader(Far("https://drumgizmo.org/kits/" + archive), 1 << 20)) as z:
            for entry in z.namelist():
                name = entry.split("/")[-1]
                if name in want:
                    with open(os.path.join(folder, name), "wb") as out:
                        out.write(z.read(entry))
                    want.discard(name)
    except (OSError, KeyError, TypeError, zipfile.BadZipFile) as wrong:
        print(kit, "is out of reach:", wrong)
    missing += [f"{kit}/{name}" for name in sorted(want)]
print("missing:", *(missing or ["nothing"]), sep="\n  ")
sys.exit(1 if missing else 0)
