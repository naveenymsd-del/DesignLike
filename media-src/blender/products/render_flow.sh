#!/usr/bin/env bash
# render_flow.sh <scratch_dir>
# Bakes flow_watch.py at full resolution, renders frames 20-125, builds a forward-then-back
# (ping-pong) sequence so the slow-motion splash loops smoothly, and encodes it to
# public/media/abstract/flow-watch.{mp4,webm,jpg,webp}.
set -e
HERE="$(cd "$(dirname "$0")" && pwd)"
S="$1"
B="/c/Program Files/Blender Foundation/Blender 5.2/blender.exe"
PUB="$HERE/../../../public/media/abstract"
mkdir -p "$S/frames" "$S/loop"
echo "== bake $(date +%T)"
# SKIP_BAKE=1 reuses an existing $S/scene.blend and its cache
[ -n "$SKIP_BAKE" ] || "$B" -b -y --factory-startup -P "$(cygpath -w "$HERE/flow_watch.py")" -- bake "$(cygpath -w "$S")" 150 125 > "$S/bake.log" 2>&1
echo "== render $(date +%T)"
"$B" -b "$(cygpath -w "$S/scene.blend")" --python-expr "import bpy; s=bpy.context.scene; s.render.resolution_x=1280; s.render.resolution_y=800; s.render.resolution_percentage=100; s.cycles.samples=48; bpy.data.objects['Backdrop'].scale=(23,13,1)" -o "$(cygpath -w "$S/frames")/r_####" -s 20 -e 125 -a > "$S/render.log" 2>&1
echo "== loop $(date +%T)"
n=0
for i in $(seq 20 125) $(seq 124 -1 21); do cp "$S/frames/r_$(printf %04d $i).png" "$S/loop/f_$(printf %04d $n).png"; n=$((n+1)); done
bash "$HERE/../encode_loop.sh" "$S/loop" "$PUB/flow-watch" 1280 800 3600 0
echo "== done $(date +%T)"
