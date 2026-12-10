# Download the self-hosted fonts for a site: python -P folio_fonts.py <out_dir> <spec> [<spec> ...]
#   spec = fontshare:<slug>@<w,w>  |  google:<Family+Name>:wght@<w;w>  (google keeps only the subsets named in KEEP)
# Writes woff2 files plus fonts.json (family, weight, style, file, unicode-range) for the site's CSS.
import json, re, sys, urllib.request
from pathlib import Path

UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36'
KEEP = {'latin', 'latin-ext', 'devanagari'}

def get(url):
    req = urllib.request.Request(url, headers={'User-Agent': UA})
    with urllib.request.urlopen(req, timeout=60) as r:
        return r.read()

def main():
    out = Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)
    rows = []
    for spec in sys.argv[2:]:
        kind, rest = spec.split(':', 1)
        if kind == 'fontshare':
            css = get(f'https://api.fontshare.com/v2/css?f[]={rest}&display=swap').decode()
            subset = 'all'
        else:
            css = get(f'https://fonts.googleapis.com/css2?family={rest}&display=swap').decode()
            subset = None
        # google css: /* subset */ @font-face {...}; fontshare: @font-face {...}
        for m in re.finditer(r'(?:/\*\s*([\w-]+)\s*\*/\s*)?@font-face\s*{([^}]*)}', css):
            sub, body = m.group(1) or subset, m.group(2)
            if kind == 'google' and sub not in KEEP:
                continue
            fam = re.search(r"font-family:\s*'?([^;']+)'?;", body).group(1)
            w = re.search(r'font-weight:\s*([\d ]+);', body).group(1).strip()
            st = re.search(r'font-style:\s*(\w+);', body).group(1)
            url = re.search(r"url\(['\"]?([^)'\"]+?\.woff2)['\"]?\)", body).group(1)
            url = 'https:' + url if url.startswith('//') else url
            ur = re.search(r'unicode-range:\s*([^;]+);', body)
            name = f"{fam.replace(' ', '')}-{w.replace(' ', '_')}{'' if st == 'normal' else '-' + st}{'' if sub in (None, 'all') else '-' + sub}.woff2"
            (out / name).write_bytes(get(url))
            rows.append({'family': fam, 'weight': w, 'style': st, 'file': name, 'unicodeRange': ur.group(1).strip() if ur else None, 'source': url})
            print('wrote', name)
    (out / 'fonts.json').write_text(json.dumps(rows, indent=1))

if __name__ == '__main__':
    main()
