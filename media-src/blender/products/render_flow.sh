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
# The splash mesh grows as it spreads; subdividing it (even at level 1) ran Blender out of memory mid-way.
# Render it unsubdivided (the sim mesh is already upsampled 2x and smoothed) in short chunks, each in a fresh Blender, skipping frames already on disk and
# retrying a chunk that fails.
EXPR="import bpy; s=bpy.context.scene; s.render.resolution_x=1280; s.render.resolution_y=800; s.render.resolution_percentage=100; s.cycles.samples=48; bpy.data.objects['Backdrop'].scale=(23,13,1); s.render.use_overwrite=False; s.render.use_placeholder=False
for o in bpy.data.objects:
    for m in o.modifiers:
        if m.type=='SUBSURF' and any(x.type=='FLUID' for x in o.modifiers): m.render_levels=0"
for a in $(seq 20 6 125); do
  b=$((a+5)); [ $b -gt 125 ] && b=125
  for try in 1 2 3; do
    "$B" -b "$(cygpath -w "$S/scene.blend")" --python-expr "$EXPR" -o "$(cygpath -w "$S/frames")/r_####" -s $a -e $b -a >> "$S/render.log" 2>&1 && break
    echo "   chunk $a-$b failed (try $try)"
  done
  [ -f "$S/frames/r_$(printf %04d $b).png" ] || { echo "chunk $a-$b did not render"; exit 1; }
done
echo "== loop $(date +%T)"
n=0
for i in $(seq 20 125) $(seq 124 -1 21); do cp "$S/frames/r_$(printf %04d $i).png" "$S/loop/f_$(printf %04d $n).png"; n=$((n+1)); done
bash "$HERE/../encode_loop.sh" "$S/loop" "$PUB/flow-watch" 1280 800 3600 0
echo "== done $(date +%T)"
