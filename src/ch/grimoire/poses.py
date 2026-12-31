"""How he is held in every photograph: python3 poses.py ; writes shots.json for photo.cjs, sheet.py and near.py read it too.
   robe0-7, head0-7: one slow breath, the hat and what he wears apart. robeG0-3, headG0-3: in the wind of his own book (rising, then three that flutter).
   armL/armR: h0-5 a flame in the hand, the fingers play under it; r0-1 going up; u0-2 up; w pulled back; t0 coming over; t1-2 thrown; b0-1 back again. book0-5: a page turns. bird0-3: a book that flies."""
import json, math, os
sin, cos, TAU = math.sin, math.cos, math.tau
mix = lambda a, b, k: {n: [x + (y - x) * k for x, y in zip(a[n], b[n])] for n in a}
def off(a, **by):   # the same pose with a few joints moved
    return {n: [x + y for x, y in zip(v, by[n])] if n in by else v for n, v in a.items()}
def hold(w): return dict(sh=[33, -31, 2], el=[45 + .8 * cos(w), -50 + 1.2 * sin(w), 9], wr=[50.5 + 1.5 * cos(w), -30 + 2.6 * sin(w), 19 + .8 * sin(w)], up=[.10 + .17 * sin(w + .6), 1, .10 + .1 * cos(w)], out=[1, 0, 0], hang=[1.5 - 2 * sin(w - .9), -27, -5], curl=[.45 + .5 * sin(w - i * 1.25) for i in range(4)], spread=[1])
RAISED = dict(sh=[33, -30, 2], el=[50, -33, 5], wr=[52, -5, 11], up=[-.05, 1, .12], out=[1, 0, 0], hang=[6, -26, -5], curl=[.1, 0, 0, .1], spread=[1.5])
THROWN = dict(sh=[33, -31, 2], el=[41, -40, 20], wr=[31, -47, 40], up=[-.30, -.55, .78], out=[.95, -.25, .2], hang=[6, -17, -6], curl=[0, 0, 0, 0], spread=[1.4])
ARM = {**{f'h{i}': hold(TAU * i / 6) for i in range(6)}, 'r0': off(mix(hold(0), RAISED, .4), el=[3, 1, 0], curl=[.3] * 4), 'r1': off(mix(hold(0), RAISED, .8), el=[1, 1, 0], wr=[2, 0, 0]), 'u0': RAISED, 'u1': off(RAISED, wr=[1, 1.4, 0], up=[.10, 0, 0], curl=[.2, .1, .3, 0], hang=[3, 1, 0]), 'u2': off(RAISED, wr=[-.6, -.8, 1], up=[-.08, 0, .1], curl=[-.05, .3, 0, .2], hang=[-2, 0, 0]),
       'w': off(RAISED, el=[2, 5, -4], wr=[2, 8, -8], up=[.32, 0, -.2], curl=[.5] * 4, hang=[2, 0, 3]), 't0': off(mix(RAISED, THROWN, .5), wr=[4, 6, 4], hang=[2, 4, -4]), 't1': THROWN, 't2': off(THROWN, wr=[-1, 1, 1.5], up=[.06, .16, 0], curl=[.12, 0, .1, 0], spread=[.15]), 'b0': off(mix(THROWN, hold(0), .45), wr=[7, -3, 2], el=[3, -2, 0], curl=[.4] * 4), 'b1': off(mix(THROWN, hold(0), .8), wr=[3, -3, 1], curl=[.35] * 4)}
def palm(a, side, up=15.5):   # where his flame stands, in dots from the middle of his face, y downwards: the way the camera of mage.glsl sees it
    n = math.sqrt(sum(x * x for x in a['up'])); p = [w + u / n * up for w, u in zip(a['wr'], a['up'])]; return [round(side * p[0]), round(-(p[1] * cos(.10) - p[2] * sin(.10)))]
def shots():
    S = {}
    for i in range(8): S[f'robe{i}'] = dict(what=5, x=-92, y=30, w=184, h=142, phase=i / 8, gust=0); S[f'head{i}'] = dict(what=1, x=-48, y=66, w=104, h=94, phase=i / 8, gust=0)
    for i, (ph, g) in enumerate(((.1, .5), (.0, 1), (.36, .85), (.7, 1.1))): S[f'robeG{i}'] = dict(S['robe0'], phase=ph, gust=g); S[f'headG{i}'] = dict(S['head0'], phase=ph, gust=g)
    for side, x, what in (('L', -88, 2), ('R', 2, 3)):
        for n, a in ARM.items(): S[f'arm{side}{n}'] = dict(what=what, x=x, y=44, w=86, h=122, **a)
    for i, f in enumerate((-1, .14, .32, .5, .68, .86)): S[f'book{i}'] = dict(what=4, x=-28, y=38, w=56, h=54, flip=f)
    for i, w in enumerate((.8, .3, -.2, -.6)): S[f'bird{i}'] = dict(what=4, x=-34, y=40, w=68, h=64, flip=-1, wing=w, k=.42)   # a loose book, small, its covers up to down
    k = dict(k=1.6); S.update({f'wide{f}': dict(what=1, phase=f / 8, gust=0, x=-68, y=60, w=136, h=150, **k) for f in range(8)})   # and closer, for the case study's page (near.py)
    S.update({f'wide{side}{f}': dict(what=what, x=x, y=22, w=60, h=96, **hold(TAU * f / 8), **k) for side, x, what in (('L', -80, 2), ('R', 20, 3)) for f in range(8)}); S['wideB'] = dict(S['book0'], **k); return S
if __name__ == '__main__':
    r = lambda v: [round(x, 3) for x in v] if isinstance(v, list) else v; S = shots(); out = ',\n  '.join(f'"{n}": {json.dumps({a: r(b) for a, b in s.items()})}' for n, s in S.items()); open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'shots.json'), 'w').write('{ ' + out + ' }\n'); print(len(S), 'photographs')
