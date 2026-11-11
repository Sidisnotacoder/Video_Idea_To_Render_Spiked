#!/usr/bin/env bash
# Broadcast-safe finish: limited-range yuv420p H.264, -14 LUFS / -1 dBTP audio (two-pass), faststart.
# scripts/finalize.sh <in.mp4> <out.mp4>
set -euo pipefail
in=$1; out=$2
m=$(ffmpeg -hide_banner -i "$in" -af loudnorm=I=-14:TP=-1:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
get() { echo "$m" | python3 -c "import json,sys; print(json.load(sys.stdin)['$1'])"; }
ffmpeg -hide_banner -loglevel error -y -i "$in" \
	-vf "scale=in_range=pc:out_range=tv,format=yuv420p" -c:v libx264 -preset slow -crf 16 -profile:v high -level 4.2 -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
	-af "loudnorm=I=-14:TP=-1:LRA=11:measured_I=$(get input_i):measured_TP=$(get input_tp):measured_LRA=$(get input_lra):measured_thresh=$(get input_thresh):offset=$(get target_offset):linear=true" \
	-c:a aac -b:a 256k -ar 48000 -movflags +faststart "$out"
