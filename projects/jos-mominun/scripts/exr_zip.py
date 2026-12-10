"""Minimal reader for scanline OpenEXR files with ZIP compression (type 3) and HALF channels, enough for the NASA SVS Deep
Star Maps. Returns an (h, w, C) float32 array with channels in the file's (alphabetical) order, e.g. B, G, R."""
import struct, zlib
import numpy as np


def read(path):
    b = open(path, 'rb').read()
    assert struct.unpack('<I', b[:4])[0] == 20000630, 'not an EXR'
    p, attrs = 8, {}
    while b[p] != 0:
        e = b.index(b'\0', p); name = b[p:e].decode(); p = e + 1
        e = b.index(b'\0', p); typ = b[p:e].decode(); p = e + 1
        n = struct.unpack('<i', b[p:p + 4])[0]; p += 4
        attrs[name] = (typ, b[p:p + n]); p += n
    p += 1
    comp = attrs['compression'][1][0]; assert comp == 3, f'compression {comp} not supported'
    x0, y0, x1, y1 = struct.unpack('<4i', attrs['dataWindow'][1]); w, h = x1 - x0 + 1, y1 - y0 + 1
    ch, q, raw = [], 0, attrs['channels'][1]
    while raw[q] != 0:
        e = raw.index(b'\0', q); name = raw[q:e].decode(); q = e + 1
        pt = struct.unpack('<i', raw[q:q + 4])[0]; q += 16; ch.append((name, pt))
    assert all(pt == 1 for _, pt in ch), 'only HALF channels'
    nblk = (h + 15) // 16
    offs = struct.unpack(f'<{nblk}Q', b[p:p + 8 * nblk])
    out = np.zeros((h, w, len(ch)), np.float32)
    for o in offs:
        y, size = struct.unpack('<ii', b[o:o + 8])
        t = np.frombuffer(zlib.decompress(b[o + 8:o + 8 + size]), np.uint8).copy()
        t = np.cumsum(t.astype(np.int64) - 128, dtype=np.int64) + 128   # undo the byte predictor
        t = (t & 255).astype(np.uint8)
        half = (len(t) + 1) // 2
        r = np.empty(len(t), np.uint8); r[0::2] = t[:half]; r[1::2] = t[half:]  # undo the even/odd split
        rows = min(16, h - (y - y0))
        blk = np.frombuffer(r.tobytes(), '<f2').reshape(rows, len(ch), w)
        out[y - y0:y - y0 + rows] = blk.transpose(0, 2, 1)
    return out, [c for c, _ in ch]
