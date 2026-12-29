"""python3 -I test/lab/sung/refs.py: real screams and one low Tuvan voice, into refs/voices (kept in the cache; measured, never played).

EMVD (Tailleur and others 2024, CC BY 4.0), VIVAE (Holz and others 2022, CC BY-NC 4.0), Bergevin and others 2020 (CC0).
"""
import csv, os, re, shutil, tarfile, urllib.request, zipfile

OUT = "refs/voices"
ZENODO = "https://zenodo.org/api/records/%s/files/%s/content"
os.makedirs(OUT, exist_ok=True)


def fetch(record, name, to):
    with urllib.request.urlopen(ZENODO % (record, name), timeout=120) as answer, open(to, "wb") as file:
        shutil.copyfileobj(answer, file)


def screams():
    fetch("17813678", "metadata_files.csv", "/tmp/files.csv")
    kinds = {("BlackShriek", "High"), ("HardcoreScream", "High"), ("DeathGrowl", "Mid"), ("DeathGrowl", "Low")}
    want = {r["file_name"]: "%s-%s-%s" % (r["name"], int(r["singer_id"]), r["file_name"]) for r in csv.DictReader(open("/tmp/files.csv", encoding="utf8"))
            if (r["name"], r["range"]) in kinds and r["vowel"] in "aiu" and r["authors_rank"] in "12"}
    fetch("17813678", "audio.tar.xz", "/tmp/audio.tar.xz")
    with tarfile.open("/tmp/audio.tar.xz") as tar:
        for member in tar:
            name = os.path.basename(member.name)
            if member.isfile() and name in want:
                open(os.path.join(OUT, want[name]), "wb").write(tar.extractfile(member).read())
    fetch("4066235", "VIVAE.zip", "/tmp/vivae.zip")
    with zipfile.ZipFile("/tmp/vivae.zip") as archive:
        for entry in archive.infolist():
            m = re.match(r"S(\d+)_(anger|pain)_(strong|peak)_(\d+)\.wav$", os.path.basename(entry.filename))
            if m and "MACOSX" not in entry.filename and int(m[4]) % 2:
                open(os.path.join(OUT, "cry-%d-%s-%s-%s.wav" % (int(m[1]), m[2], m[3], m[4])), "wb").write(archive.read(entry))


def low():
    fetch("4966580", "SoundboothRecordings.zip", "/tmp/tuvan.zip")
    with zipfile.ZipFile("/tmp/tuvan.zip") as archive:
        for entry in archive.infolist():
            if os.path.basename(entry.filename) == "T4_1shortA.wav" and "MACOSX" not in entry.filename:
                open(os.path.join(OUT, "tuvan-low.wav"), "wb").write(archive.read(entry))


if not os.path.exists(OUT + "/done"):
    screams()
    low()
    open(OUT + "/done", "w").close()
print(len(os.listdir(OUT)), "files")
