#!/usr/bin/env python3
"""Packs people/*.glb + manifest.json + README.txt into people/people-pack.zip."""
import os, glob, zipfile, json
here = os.path.dirname(os.path.abspath(__file__))
root = os.path.join(here, 'people')
manifest = json.load(open(os.path.join(root, 'manifest.json'), encoding='utf-8'))
chars = manifest.get('characters', [])
lines = []
for c in chars:
    lines.append('  %-18s %-26s %d parts' % (c['file'], c['label'] + ' (%s)' % c['title'], c['parts']))
readme = """3D People Pack - Stylized Series
Procedural GLB characters (glTF 2.0, PBR-style solid-colour materials, named articulated parts):

%s

Each character stands on y=0, faces +Z (about 2.5 units tall, 1 unit = 1 metre).
Parts are grouped and named (UpperBody, Head, Helmet, Arm pivots, Elbow pivots, Leg pivots, Knee pivots)
so they can be re-posed or animated in any glTF viewer.
manifest.json lists parts, triangles, materials, bounding boxes and cameras.
""" % '\n'.join(lines)
out = os.path.join(root, 'people-pack.zip')
with zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as z:
    for c in chars:
        z.write(os.path.join(root, c['file']), c['file'])
    z.write(os.path.join(root, 'manifest.json'), 'manifest.json')
    z.writestr('README.txt', readme)
print('zip', os.path.getsize(out), 'bytes ->', out)
