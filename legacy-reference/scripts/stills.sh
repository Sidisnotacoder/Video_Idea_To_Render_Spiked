#!/usr/bin/env bash
# Render a contact sheet of stills: scripts/stills.sh <Composition> <outdir> <frame>...
comp=$1; out=$2; shift 2
mkdir -p "$out"
for f in "$@"; do npx remotion still "$comp" "$out/$comp-$f.jpg" --frame="$f" --image-format=jpeg --log=error & done
wait
