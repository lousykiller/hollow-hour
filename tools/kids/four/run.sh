#!/bin/bash
# run.sh kid step step...   steps: body top parts paint finish
k=$1; shift; cd /tmp/w; for s in "$@"; do timeout 400 /tmp/bv/bin/python k/$s.py $k </dev/null > log.$k.$s 2>&1 || { echo "FAILED $k $s"; grep -v mpfb log.$k.$s | tail -6; exit 1; }; done; echo "$k done"; tail -3 log.$k.${!#} | cut -c1-300
