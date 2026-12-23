"""Render the written pieces on sampled instruments: python guide.py [key ...]  (free, offline)"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from synth import *; import songs
ks=sys.argv[1:] or list(songs.S)
for k in ks:
    s=songs.S[k]; x,_=mix(s['parts'],s['bpm'],s['secs'],s['room']); save(f'{CACHE}/{k}.guide.mp3',loud(x,-16),'-b:a','192k'); print(k,'body %.2f total %.2f peak %.2f'%(s['body'],s['secs'],np.abs(loud(x,-16)).max()),flush=True)
