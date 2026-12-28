"""Liquid glass: an iridescent glass ring that slowly melts and re-forms on a charcoal sweep.
Coloured light cards hidden from the camera are seen only through the glass, so the
refraction carries the colour while the set stays neutral. The ring sits on the right
third, leaving the left of the frame free for a headline.
Usage: blender -b -y -P liquid_glass.py -- <outdir> [still <frame>] [w h samples]
Loop: 120 frames @24fps (5 s)."""
import bpy, math, os, sys
sys.path.append(os.path.dirname(os.path.abspath(__file__)))
from ab_common import *

A = args()
OUT = A[0] if A else "//liquid/"
STILL = len(A) > 1 and A[1] == "still"
FR = int(A[2]) if STILL and len(A) > 2 else 0
W_, H_, SPP = (int(A[3]), int(A[4]), int(A[5])) if len(A) > 5 else (1600, 900, 96)
T = 120
W = "frame*%.8f" % (TAU / T)

reset()
scn = bpy.context.scene
scn.frame_start, scn.frame_end = 0, T - 1
scn.render.fps = 24

# ---------- the ring ----------
bpy.ops.mesh.primitive_torus_add(major_radius=1.0, minor_radius=0.40, major_segments=220, minor_segments=96, location=(0, 0, 0))
ring = bpy.context.active_object
ring.name = "Ring"
gn_noise_displace(ring, scale=0.85, amount=0.36, loop_radius=0.8, frames=T, detail=0.6, twist=0.45)
gm, gb = glass("Glass", (1, 1, 1), rough=0.02, ior=1.5, film=520, film_ior=1.38, absorb=((0.92, 0.95, 1.0), 0.06))
ring.data.materials.append(gm)
pivot = bpy.data.objects.new("Pivot", None)
scn.collection.objects.link(pivot)
pivot.location = (1.55, 0.0, 0.15)
ring.parent = pivot
ring.rotation_euler = (math.radians(24), math.radians(-28), 0)
add_driver(pivot, "rotation_euler", "0.42*sin(%s)" % W, 2)
add_driver(pivot, "rotation_euler", "0.16*sin(%s+1.3)" % W, 0)
add_driver(pivot, "location", "0.15 + 0.06*sin(%s*2)" % W, 2)

# ---------- set ----------
sweep("Sweep", (0.010, 0.010, 0.011), rough=0.5, y=5.0, z0=-1.75)

# key: big soft box top-left; strip lights give the long clean highlights in the glass
key = area("Key", (-3.0, -3.5, 4.5), (1.5, 0, 0), size=(4.0, 2.5), energy=800, color=(1.0, 0.97, 0.93))
key.data.spread = math.radians(50)
area("StripL", (-1.2, -2.5, 1.0), (1.5, 0, 0.1), size=(0.25, 5.0), energy=420, color=(0.95, 0.97, 1.0))
rim = area("Rim", (4.6, 1.2, 1.2), (1.5, 0, 0.1), size=(0.8, 3.5), energy=650, color=(1.0, 0.86, 0.70))
rim.data.spread = math.radians(35)
top = area("Top", (1.5, 0.5, 5), (1.5, 0, 0), size=(3, 3), energy=220, color=(0.85, 0.9, 1.0))
top.data.spread = math.radians(40)

# coloured cards behind the ring: visible only through refraction
emitter_card("CardAmber", (2.9, 3.2, 0.9), (1.5, 0, 0.1), 3.2, 3.2, (1.0, 0.55, 0.18), 9.0)
emitter_card("CardTeal", (0.4, 3.0, -0.4), (1.5, 0, 0.1), 3.4, 3.4, (0.10, 0.75, 0.72), 7.0)
emitter_card("CardRose", (2.0, 3.4, 2.4), (1.5, 0, 0.1), 2.6, 2.6, (0.95, 0.30, 0.42), 6.0)
emitter_card("CardIce", (3.4, 2.4, -1.0), (1.5, 0, 0.1), 2.2, 2.2, (0.55, 0.70, 1.0), 6.0)
# a faint warm pool on the sweep under the ring (the 'caustic' read)
emitter_card("Pool", (1.6, 0.6, -1.73), (1.6, 0.6, 5), 3.4, 1.8, (1.0, 0.62, 0.40), 0.35, camera_visible=True)

world((0.006, 0.006, 0.007), 1.0)

# ---------- camera ----------
cam = camera((0.0, -8.2, 0.55), (0.75, 0, 0.05), lens=46)
add_driver(cam, "location", "0.0 + 0.10*sin(%s)" % W, 0)
add_driver(cam, "location", "0.55 + 0.05*cos(%s)" % W, 2)
cam.data.dof.use_dof = True
cam.data.dof.aperture_fstop = 4.0
cam.data.dof.focus_object = pivot

resolution(W_, H_)
cycles(SPP, gpu=True)
scn.cycles.max_bounces = 16
scn.cycles.transmission_bounces = 16
scn.cycles.glossy_bounces = 8
scn.cycles.transparent_max_bounces = 16
safe(scn.cycles, "caustics_refractive", False)
safe(scn.cycles, "caustics_reflective", False)
safe(scn.cycles, "sample_clamp_indirect", 6.0)
safe(scn.cycles, "blur_glossy", 1.0)
safe(scn.cycles, "adaptive_threshold", 0.02)
scn.cycles.seed = 7
bloom(threshold=1.2, strength=0.25, size=0.7)
color_management("AgX - Medium High Contrast", 0.1)
finish(OUT, STILL, FR)
