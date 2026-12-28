#!/usr/bin/env bash
# encode_alpha.sh <frames_dir> <out_base> [crf_h264] [crf_vp9]
# RGBA PNG frames -> "stacked alpha" video: premultiplied colour on top, alpha matte below.
# Produces <out_base>.mp4 (H.264, faststart) and <out_base>.webm (VP9). Players composite the halves in WebGL.
set -e
IN="$1"; OUT="$2"; CRF="${3:-24}"; CRF9="${4:-34}"
F="[0:v]format=gbrap,premultiply=inplace=1,split[a][b];[a]format=gbrp[c];[b]alphaextract,format=gbrp[m];[c][m]vstack,format=yuv420p"
ffmpeg -hide_banner -loglevel error -y -framerate 24 -i "$IN/f_%04d.png" -filter_complex "$F" -c:v libx264 -preset slow -crf "$CRF" -pix_fmt yuv420p -an -movflags +faststart "$OUT.mp4"
ffmpeg -hide_banner -loglevel error -y -framerate 24 -i "$IN/f_%04d.png" -filter_complex "$F" -c:v libvpx-vp9 -crf "$CRF9" -b:v 0 -row-mt 1 -an "$OUT.webm"
ls -l "$OUT".*
