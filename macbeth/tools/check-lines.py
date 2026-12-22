"""Checks every line from the play in js/story.js against a full text of Macbeth.

  python tools/check-lines.py macbeth.xml

The XML is Jon Bosak's public-domain edition, for example from the NLTK "shakespeare" corpus. Spelling and punctuation
differ between editions, so only the words are compared. A line may leave words out, but it must keep the play's words in order.
"""
import re, sys, unicodedata
import xml.etree.ElementTree as ET
from pathlib import Path

NAMES = {'w1': 'First Witch', 'w2': 'Second Witch', 'w3': 'Third Witch', 'lady': 'LADY MACBETH', 'voice1': 'MACBETH', 'voice2': 'LADY MACBETH', 'sleeper': 'LADY MACBETH', 'king': 'MACBETH',
         'sword': 'MACBETH', 'armed': 'MACDUFF', 'newking': 'MALCOLM', 'oldman': 'Old Man', 'porter': 'Porter', 'doctor': 'Doctor', 'messenger': 'Messenger'}
SAME = {'color': 'colour', 'colors': 'colours', 'favors': 'favours', 'honor': 'honour', 'clamor': 'clamour', 'clamored': 'clamourd', 'traveling': 'travelling', 'tonight': 'to-night', 'tomorrow': 'to-morrow', 'counseled': 'counselld',
        'hurly-burlys': 'hurlyburlys', 'whereabouts': 'whereabout', 'bosom': 'bosom', 'perfectst': 'perfectest', 'digged': 'diggd', 'slivered': 'silverd', 'hellhound': 'hell-hound', 'showed': 'showd', 'abed': 'a-bed', 'stoln': 'stoln', 'temprate': 'temperate',
        'anywhere': 'any where', 'alarumed': 'alarumd', 'marshalst': 'marshallst', 'goodnight': 'good-night', 'towards': 'towards', 'smells': 'smells', 'chamberlains': 'chamberlains', 'pretense': 'pretence', 'toward': 'toward', 'oer': 'oer', 'halfworld': 'halfworld', 'half-world': 'halfworld', 'offrings': 'offerings', 'towring': 'towering', 'weird': 'weird', 'playedst': 'playdst'}

def words(t):
    t = re.sub(r'\{([^|}]+)\|[^}]+\}', r'\1', t).replace('—', ' ').replace('--', ' ')
    t = ''.join(c for c in unicodedata.normalize('NFD', t) if not unicodedata.combining(c)).lower()
    t = re.sub(r"\bth['’] ", 'the ', t); t = re.sub(r"\bi['’] the\b", 'in the', t); t = re.sub(r"\bo['’] the\b", 'of the', t)
    t = re.sub(r" (['’][ts])\b", r"\1", t).replace('alarum bell', 'alarum-bell')
    out = []
    for w in re.findall(r"[a-z’'\-]+", t):
        w = re.sub(r"[’']", '', w).strip('-'); w = SAME.get(w, w); w = re.sub(r'-', '', w); w = re.sub(r'(?<=[a-z]{2})ed$', 'd', w)
        out += w.split()
    return out

def main():
    root = ET.parse(sys.argv[1]).getroot(); said = {}
    for a, act in enumerate(root.findall('ACT'), 1):
        for s, scene in enumerate(act.findall('SCENE'), 1):
            for sp in scene.findall('SPEECH'):
                text = ' '.join(re.sub(r'^\s*Aside( to [A-Z]+)?\s*', '', ''.join(l.itertext())) for l in sp.findall('LINE'))
                for name in sp.findall('SPEAKER'): said.setdefault((f'{a}.{s}', (name.text or '').strip()), []).append(text); said.setdefault((f'{a}.{s}', '*'), []).append(text)
    src = Path(__file__).resolve().parent.parent.joinpath('js/story.js').read_text()
    lines = re.findall(r"P\('(\w+)', (?:s\.flag\('\w+'\) \? '[^']+' : )?'([^']+)', '([\d.]+)'\)", src) + re.findall(r"play: \['(\w+)', '([^']+)', '([\d.]+)'\]", src)
    lines += [('*', t, r) for t, r in re.findall(r"\['([^']+)', '([\d.]+)'\]", src)] + [('*', t, r) for t, r in re.findall(r" t: '([^']+)', ref: '([\d.]+)'", src)]
    lines += [('*', t, '2.1') for t in re.findall(r"^    \['([^']+)', '\w+', \[", src, re.M)] + [(w, t, '4.1') for t, w in re.findall(r"^    \['\w+', '([^']+)', '(w\d)'\]", src, re.M)]
    lines += [('*', t, '1.5') for t in re.findall(r"'([^']+)'", re.search(r"LETTER = \{.*?lines: \[(.*?)\], mix", src, re.S).group(1))]
    # The letter is Macbeth's, but his wife reads it out. The other two follow the First Folio, where this edition differs.
    lines = [('*' if (w, r) == ('macbeth', '1.5') else w, t.replace('that shalt be king {', 'thou shalt be king {').replace('that shalt be king h', 'thou shalt be king h') if r == '1.3' else t, r) for w, t, r in lines]
    said = {k: [x.replace('faces were an badged', 'faces were all badged') for x in v] for k, v in said.items()}
    bad = 0
    for who, text, ref in lines:
        want = words(text); name = '*' if who == '*' else NAMES.get(who, who.upper())
        have = words(' '.join(said.get((ref, name), [])) if name == '*' or (ref, name) in said else '')
        if name.endswith('Witch'): have += words(' '.join(said.get((ref, 'ALL'), [])))
        i, gaps, missing = 0, 0, None
        starts = [k for k, w in enumerate(have) if w == want[0]]; best = (0, None)
        for k0 in starts:
            k, g = k0, 0
            for n, w in enumerate(want):
                try: j = have.index(w, k)
                except ValueError: j = -1
                if j < 0 or j - k > 140: break
                g += j > k; k = j + 1
            else: n = len(want); best = max(best, (n, -g)) if best[1] is not None else (n, -g); continue
            if n > best[0]: best = (n, None)
        if best[0] < len(want): bad += 1; print(f'NOT FOUND {ref} {who}: {text}\n    stops at "{want[best[0]]}"')
        elif best[1] < -1: print(f'cut {-best[1]}x   {ref} {who}: {text}')
    print(f'{len(lines)} lines checked, {bad} not found')
    sys.exit(bad > 0)

if __name__ == '__main__': main()
