"""python3 -I test/lab/sung/refs.py: screams and one low Tuvan voice, into refs/voices (kept in the cache; measured, never played).

EMVD: Tailleur and others 2024, zenodo.org/records/17813678, CC BY 4.0. Tuvan: Bergevin and others 2020, zenodo.org/records/4966580, CC0.
Each file is asked for once; a server that names a time to wait is asked once more after it. What still does not come is left out and named.
"""
import csv, os, shutil, tarfile, time, urllib.error, urllib.request, zipfile

OUT = "refs/voices"
LONGEST = 900  # seconds waited at a server's word
os.makedirs(OUT, exist_ok=True)


def fetch(record, name):
    """The file's path, or None."""
    url, to = "https://zenodo.org/api/records/%s/files/%s/content" % (record, name), "/tmp/" + name
    for again in (False, True):
        try:
            with urllib.request.urlopen(url, timeout=120) as answer, open(to, "wb") as file:
                shutil.copyfileobj(answer, file)
            return to
        except urllib.error.HTTPError as error:
            wait = error.headers.get("Retry-After", "")
            if again or not wait.isdigit() or int(wait) > LONGEST:
                reason = error
                break
            time.sleep(int(wait))
        except OSError as error:
            reason = error
            break
    print("LEFT OUT: %s of record %s (%s)" % (name, record, reason))
    return None


def screams():
    table = fetch("17813678", "metadata_files.csv")
    archive = table and fetch("17813678", "audio.tar.xz")
    if not archive:
        return False
    kinds = {("BlackShriek", "High"), ("HardcoreScream", "High"), ("DeathGrowl", "Mid"), ("DeathGrowl", "Low")}
    want = {r["file_name"]: "%s-%s-%s" % (r["name"], int(r["singer_id"]), r["file_name"]) for r in csv.DictReader(open(table, encoding="utf8"))
            if (r["name"], r["range"]) in kinds and r["vowel"] in ("a", "i", "u") and r["authors_rank"] in ("1", "2")}
    with tarfile.open(archive) as tar:
        for member in tar:
            name = os.path.basename(member.name)
            if member.isfile() and name in want:
                open(os.path.join(OUT, want[name]), "wb").write(tar.extractfile(member).read())
    return True


def low():
    archive = fetch("4966580", "SoundboothRecordings.zip")
    if not archive:
        return False
    with zipfile.ZipFile(archive) as files:
        name = next(n for n in files.namelist() if os.path.basename(n) == "T4_1shortA.wav" and "MACOSX" not in n)
        open(OUT + "/tuvan-low.wav", "wb").write(files.read(name))
    return True


for name, get in (("screams", screams), ("low", low)):
    mark = "%s/%s.done" % (OUT, name)
    if not os.path.exists(mark) and get():
        open(mark, "w").close()
print(len(os.listdir(OUT)), "files in", OUT)
