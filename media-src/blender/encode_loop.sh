#!/usr/bin/env bash
# encode_loop.sh <frames_dir> <out_base> <width> <height> [h264_kbps] [vignette 0|1]
# Produces <out_base>.mp4 (H.264, faststart) and <out_base>.webm (VP9), plus .jpg/.webp posters from frame 0.
set -e
IN="$1"; OUT="$2"; W="$3"; H="$4"; KB="${5:-2900}"; VIG="${6:-1}"
VF="scale=${W}:${H}:flags=lanczos"
[ "$VIG" = "1" ] && VF="$VF,vignette=angle=PI/5"
ffmpeg -hide_banner -loglevel error -y -framerate 24 -i "$IN/f_%04d.png" -vf "$VF,format=yuv420p" -c:v libx264 -preset slow -b:v ${KB}k -maxrate $((KB*3/2))k -bufsize $((KB*2))k -pass 1 -passlogfile "$IN/x264" -an -f mp4 NUL
ffmpeg -hide_banner -loglevel error -y -framerate 24 -i "$IN/f_%04d.png" -vf "$VF,format=yuv420p" -c:v libx264 -preset slow -b:v ${KB}k -maxrate $((KB*3/2))k -bufsize $((KB*2))k -pass 2 -passlogfile "$IN/x264" -an -movflags +faststart "$OUT.mp4"
ffmpeg -hide_banner -loglevel error -y -framerate 24 -i "$IN/f_%04d.png" -vf "$VF,format=yuv420p" -c:v libvpx-vp9 -b:v $((KB*85/100))k -pass 1 -passlogfile "$IN/vp9" -row-mt 1 -an -f webm NUL
ffmpeg -hide_banner -loglevel error -y -framerate 24 -i "$IN/f_%04d.png" -vf "$VF,format=yuv420p" -c:v libvpx-vp9 -b:v $((KB*85/100))k -pass 2 -passlogfile "$IN/vp9" -row-mt 1 -an "$OUT.webm"
ffmpeg -hide_banner -loglevel error -y -i "$IN/f_0000.png" -vf "$VF" -q:v 4 "$OUT.jpg"
ffmpeg -hide_banner -loglevel error -y -i "$IN/f_0000.png" -vf "$VF" -quality 82 "$OUT.webp"
ls -l "$OUT".*
