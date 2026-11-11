#!/usr/bin/env bash
# Tile every jpg in a dir into one sheet: scripts/sheet.sh <dir> <out.jpg> [cols]
cols=${3:-4}
n=$(ls "$1"/*.jpg | wc -l); rows=$(( (n + cols - 1) / cols ))
ffmpeg -hide_banner -loglevel error -y -pattern_type glob -i "$1/*.jpg" -vf "scale=640:-1,tile=${cols}x${rows}:padding=6:color=white" -frames:v 1 "$2"
