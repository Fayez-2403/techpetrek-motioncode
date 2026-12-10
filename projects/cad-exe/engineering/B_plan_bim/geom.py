"""Shared plan geometry from house.json (mm): wall axes, footprints split at openings, opening positions.
Both build_dxf.py and build_ifc.py import this, so the DXF and the IFC cannot drift apart."""
import math


def wall_frame(w):
    (ax, ay), (bx, by) = w['a'], w['b']; L = math.hypot(bx - ax, by - ay)
    ux, uy = (bx - ax) / L, (by - ay) / L
    return dict(ax=ax, ay=ay, ux=ux, uy=uy, nx=-uy, ny=ux, L=L, t=w['t'], angle=math.degrees(math.atan2(uy, ux)))


def at(f, s, n=0.0):
    """Point at distance s along the wall axis and n across it."""
    return (f['ax'] + f['ux'] * s + f['nx'] * n, f['ay'] + f['uy'] * s + f['ny'] * n)


def openings_on(house, wid):
    ops = [dict(o, type='door') for o in house['doors'] if o['wall'] == wid] + \
          [dict(o, type='window') for o in house['windows'] if o['wall'] == wid]
    return sorted(ops, key=lambda o: o['at'])


def solid_segments(house, w):
    """The wall split at its openings: list of (s0, s1) along the axis."""
    f = wall_frame(w); s = 0.0; out = []
    for o in openings_on(house, w['id']):
        if o['at'] > s: out.append((s, o['at']))
        s = o['at'] + o['width']
    if s < f['L']: out.append((s, f['L']))
    return out


def rect(f, s0, s1, half):
    return [at(f, s0, -half), at(f, s1, -half), at(f, s1, half), at(f, s0, half)]


def room_area_m2(r):
    return (r['x1'] - r['x0']) * (r['y1'] - r['y0']) / 1e6
