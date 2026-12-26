"""Records the voice of the lessons, and proves that no word is cut off.

    python scripts/lessons/voice.py                  what is new or changed
    python scripts/lessons/voice.py errors --check   only listen to one again

It reads the lessons in data/lessons and writes public/lessons/<id>.mp3 and
data/lessons/times.json. Everything runs on this computer and is free.
See docs/specs/0006-lessons/index.md for the setup.

Why the start of a line can go missing, and what is done about it here:
- The voice engine trims silence, and takes soft first sounds with it. That is
  switched off.
- One file for each scene needs a moment to start. Here a lesson is one track,
  and the pictures follow its clock.
- Headphones wake up late. The track opens with a second of silence, and every
  line has quiet time before it, which is where the player starts again.
"""

import difflib
import functools
import hashlib
import json
import re
import subprocess
import sys
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[2]
TIMES = ROOT / "data/lessons/times.json"
TOOLS = Path.home() / ".cache" / "mechowarts-voice"
RATE = 24_000
THREADS = 6

LEAD_IN = 1.0
BETWEEN_LINES = 0.65
BETWEEN_SCENES = 1.3
LEAD_OUT = 1.0
# Kept around the sound of a line, so that soft edges stay.
EDGE = 0.12
LOUDEST = 0.89

# What the voice says wrong by itself, and the sounds to say instead. The words
# are patterns, so that "tin and lead" can differ from "the lead screw".
SOUNDS = {
    # Said letter by letter.
    r"EMF": "ˌiːˌɛmˈɛf",
    r"EMFs": "ˌiːˌɛmˈɛfs",
    r"LED": "ˌɛlˌiːdˈiː",
    r"LEDs": "ˌɛlˌiːdˈiːz",
    r"ADC": "ˌeɪdˌiːsˈiː",
    r"DAC": "dˌiːˌeɪsˈiː",
    r"AM": "ˌeɪˈɛm",
    r"PID": "pˌiːˌaɪdˈiː",
    r"PIV": "pˌiːˌaɪvˈiː",
    # A name of something, and not the small word: "minus a", "coil A".
    r"a(?=[,.;:?]| (?:is|gives|over|has|and|out|t|in place)\b)": "ˈeɪ",
    r"(?<=[a-z,] )A": "ˈeɪ",
    # Names of people.
    r"Bode": "bˈoʊdi",
    r"Cauchy": "kˈoʊʃi",
    r"Cauchy's": "kˈoʊʃiz",
    r"Cauchy-Riemann": "kˌoʊʃi ɹˈiːmɑːn",
    r"[Dd]'Alembert": "dˌæləmbˈɛɹ",
    r"[Dd]'Alembert's": "dˌæləmbˈɛɹz",
    r"Dirichlet": "dˌɪɹɪʃlˈeɪ",
    r"Fourier": "fˈʊɹieɪ",
    r"Kirchhoff": "kˈɜːkɔf",
    r"Kirchhoff's": "kˈɜːkɔfs",
    r"Laplace": "ləplˈɑːs",
    r"Laplace's": "ləplˈɑːsᵻz",
    r"Laurent": "lɔːɹˈɑːn",
    r"Laurent's": "lɔːɹˈɑːnz",
    r"Legendre": "ləʒˈɑːndɹə",
    r"Legendre's": "ləʒˈɑːndɹəz",
    r"Leibniz": "lˈaɪbnɪts",
    r"Liouville's": "lˈiːuːvˌɪlz",
    r"Moivre's": "mwˈɑːvɹəz",
    r"Poisson's": "pwɑːsˈoʊnz",
    r"Rodrigues": "ɹoʊdɹˈiːɡ",
    r"Rodrigues'": "ɹoʊdɹˈiːɡz",
    # Technical words.
    r"TIG": "tˈɪɡ",
    r"MIG": "mˈɪɡ",
    r"[Aa]xes": "ˈæksiːz",
    r"[Dd]emerits": "diːmˈɛɹɪts",
    r"[Kk]ilo": "kˈɪloʊ",
    r"[Pp]hasor": "fˈeɪzɚ",
    r"[Pp]hasors": "fˈeɪzɚz",
    r"[Pp]iezo": "piːˈeɪzoʊ",
    r"[Pp]iezoelectric": "piːˌeɪzoʊᵻlˈɛktɹɪk",
    r"powergui": "pˈaʊɚ ɡˈuːi",
    r"sinh": "ʃˈaɪn",
    r"[Tt]hermistor": "θɚmˈɪstɚ",
    r"[Tt]hermistors": "θɚmˈɪstɚz",
    r"[Uu]ltrasonic": "ˌʌltɹəsˈɑːnɪk",
    r"[Uu]ltrasound": "ˈʌltɹəsˌaʊnd",
    r"[Vv]enturi": "vɛntˈʊɹi",
    # One spelling, two words.
    r"(?<=tin and )lead": "lˈɛd",
    r"(?<=to )live": "lˈɪv",
    r"[Tt]ear": "tˈɛɹ",
    r"[Tt]ears": "tˈɛɹz",
    r"(?<=[Ss]o )separate|(?<=and )separate(?= it)": "sˈɛpɚɹˌeɪt",
    r"(?<!very )(?<!too )(?<!is )[Cc]lose(?= (?:it|the|and|your)\b)": "klˈoʊz",
}
# Stands in for such a word while the others are turned into sounds.
STAND_IN = "zubbick"
STAND_IN_SOUND = re.compile("[ˈˌ]?z[ˈˌ]?ʌbɪk")


def lines_of(lesson):
    return [line for scene in lesson["scenes"] for line in scene["lines"]]


def sound_hash(lesson):
    """Changes when a line is said differently, even with the same words."""
    said = [sounds_of(line["say"]) for line in lines_of(lesson)]
    return hashlib.sha256("\n".join(said).encode()).hexdigest()[:16]


def script_hash(lesson):
    """Changes when the words or the voice do. The tests compare it."""
    said = [lesson["voice"]["name"], str(lesson["voice"]["speed"])]
    said += [line["say"] for line in lines_of(lesson)]
    return hashlib.sha256("\n".join(said).encode()).hexdigest()[:16]


def sound_between(samples, floor=0.004):
    """Where the sound of a recording starts and ends, in samples."""
    loud = np.flatnonzero(np.abs(samples) > floor)
    if not len(loud):
        raise SystemExit("A line came out silent.")
    return loud[0], loud[-1] + 1


@functools.cache
def start_reader():
    from kokoro_onnx.tokenizer import Tokenizer

    return Tokenizer()


@functools.cache
def sounds_of(say):
    """The line as sounds, with the words of SOUNDS said right."""
    say = say.replace("’", "'")
    found = []
    for pattern, sound in SOUNDS.items():
        for match in re.finditer(rf"(?<![\w'-])(?:{pattern})(?![\w'-])", say):
            found.append((match.start(), match.end(), sound))
    text, at, sounds = "", 0, []
    for start, end, sound in sorted(found):
        if start < at:
            raise SystemExit(f"Two sounds for one word: {say}")
        text += say[at:start] + STAND_IN
        sounds.append(sound)
        at = end
    spoken = start_reader().phonemize(text + say[at:], "en-us")
    if len(STAND_IN_SOUND.findall(spoken)) != len(sounds):
        raise SystemExit(f"Can't place the sounds in: {say}")
    return STAND_IN_SOUND.sub(lambda _: sounds.pop(0), spoken)


@functools.cache
def start_engine():
    import onnxruntime
    from kokoro_onnx import Kokoro

    options = onnxruntime.SessionOptions()
    options.intra_op_num_threads = THREADS
    session = onnxruntime.InferenceSession(
        str(TOOLS / "kokoro-v1.0.onnx"), options, ["CPUExecutionProvider"]
    )
    return Kokoro.from_session(session, str(TOOLS / "voices-v1.0.bin"))


def record(lesson):
    """Every line on its own. One that was recorded before is used again."""
    voice = lesson["voice"]
    kept = TOOLS / "lines"
    kept.mkdir(exist_ok=True)
    edge = int(EDGE * RATE)
    for line in lines_of(lesson):
        sounds = sounds_of(line["say"])
        key = json.dumps([sounds, voice["name"], voice["speed"], EDGE])
        file = kept / (hashlib.sha256(key.encode()).hexdigest()[:24] + ".npy")
        if not file.exists():
            samples, rate = start_engine().create(
                sounds,
                voice=voice["name"],
                speed=voice["speed"],
                is_phonemes=True,
                trim=False,
            )
            assert rate == RATE
            samples = np.concatenate([np.zeros(edge), samples, np.zeros(edge)])
            start, end = sound_between(samples)
            np.save(file, samples[start - edge : end + edge].astype("<f4"))
        yield np.load(file)


def join(lesson, recordings):
    """One track, with quiet time before every line."""
    track, times, at = [], [], 0

    def add(samples):
        nonlocal at
        track.append(samples)
        at += len(samples)

    add(np.zeros(int(LEAD_IN * RATE)))
    recordings = iter(recordings)
    for number, scene in enumerate(lesson["scenes"]):
        for place, _ in enumerate(scene["lines"]):
            if place or number:
                gap = BETWEEN_LINES if place else BETWEEN_SCENES
                add(np.zeros(int(gap * RATE)))
            samples = next(recordings)
            start = at
            add(samples)
            times.append([round(start / RATE, 3), round(at / RATE, 3)])
    add(np.zeros(int(LEAD_OUT * RATE)))
    track = np.concatenate(track)
    return track * (LOUDEST / np.abs(track).max()), times


def ffmpeg(*args, **more):
    import imageio_ffmpeg

    command = [imageio_ffmpeg.get_ffmpeg_exe(), "-hide_banner", "-loglevel", "error"]
    return subprocess.run([*command, *args], check=True, **more)


def write_mp3(track, path):
    # Speech stays clear at 32 kbit/s, every browser plays it, and a constant
    # rate makes jumping to a line exact.
    path.parent.mkdir(parents=True, exist_ok=True)
    ffmpeg(
        *["-y", "-f", "f32le", "-ar", str(RATE), "-ac", "1", "-i", "-"],
        *["-codec:a", "libmp3lame", "-b:a", "32k", str(path)],
        input=track.astype("<f4").tobytes(),
    )


def read_mp3(path, rate):
    out = ffmpeg(
        *["-i", str(path), "-f", "f32le", "-ar", str(rate), "-ac", "1", "-"],
        stdout=subprocess.PIPE,
    ).stdout
    return np.frombuffer(out, "<f4")


SMALL = (
    "zero one two three four five six seven eight nine ten eleven twelve thirteen "
    "fourteen fifteen sixteen seventeen eighteen nineteen"
).split()
TENS = "twenty thirty forty fifty sixty seventy eighty ninety".split()


def spell(number):
    """660 as "sixhundredsixty", the way it is said."""
    if number < 20:
        return SMALL[number]
    if number < 100:
        return TENS[number // 10 - 2] + (SMALL[number % 10] if number % 10 else "")
    for size, name in ((1_000_000, "million"), (1000, "thousand"), (100, "hundred")):
        if number >= size:
            rest = number % size
            return spell(number // size) + name + (spell(rest) if rest else "")


def words(text):
    # "V two" and "V2", or "op amp" and "op-amp", are the same to a listener.
    text = text.lower().replace("n't", "nt").replace("metre", "meter")
    text = re.sub(r"(?<=\d),(?=\d{3})", "", text)
    text = re.sub(r"(?<=\d)\.(?=\d)", " point ", text)
    text = text.replace("%", " percent ").replace("°", " degrees ")
    text = re.sub(r"[^a-z0-9]", " ", text)
    text = re.sub(r"(?<=[a-z])(?=\d)|(?<=\d)(?=[a-z])", " ", text)
    return "".join(
        spell(int(word)) if word.isdigit() and len(word) < 9 else word
        for word in text.split()
    )


@functools.cache
def start_listener():
    from faster_whisper import WhisperModel

    return WhisperModel(
        "base.en",
        compute_type="int8",
        cpu_threads=THREADS,
        download_root=str(TOOLS / "listener"),
    )


def alike(line, found):
    """How much of a line was heard, and whether that is enough."""
    want, got = words(line["say"]), words(found)

    def same(a, b):
        return difflib.SequenceMatcher(None, a, b, autojunk=False).ratio()

    # Whisper spells some words its own way, so the ends may differ a little.
    ends = same(want[:8], got[:8]), same(want[-8:], got[-8:])
    return same(want, got), same(want, got) >= 0.8 and min(ends) >= 0.7


def check(lesson, times, path):
    """Listens to the finished file, line by line, as a student would hear it."""
    listener = start_listener()
    rate = 16_000
    heard = read_mp3(path, rate)
    # All of it at once is quick. A line that sounds odd is heard alone after.
    parts, _ = listener.transcribe(
        heard,
        language="en",
        beam_size=1,
        word_timestamps=True,
        condition_on_previous_text=False,
    )
    said = [word for part in parts for word in part.words]
    problems, quiet_until = [], 0.0
    for number, (line, (start_at, end_at)) in enumerate(
        zip(lines_of(lesson), times), 1
    ):
        before = heard[int((start_at - 0.4) * rate) : int(start_at * rate)]
        if start_at - quiet_until < 0.6 or np.abs(before).max() > 0.02:
            problems.append(f"line {number} has no quiet time before it")
        quiet_until = end_at

        # The sound has to begin after the start, or its first part is missing.
        edge = heard[int(start_at * rate) : int((start_at + 0.03) * rate)]
        if np.abs(edge).max() > 0.05:
            problems.append(f"line {number} starts in the middle of a sound")

        found = "".join(
            word.word
            for word in said
            if start_at - 0.4 < (word.start + word.end) / 2 < end_at + 0.4
        ).strip()
        share, ok = alike(line, found)
        if not ok:
            # From where the player starts a line, to just before the next one.
            clip = heard[int((start_at - 0.5) * rate) : int((end_at + 0.3) * rate)]
            alone, _ = listener.transcribe(clip, language="en", beam_size=5)
            found = " ".join(part.text for part in alone).strip()
            share, ok = alike(line, found)
        print(f"  {'ok ' if ok else 'BAD'} {share:4.0%}  {found}")
        if not ok:
            problems.append(f"line {number}: wanted “{line['say']}”, heard “{found}”")
    return problems


def lessons():
    said = subprocess.run(
        ["node", str(ROOT / "scripts/lessons/words.mjs")],
        check=True,
        capture_output=True,
        encoding="utf-8",
    )
    return {lesson["id"]: lesson for lesson in json.loads(said.stdout)}


def saved_times():
    return json.loads(TIMES.read_text("utf-8")) if TIMES.exists() else {}


def main():
    sys.stdout.reconfigure(encoding="utf-8", line_buffering=True)
    names = [name for name in sys.argv[1:] if not name.startswith("--")]
    only_check = "--check" in sys.argv
    every, known = lessons(), saved_times()
    if not names:
        names = [
            name
            for name, lesson in every.items()
            if known.get(name, {}).get("script") != script_hash(lesson)
            or known[name].get("sounds") != sound_hash(lesson)
        ]
    bad = []
    for name in names:
        lesson, mp3 = every[name], ROOT / f"public/lessons/{name}.mp3"
        print(name)
        if not only_check:
            track, times = join(lesson, record(lesson))
            write_mp3(track, mp3)
            # Read again: another lesson may have been added in the meantime.
            known = saved_times()
            known[name] = {
                "script": script_hash(lesson),
                "sounds": sound_hash(lesson),
                "seconds": round(len(track) / RATE, 3),
                "lines": times,
            }
            order = [one for one in every if one in known]
            rows = [f'  "{one}": {json.dumps(known[one])}' for one in order]
            TIMES.write_text("{\n" + ",\n".join(rows) + "\n}\n", "utf-8")
            size = mp3.stat().st_size / 1024
            print(f"  {known[name]['seconds']:.0f} seconds, {size:.0f} KB")
        bad += [f"{name}, {one}" for one in check(lesson, known[name]["lines"], mp3)]
    if bad:
        raise SystemExit("\n".join(["Not good yet:", *bad]))
    print("Every line can be heard from its first word to its last.")


if __name__ == "__main__":
    main()
