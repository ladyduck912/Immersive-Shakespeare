"""Records every line from the play that a character speaks, as MP3s in audio/, and writes js/voices.js.

Setup, once:
  pip install kokoro-onnx soundfile
  Download kokoro-v1.0.onnx and voices-v1.0.bin from
  https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0
Run from the project folder (needs ffmpeg):
  python tools/make-voices.py MODEL_FOLDER          records only lines that are new or changed
  python tools/make-voices.py MODEL_FOLDER --all    records everything again

The accent: English is turned into phonetic symbols, some sounds are swapped for the ones an Italian
speaker tends to use (see accent below), and Kokoro's Italian voices say the result.
"""
import hashlib, json, re, subprocess, sys, tempfile
from pathlib import Path
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
# voice blend, speed, pitch (1 = as recorded, below 1 = deeper). Every blend is mostly an Italian voice.
CAST = {
    'prince':    ({'im_nicola': .65, 'bm_george': .35}, .88, .94),
    'friar':     ({'im_nicola': .60, 'bm_lewis': .40}, .84, .90),
    'balthasar': ({'im_nicola': .70, 'am_puck': .30}, .95, 1.05),
    'john':      ({'im_nicola': .60, 'am_onyx': .40}, .92, .97),
    'nurse':     ({'if_sara': .65, 'bf_isabella': .35}, .88, .91),
    'juliet':    ({'if_sara': .75, 'af_heart': .25}, .90, 1.05),
    'romeo':     ({'im_nicola': .75, 'am_fenrir': .25}, .90, 1.02),
    'paris':     ({'im_nicola': .65, 'bm_fable': .35}, .90, 1.03),
    'watch':     ({'im_nicola': .70, 'am_michael': .30}, .96, .98),
    'watch3':    ({'im_nicola': .65, 'am_eric': .35}, .97, 1.02),
    'capulet':   ({'im_nicola': .60, 'bm_daniel': .40}, .86, .92),
    'montague':  ({'im_nicola': .60, 'am_adam': .40}, .86, .89),
    'lady':      ({'if_sara': .60, 'bf_emma': .40}, .88, .97),
    'benvolio':  ({'im_nicola': .70, 'bm_daniel': .30}, .94, 1.02),
    'mercutio':  ({'im_nicola': .65, 'am_michael': .35}, 1.0, 1.05),
    'tybalt':    ({'im_nicola': .65, 'am_onyx': .35}, .95, .95),
    'chorus':    ({'im_nicola': .55, 'if_sara': .45}, .86, .97),
}
SAY = {'juicèd': 'juiced', 'o’erperch': 'orperch', 'check’ring': 'checkering', 'th’ inconstant': 'the inconstant', '“': '', '”': '', '’': "'", '…': '.'}

def lines():
    src = (ROOT / 'js/story.js').read_text() + (ROOT / 'js/main.js').read_text()
    found = re.findall(r"P\('(\w+)', '([^']+)', '[^']+'\)", src) + re.findall(r"play: \['(\w+)', '([^']+)', '[^']+'\]", src)
    found += re.findall(r"who: '(\w+)', t: '([^']+)', ref:", src)
    found += [('friar', t) for t in re.findall(r"^  \['(?:poppy|still|lily|dawn)', '([^']+)'\]", src, re.M)]
    found += [('benvolio', t) for t in re.findall(r"^    \['(?:fair|tilt|between|under|revenge)', '([^']+)'\]", src, re.M)]
    return sorted({(w, re.sub(r'\{([^|}]+)\|[^}]+\}', r'\1', t)) for w, t in found if w in CAST})

def accent(p):
    p = re.sub(r'(?<!\S)ð(?=[ˈˌ]?(?:iː|aɪ|aʊ)(?:n|lf)?(?:[\s,.!?]|$))', 'Ð', p)  # keep the th of thee, thy and thou, or they turn into "dee"
    p = p.replace('ɾ', 't')                                     # butter: a clear t
    for a, b in [('ɚ', 'er'), ('ɜːɹ', 'ɛr'), ('ɜː', 'ɛr'), ('ɑːɹ', 'ar'), ('ɔːɹ', 'or'), ('oːɹ', 'or'), ('ɑː', 'ɔ'), ('oʊ', 'o'), ('eɪ', 'ei'),
                 ('aɪ', 'ai'), ('aʊ', 'au'), ('ɔɪ', 'oi'), ('ɪ', 'i'), ('ᵻ', 'i'), ('ʊ', 'u'), ('æ', 'a'), ('ʌ', 'a'), ('ɐ', 'a'),
                 ('ð', 'd'), ('ɹ', 'r')]:                       # th in "death" and h are kept, so the words stay clear
        p = p.replace(a, b)
    p = p.replace('Ð', 'ð').replace('wˈo', 'wˈou').replace('rr', 'r').replace('rˈomiˌo', 'romˈɛo')         # Romeo as an Italian says it
    for a, b in [('av', 'ɔv'), ('fram', 'from'), ('waz', 'wɔz')]:
        p = re.sub(rf'(?<![^\s]){a}(?![^\s,.])', b, p)
    return p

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
