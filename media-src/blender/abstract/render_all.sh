#!/usr/bin/env bash
# render_all.sh <scratch_dir> [scene ...]
# Renders each abstract scene to <scratch>/<scene>/f_####.png, then encodes it into
# public/media/abstract/<name>.{mp4,webm,jpg,webp} with ../encode_loop.sh.
# Scenes run one after another so the GPU is never shared between two of them.
set -e
HERE="$(cd "$(dirname "$0")" && pwd)"
S="$1"; shift
B="/c/Program Files/Blender Foundation/Blender 5.2/blender.exe"
PUB="$HERE/../../../public/media/abstract"
declare -A NAME=( [liquid_glass]=liquid-glass [ai_core]=ai-core [holo_globe]=holo-globe [frost_ribbons]=frost-ribbons [glass_city]=glass-city )
declare -A SPP=( [liquid_glass]=48 [ai_core]=64 [holo_globe]=32 [frost_ribbons]=32 [glass_city]=32 )
declare -A RES=( [liquid_glass]="1440 810" [ai_core]="1280 720" [holo_globe]="1280 720" [frost_ribbons]="1280 720" [glass_city]="1440 810" )
declare -A KB=( [liquid_glass]=3800 [ai_core]=3400 [holo_globe]=2900 [frost_ribbons]=3200 [glass_city]=3200 )
declare -A VIG=( [liquid_glass]=1 [ai_core]=1 [holo_globe]=1 [frost_ribbons]=0 [glass_city]=1 )
for sc in "$@"; do
  out="$S/$sc"
  mkdir -p "$out"
  if [ "${SKIP_RENDER:-0}" != "1" ]; then
    echo "== render $sc $(date +%T)"
    (cd "$HERE" && "$B" -b -y --factory-startup -P "$sc.py" -- "$out/" anim 0 ${RES[$sc]} "${SPP[$sc]}" > "$out/render.log" 2>&1)
  fi
  echo "== encode $sc $(date +%T)"
  bash "$HERE/../encode_loop.sh" "$out" "$PUB/${NAME[$sc]}" ${RES[$sc]} "${KB[$sc]}" "${VIG[$sc]}"
done
echo "== all done $(date +%T)"
