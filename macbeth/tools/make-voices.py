"""Records every line from the play that somebody speaks, as MP3s in audio/, and writes js/voices.js.

Setup, once:
  pip install kokoro-onnx soundfile
  Download kokoro-v1.0.onnx and voices-v1.0.bin from
  https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0
Run from this folder, macbeth/ (needs ffmpeg):
  python tools/make-voices.py MODEL_FOLDER          records only lines that are new or changed
  python tools/make-voices.py MODEL_FOLDER --all    records everything again

The accent: Kokoro has no Scottish voice. English is turned into phonetic symbols, some sounds are swapped for the
ones a Scottish speaker tends to use (see accent below), and Kokoro's British and American voices say the result.
"""
import hashlib, json, re, subprocess, sys, tempfile
from pathlib import Path
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
# voice blend, speed, pitch (1 = as recorded, below 1 = deeper)
CAST = {
    'macbeth':   ({'bm_george': .60, 'am_onyx': .40}, .88, .93),
    'lady':      ({'bf_emma': .65, 'bf_isabella': .35}, .90, .97),
    'macduff':   ({'bm_lewis': .70, 'am_fenrir': .30}, .92, .95),
    'banquo':    ({'bm_daniel': .60, 'am_michael': .40}, .90, .95),
    'porter':    ({'am_santa': .55, 'bm_lewis': .45}, .94, .98),
    'lennox':    ({'bm_fable': .70, 'am_puck': .30}, .96, 1.06),
    'ross':      ({'bm_daniel': .45, 'am_eric': .55}, .93, 1.00),
    'oldman':    ({'bm_george': .55, 'am_santa': .45}, .80, 1.02),
    'duncan':    ({'bm_george': .75, 'bm_lewis': .25}, .84, .98),
    'malcolm':   ({'bm_fable': .55, 'am_liam': .45}, .94, 1.02),
    'donalbain': ({'am_puck': .55, 'bm_fable': .45}, .96, 1.07),
    'w1':        ({'bf_alice': .60, 'af_nicole': .40}, .78, .88),
    'w2':        ({'bf_lily': .55, 'af_nicole': .45}, .78, .82),
    'w3':        ({'bf_isabella': .50, 'af_nicole': .50}, .76, .94),
    'doctor':    ({'bm_lewis': .50, 'am_adam': .50}, .90, 1.00),
    'messenger': ({'am_liam': .60, 'bm_fable': .40}, .98, 1.02),
}
# the same person under another name in the story
ALIAS = {'voice1': 'macbeth', 'king': 'macbeth', 'sword': 'macbeth', 'voice2': 'lady', 'sleeper': 'lady', 'armed': 'macduff', 'newking': 'malcolm'}
SAY = {'th’ innocent': 'the innocent', 'th’ one': 'the one', 'th’ milk': 'the milk', 'th’ dark': 'the dark', 'th’ air': 'the air', 'th’ clock': 'the clock', 'th’ expectation': 'the expectation', 'th’ building': 'the building', 'th’ unguarded': 'the unguarded', 'th’ charmèd': 'the charmed', 'o’ the': 'of the', 'i’ the': 'in the',
       'temp’rate': 'temperate', 'tow’ring': 'towering', 'perfect’st': 'perfectest', 'off’rings': 'offerings', 'o’erleap': 'orleap', 'Weïrd': 'weird', 'charmèd': 'charmed', 'blessèd': 'blessed', 'under ’t': 'under it', 'done ’t': 'done it', 'do ’t': 'do it', 'for ’t': 'for it', 'marshal’st': 'marshallst', 'play’dst': 'playdst', '“': '', '”': '', '’': "'"}

def lines():
    src = (ROOT / 'js/story.js').read_text()
    found = re.findall(r"P\('(\w+)', '([^']+)', '[\d.]+'\)", src) + re.findall(r"play: \['(\w+)', '([^']+)', '[\d.]+'\]", src)
    found += [('porter', t) for t in re.findall(r"P\('porter', [^?)]+\) \? '([^']+)' : '", src)] + [('porter', t) for t in re.findall(r" : '(Knock[^']+)', '2.3'", src)]
    found += [(w, t) for t, w in re.findall(r"^    \['\w+', '([^']+)', '(w\d)'\]", src, re.M)] + [('w1', t) for t in re.findall(r"chant: \['([^']+)'", src)]
    return sorted({(ALIAS.get(w, w), re.sub(r'\{([^|}]+)\|[^}]+\}', r'\1', t)) for w, t in found})

def accent(p):
    p = p.replace('ɾ', 't')                                     # butter: a clear t, before the tapped r goes in
    p = re.sub(r'(?<!\S)([ˈˌ]?)w(?=[ʌɪɛaæ])', r'\1w', p)
    for a, b in [('ɚ', 'əɹ'), ('ɜːɹ', 'ɛɹ'), ('ɜː', 'ɛɹ'), ('ɑːɹ', 'aɹ'), ('ɔːɹ', 'oɹ'), ('oːɹ', 'oɹ'), ('ɑː', 'ɔ'), ('oʊ', 'oː'), ('eɪ', 'eː'),
                 ('aɪ', 'ʌi'), ('aʊ', 'ʌu'), ('ʊ', 'u'), ('uː', 'u'), ('æ', 'a')]:
        p = p.replace(a, b)
    p = re.sub(r'(?<!\S)([ˈˌ]?)ɹ', r'\1r', p)                  # rolled at the start of a word
    p = re.sub(r'(?<=[θðtdkɡpbf])ɹ', 'r', p)                    # and after a consonant
    p = p.replace('kˈɔːdəɹ', 'kˈɔːdɔɹ')                        # Cawdor
    return re.sub(r'ɹ(?=[ˈˌ]?[aeiouəɛɪɔʌ])', 'ɾ', p)            # tapped between vowels

def main():
    from kokoro_onnx import Kokoro
    import soundfile as sf
    folder = Path(sys.argv[1]); redo = '--all' in sys.argv
    k = Kokoro(str(folder / 'kokoro-v1.0.onnx'), str(folder / 'voices-v1.0.bin'))
    out = ROOT / 'audio'; out.mkdir(exist_ok=True); index = {}
    for who, text in lines():
        name = f'{who}-{hashlib.sha1(text.encode()).hexdigest()[:8]}'; index[f'{who}|{text}'] = name
        mp3 = out / f'{name}.mp3'
        if mp3.exists() and not redo: continue
        say = text
        for a, b in SAY.items(): say = say.replace(a, b)
        blend, speed, pitch = CAST[who]
        ph = accent(k.tokenizer.phonemize(say, 'en-us'))
        style = sum(k.get_voice_style(v) * w for v, w in blend.items()).astype(np.float32)
        audio, rate = k.create(ph, voice=style, speed=speed / pitch, is_phonemes=True)
        with tempfile.NamedTemporaryFile(suffix='.wav') as t:
            sf.write(t.name, audio, rate)
            fx = f'asetrate={int(rate * pitch)},aresample=24000,highpass=f=70,aecho=0.9:0.5:38|61:0.10|0.06,loudnorm=I=-17:TP=-2,aresample=24000'
            subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', t.name, '-af', fx, '-ac', '1', '-c:a', 'libmp3lame', '-b:a', '48k', '-map_metadata', '-1', str(mp3)], check=True)
        print(f'{name}  {len(audio) / rate:.1f}s  {ph}', flush=True)
    for old in out.glob('*.mp3'):
        if old.stem not in index.values(): old.unlink()
    (ROOT / 'js/voices.js').write_text('// Made by tools/make-voices.py. Speaker and line, then the file in audio/.\nexport const VOICES = ' + json.dumps(index, ensure_ascii=False, indent=1) + ';\n')

if __name__ == '__main__': main()
