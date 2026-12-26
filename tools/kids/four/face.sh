#!/bin/bash
# face.sh kid : where the features are, in the picture and on the sculpt
k=$1; cd /tmp/w; timeout 300 /tmp/bv/bin/python k/like0.py $k </dev/null > log.$k.like0 2>&1 || tail -5 log.$k.like0
/tmp/mpv/bin/python k/marks.py /mnt/project-files/tripo/views/$k/front.jpg $k-pic.npy 508 20 520 2>/dev/null; /tmp/mpv/bin/python k/marks.py $k-front0.png $k-sculpt.npy 0 0 0 2>/dev/null
