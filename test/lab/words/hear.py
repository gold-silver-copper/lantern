"""hear.py MODEL DIR...: what a speech recogniser (Whisper, MIT) makes of the words say.js has said. It is no person.

Of forty short words it says how likely each is; that is set against how likely it finds the same word on the average over
all the other sounds, for it likes some words better whatever it hears. `right`: the word is the first of forty (by chance:
one time in forty). `plain`: the same without that. `open`: what it writes down when it may write anything. Beside them the
same places without their consonants, noise, and, to know the listener itself, a speaking machine (espeak-ng) that says them.
"""
import collections, json, math, os, random, re, struct, subprocess, sys, wave

import torch
import whisper

WORDS = "stay sleep no down three two who me remember yes amen come one go bass on what fire drop low".split()
LIST = WORDS + "the and you that it was for are with he they at be this have but not we all see".split()
SAME = {"no": ["know"], "two": ["to", "too"], "one": ["won"], "bass": ["base"], "for": ["four"], "be": ["bee"], "see": ["sea"], "are": ["our"], "low": ["lo"], "amen": ["ah men"]}
MODEL, DIRS = sys.argv[1], sys.argv[2:]
torch.set_num_threads(os.cpu_count())
model = whisper.load_model(MODEL, device="cpu", download_root="refs/whisper")
tokens = whisper.tokenizer.get_tokenizer(model.is_multilingual, language="en", task="transcribe")
START = tuple(tokens.sot_sequence_including_notimestamps)
SPELT = {word: {tuple(tokens.encode(space + form)) for x in [word, *SAME.get(word, [])] for form in (x, x.capitalize()) for space in ("", " ")} for word in LIST}


@torch.no_grad()
def listen(path):
    """How likely each word is (log), and what it writes down."""
    mel = whisper.log_mel_spectrogram(whisper.pad_or_trim(whisper.load_audio(path)), n_mels=model.dims.n_mels)
    heard, seen = model.encoder(mel[None]), {}

    def after(prefix):
        if prefix not in seen:
            seen[prefix] = model.decoder(torch.tensor([START + prefix]), heard)[0, -1].log_softmax(-1)
        return seen[prefix]

    likely = {word: float(torch.logsumexp(torch.tensor([sum(float(after(t[:i])[t[i]]) for i in range(len(t))) for t in forms]), 0)) for word, forms in SPELT.items()}
    text = whisper.decode(model, mel, whisper.DecodingOptions(language="en", without_timestamps=True, fp16=False)).text
    return likely, text


def written(path, samples):
    with wave.open(path, "wb") as out:
        out.setnchannels(1); out.setsampwidth(2); out.setframerate(16000)
        out.writeframes(b"".join(struct.pack("<h", int(max(-1, min(1, x)) * 32000)) for x in samples))


def controls():
    chance = random.Random(1)
    os.makedirs("/tmp/controls", exist_ok=True)
    for i in range(20):
        path, low = "/tmp/controls/noise-%d.wav" % i, 0.0
        samples = []
        for _ in range(16000 * 2):
            low += (chance.uniform(-1, 1) - low) * (0.08 + 0.04 * (i % 5))
            samples.append(low)
        written(path, samples)
        yield {"file": path, "word": None, "place": "noise", "set": "noise", "bare": False}
    for word in WORDS:
        for k, voice in enumerate(("en-us", "en-gb", "en-us+f3", "en-gb+m3")):
            path = "/tmp/controls/%s-%d.wav" % (word, k)
            subprocess.run(["espeak-ng", "-v", voice, "-s", "110", "-w", path, word], check=True)
            yield {"file": path, "word": word, "place": "a speaking machine", "set": "spoken", "bare": False}


sounds = list(controls()) + [{**x, "set": os.path.basename(d)} for d in DIRS for x in json.load(open(d + "/list.json"))]
for x in sounds:
    x["likely"], x["text"] = listen(x["file"])
liked = {}
for word in LIST:
    others = [x["likely"][word] for x in sounds if x["word"] != word]
    liked[word] = sum(others) / len(others)
for x in sounds:
    x["first"] = max(LIST, key=lambda w: x["likely"][w] - liked[w])
    x["plain"] = max(LIST, key=lambda w: x["likely"][w])
clean = lambda text: re.sub(r"[^a-z ]", "", text.lower()).strip()
says_it = lambda x: any(form in clean(x["text"]).split() or form == clean(x["text"]) for form in [x["word"], *SAME.get(x["word"], [])])

groups = collections.OrderedDict()
for x in sounds:
    if x["word"]:
        groups.setdefault((x["word"], x["place"], x["set"], x["bare"]), []).append(x)
print("%s, forty words\n%-9s %-26s %-8s %7s %7s %7s   what it takes it for; what it writes" % (MODEL, "", "", "", "right", "plain", "open"))
for (word, place, name, bare), all_ in groups.items():
    share = lambda f: "%d of %d" % (sum(map(f, all_)), len(all_))
    taken = ", ".join("%s %d" % p for p in collections.Counter(x["first"] for x in all_).most_common(4))
    wrote = " / ".join(t[:24] or "-" for t, _ in collections.Counter(clean(x["text"]) for x in all_).most_common(3))
    print("%-9s %-26s %-8s %7s %7s %7s   %s; %s" % (word, place, "vowels" if bare else name, share(lambda x: x["first"] == word), share(lambda x: x["plain"] == word), share(says_it), taken, wrote))
print("noise is taken for:", ", ".join("%s %d" % p for p in collections.Counter(x["first"] for x in sounds if x["set"] == "noise").most_common(6)))
for name in dict.fromkeys(x["set"] for x in sounds if x["word"]):
    for bare in (False, True):
        part = [x for x in sounds if x["set"] == name and x["word"] and x["bare"] == bare]
        if part:
            print("%-8s %-9s right %2.0f%%, plain %2.0f%%, open %2.0f%% of %d" % (name, "vowels" if bare else "words", *(100 * sum(map(f, part)) / len(part) for f in (lambda x: x["first"] == x["word"], lambda x: x["plain"] == x["word"], says_it)), len(part)))
os.makedirs("out", exist_ok=True)
json.dump([{k: v for k, v in x.items() if k != "likely"} for x in sounds], open("out/heard-%s.json" % MODEL, "w"))
