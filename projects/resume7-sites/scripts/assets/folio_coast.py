# Crop Natural Earth 1:10m land (public domain) to the Mumbai radar window and write it as an SVG path.
#   python -P folio_coast.py <ne_10m_land.geojson> <out.json> [--preview out.png]
# Projection: equirectangular around 19.05 N (x scaled by cos(lat)), into a 1000-wide viewBox.
import json, math, sys
from shapely.geometry import shape, box, Polygon, MultiPolygon

W_LON, E_LON, S_LAT, N_LAT = 72.70, 73.22, 18.86, 19.32   # Arabian Sea .. Navi Mumbai, Colaba .. Bhayandar
K = math.cos(math.radians((S_LAT + N_LAT) / 2))
SX = 1000 / ((E_LON - W_LON) * K)

def proj(lon, lat):
    return ((lon - W_LON) * K * SX, (N_LAT - lat) * SX)

def main():
    src, out = sys.argv[1], sys.argv[2]
    data = json.load(open(src, encoding='utf-8'))
    win = box(W_LON, S_LAT, E_LON, N_LAT)
    parts = []
    for f in data['features']:
        g = shape(f['geometry'])
        if not g.intersects(win):
            continue
        c = g.intersection(win)
        parts += list(c.geoms) if isinstance(c, MultiPolygon) else [c] if isinstance(c, Polygon) else []
    d = []
    for p in parts:
        for ring in [p.exterior, *p.interiors]:
            pts = [proj(x, y) for x, y in ring.coords]
            d.append('M' + ' L'.join(f'{x:.1f},{y:.1f}' for x, y in pts) + ' Z')
    H = (N_LAT - S_LAT) * SX
    places = {   # lat, lon from each place's Wikipedia infobox (see ASSETS.md)
        'Colaba': (18.91, 72.81), 'Fort': (18.935, 72.8359), 'Dadar': (19.021, 72.841), 'Bandra': (19.0576, 72.8297),
        'Andheri': (19.119, 72.847), 'Powai': (19.12, 72.91), 'Borivali': (19.23, 72.86), 'Thane': (19.1972, 72.9722),
        'Vashi': (19.08, 73.01), 'Chembur': (19.051, 72.894),
    }
    pl = {k: [round(v, 1) for v in proj(lon, lat)] for k, (lat, lon) in places.items()}
    json.dump({'viewBox': [0, 0, 1000, round(H, 1)], 'land': ' '.join(d), 'places': pl,
               'bbox': [W_LON, S_LAT, E_LON, N_LAT]}, open(out, 'w'), indent=0)
    print('rings', len(d), 'viewBox h', round(H, 1), 'chars', sum(map(len, d)))
    if '--preview' in sys.argv:
        from PIL import Image, ImageDraw
        im = Image.new('RGB', (1000, int(H)), (24, 24, 22)); dr = ImageDraw.Draw(im)
        for p in parts:
            dr.polygon([proj(x, y) for x, y in p.exterior.coords], fill=(70, 70, 64))
            for r in p.interiors:
                dr.polygon([proj(x, y) for x, y in r.coords], fill=(24, 24, 22))
        for k, (x, y) in pl.items():
            dr.ellipse([x - 4, y - 4, x + 4, y + 4], fill=(210, 255, 60)); dr.text((x + 6, y - 6), k, fill=(240, 236, 228))
        im.save(sys.argv[sys.argv.index('--preview') + 1])

if __name__ == '__main__':
    main()
