"""ORBÉ — Premium 3D App Icon (Day 05, 100 Days of Daily UI)
Genuine Blender scene: glass orb + chrome ring/core, studio softboxes,
seamless looping animation. Stages (argv after --):
  stills   -> icon 1024 (backdrop), transparent 1024, process angle, saves .blend
  animtest -> single frame 30 preview at anim resolution
  anim     -> 720x720 H.264 MP4, frames 1..144 @24fps (6s seamless loop)
Engine: Eevee Next with raytracing (fallback Cycles CPU if Eevee unavailable).
"""
import bpy, math, os, sys
from mathutils import Vector

try:
    _SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
    _DEFAULT_OUT = os.path.dirname(_SCRIPT_DIR)  # blender/ -> day folder
except Exception:
    _DEFAULT_OUT = "."
OUT = os.environ.get("ORBE_OUT", _DEFAULT_OUT)
STAGE = sys.argv[sys.argv.index("--") + 1] if "--" in sys.argv else "stills"

def log(*a): print("[ORBE]", *a, flush=True)

# ---------- reset ----------
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

# ---------- materials ----------
def principled(mat):
    return next(n for n in mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED")

def make_mat(name):
    m = bpy.data.materials.new(name); m.use_nodes = True; return m, principled(m)

glass_mat, g = make_mat("ORBE_Glass")
# Fake-glass shell (Eevee transmission proved unreliable in this setup):
# Fresnel mix Transparent centre -> Glossy rim. Interior chrome shows through.
gnt = glass_mat.node_tree
for n in list(gnt.nodes):
    if n.type == "BSDF_PRINCIPLED":
        gnt.nodes.remove(n)
gout = next(n for n in gnt.nodes if n.type == "OUTPUT_MATERIAL")
transp = gnt.nodes.new("ShaderNodeBsdfTransparent")
transp.inputs["Color"].default_value = (1, 1, 1, 1)
glossy = gnt.nodes.new("ShaderNodeBsdfGlossy")
glossy.distribution = "GGX"
glossy.inputs["Color"].default_value = (1, 1, 1, 1)
glossy.inputs["Roughness"].default_value = 0.028
fres = gnt.nodes.new("ShaderNodeFresnel"); fres.inputs["IOR"].default_value = 1.38
mixsh = gnt.nodes.new("ShaderNodeMixShader")
gnt.links.new(fres.outputs["Fac"], mixsh.inputs["Fac"])
gnt.links.new(transp.outputs["BSDF"], mixsh.inputs[1])
gnt.links.new(glossy.outputs["BSDF"], mixsh.inputs[2])
gnt.links.new(mixsh.outputs["Shader"], gout.inputs["Surface"])
try: glass_mat.surface_render_method = "BLENDED"
except Exception:
    try: glass_mat.blend_method = "BLEND"
    except Exception: pass
try: glass_mat.use_backface_culling = True   # front faces only: no grey back-shell
except Exception: pass
log("glass surface_render_method:", getattr(glass_mat, "surface_render_method", getattr(glass_mat, "blend_method", "?")))

chrome_mat, c = make_mat("ORBE_Chrome")
c.inputs["Base Color"].default_value = (0.95, 0.96, 0.98, 1.0)
c.inputs["Metallic"].default_value = 1.0
c.inputs["Roughness"].default_value = 0.06

chrome_dark, cd = make_mat("ORBE_ChromeDark")
cd.inputs["Base Color"].default_value = (0.55, 0.57, 0.62, 1.0)
cd.inputs["Metallic"].default_value = 1.0
cd.inputs["Roughness"].default_value = 0.16

# Dedicated core chrome: deeper value than the ring so the centre reads with depth.
chrome_core, cc = make_mat("ORBE_ChromeCore")
cc.inputs["Base Color"].default_value = (0.78, 0.80, 0.85, 1.0)
cc.inputs["Metallic"].default_value = 1.0
cc.inputs["Roughness"].default_value = 0.05

# backdrop: near-black plane with soft radial halo (generated-coord gradient)
bd_mat = bpy.data.materials.new("ORBE_Backdrop"); bd_mat.use_nodes = True
nt = bd_mat.node_tree; bsdf = principled(bd_mat)
bsdf.inputs["Roughness"].default_value = 1.0
texco = nt.nodes.new("ShaderNodeTexCoord")
grad = nt.nodes.new("ShaderNodeTexGradient"); grad.gradient_type = "SPHERICAL"
ramp = nt.nodes.new("ShaderNodeValToRGB")
ramp.color_ramp.elements[0].position = 0.0
ramp.color_ramp.elements[0].color = (0.055, 0.06, 0.07, 1.0)   # halo centre (linear-ish)
ramp.color_ramp.elements[1].position = 0.72
ramp.color_ramp.elements[1].color = (0.012, 0.013, 0.016, 1.0) # edge
nt.links.new(texco.outputs["Generated"], grad.inputs["Vector"])
nt.links.new(grad.outputs["Color"], ramp.inputs["Fac"])
nt.links.new(ramp.outputs["Color"], bsdf.inputs["Base Color"])

soft_mat = bpy.data.materials.new("ORBE_Softbox"); soft_mat.use_nodes = True
nt2 = soft_mat.node_tree
sn = nt2.nodes.new("ShaderNodeEmission")
sn.inputs["Color"].default_value = (1.0, 1.0, 1.0, 1.0)
sn.inputs["Strength"].default_value = 9.0
for n in list(nt2.nodes):
    if n.type == "BSDF_PRINCIPLED":
        nt2.nodes.remove(n)
outn = next(n for n in nt2.nodes if n.type == "OUTPUT_MATERIAL")
nt2.links.new(sn.outputs["Emission"], outn.inputs["Surface"])

# ---------- geometry ----------
def smooth(obj):
    for p in obj.data.polygons: p.use_smooth = True

# rig (floats) -> tilt (ring plane) -> spinning group
rig = bpy.data.objects.new("OrbRig", None); scene.collection.objects.link(rig)
tumble = bpy.data.objects.new("OrbTumble", None); scene.collection.objects.link(tumble)
tumble.parent = rig
tilt = bpy.data.objects.new("RingTilt", None); scene.collection.objects.link(tilt)
tilt.parent = tumble; tilt.rotation_euler = (math.radians(66), 0, math.radians(-16))
spin = bpy.data.objects.new("RingSpin", None); scene.collection.objects.link(spin)
spin.parent = tilt

bpy.ops.mesh.primitive_uv_sphere_add(segments=96, ring_count=64, radius=1.35, location=(0, 0, 0))
glass_sphere = bpy.context.active_object; glass_sphere.name = "GlassOrb"
smooth(glass_sphere); glass_sphere.data.materials.append(glass_mat)
glass_sphere.parent = rig
try:
    glass_sphere.visible_shadow = False   # else Eevee shadows the chrome interior black
except Exception as ex:
    log("glass shadow vis fail", ex)

bpy.ops.mesh.primitive_torus_add(major_radius=0.78, minor_radius=0.145, major_segments=128, minor_segments=32, location=(0, 0, 0))
ring = bpy.context.active_object; ring.name = "ChromeRing"
smooth(ring); ring.data.materials.append(chrome_mat); ring.parent = spin

bpy.ops.mesh.primitive_uv_sphere_add(segments=64, ring_count=48, radius=0.30, location=(0, 0, 0))
core = bpy.context.active_object; core.name = "ChromeCore"
smooth(core); core.data.materials.append(chrome_core); core.parent = rig

# small satellite bead riding the ring
bead_holder = bpy.data.objects.new("BeadOrbit", None); scene.collection.objects.link(bead_holder)
bead_holder.parent = spin
bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=24, radius=0.085, location=(0.78, 0, 0))
bead = bpy.context.active_object; bead.name = "ChromeBead"
smooth(bead); bead.data.materials.append(chrome_dark); bead.parent = bead_holder
bead.scale = (1.35, 1.35, 1.35)  # enlarged for small-size legibility (MCP refinement pass)

# backdrop plane + halo handled by gradient material
bpy.ops.mesh.primitive_plane_add(size=30, location=(0, 5.5, 0))
backdrop = bpy.context.active_object; backdrop.name = "Backdrop"
backdrop.rotation_euler = (math.radians(90), 0, 0)
backdrop.data.materials.append(bd_mat)

# ---------- softboxes (reflection shaping, hidden from camera) ----------
def softbox(name, loc, rot, scale, strength):
    # thin emissive box: emits from every face, so raytraced reflections work from any angle
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    o = bpy.context.active_object; o.name = name
    o.rotation_euler = rot; o.scale = (scale[0], scale[1], 0.06)
    m = soft_mat.copy(); m.name = name + "Mat"
    e = next(n for n in m.node_tree.nodes if n.type == "EMISSION")
    e.inputs["Strength"].default_value = strength
    o.data.materials.append(m)
    try:
        o.visible_camera = False
        o.visible_shadow = False
    except Exception as ex:
        log("ray vis fail", ex)
    return o

softbox("SoftLeft",  (-4.6, -2.4, 2.8), (math.radians(55), 0, math.radians(38)), (2.2, 5.0, 1), 9.5)
softbox("SoftRight", ( 4.8, -1.6, 1.0), (math.radians(70), 0, math.radians(-52)), (1.6, 3.8, 1), 6.0)
softbox("SoftTop",   ( 0.6, -1.4, 5.2), (math.radians(18), 0, 0), (4.6, 1.7, 1), 7.5)
softbox("SoftRim",   ( 0.0,  3.4, 2.4), (math.radians(115), 0, 0), (5.0, 2.0, 1), 5.5)

# ---------- lights ----------
def area(name, loc, energy, size, color, target=(0, 0, 0)):
    ld = bpy.data.lights.new(name, "AREA"); ld.energy = energy; ld.shape = "RECTANGLE"
    ld.size = size; ld.size_y = size * 0.6; ld.color = color
    o = bpy.data.objects.new(name, ld); scene.collection.objects.link(o); o.location = loc
    d = Vector(target) - Vector(loc)
    o.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
    return o

area("KeyLight",  (-4.5, -4.5, 3.5), 900, 3.0, (1.0, 0.98, 0.95))
area("FillLight", ( 4.5, -3.5, 0.8), 350, 3.0, (0.9, 0.94, 1.0))
area("RimLight",  ( 0.8,  3.5, 3.0), 700, 2.5, (1.0, 1.0, 1.0))

# ---------- world: procedural studio gradient (chrome needs an env to reflect) ----------
world = bpy.data.worlds.new("ORBE_Studio"); scene.world = world; world.use_nodes = True
wnt = world.node_tree
bg = next(n for n in wnt.nodes if n.type == "BACKGROUND")
wtex = wnt.nodes.new("ShaderNodeTexCoord")
wgrad = wnt.nodes.new("ShaderNodeTexGradient"); wgrad.gradient_type = "SPHERICAL"
wramp = wnt.nodes.new("ShaderNodeValToRGB")
wramp.color_ramp.elements[0].position = 0.0
wramp.color_ramp.elements[0].color = (0.15, 0.155, 0.17, 1.0)   # bright horizon band -> chrome reflections
wramp.color_ramp.elements[1].position = 0.55
wramp.color_ramp.elements[1].color = (0.028, 0.03, 0.034, 1.0) # upper falloff
e2 = wramp.color_ramp.elements.new(0.85); e2.color = (0.012, 0.013, 0.016, 1.0)
for n in list(wnt.nodes):
    if n.type == "TEX_ENVIRONMENT": wnt.nodes.remove(n)
wnt.links.new(wtex.outputs["Generated"], wgrad.inputs["Vector"])
wnt.links.new(wgrad.outputs["Color"], wramp.inputs["Fac"])
wnt.links.new(wramp.outputs["Color"], bg.inputs["Color"])
bg.inputs["Strength"].default_value = 0.9

# ---------- cameras ----------
def cam(name, loc, target, lens=58):
    cd_ = bpy.data.cameras.new(name); cd_.lens = lens
    o = bpy.data.objects.new(name, cd_); scene.collection.objects.link(o); o.location = loc
    d = Vector(target) - Vector(loc)
    o.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
    return o

main_cam = cam("IconCamera", (0.0, -5.7, 0.7), (0, 0, 0.05), 60)
scene.camera = main_cam
proc_cam = cam("ProcessCamera", (3.1, -5.1, 2.5), (0, 0, 0), 55)
# Detail cameras for close-up showcase renders (added via MCP refinement pass)
detail_ring_cam = cam("DetailRing", (3.0, -4.3, 2.0), (0.2, 0, 0.1), 66)
detail_core_cam = cam("DetailCore", (1.7, -3.3, 1.25), (0, 0, 0), 72)
detail_wide_cam = cam("DetailWide", (3.4, -4.6, 2.4), (0, 0, 0), 58)

# ---------- animation (240 frames @24fps = 10s scroll film) ----------
# Hero float/rotate (1-70) -> exploded view (70-140) -> detail close-up (140-195)
# -> assembly (195-240). Frame 240 pose equals frame 1, so the film loops cleanly.
# The website scrubs these frames with scroll position (canvas image sequence).
scene.frame_start, scene.frame_end = 1, 240
scene.render.fps = 24
def key(obj, frame):
    scene.frame_set(frame)
    obj.keyframe_insert("location", frame=frame)
    obj.keyframe_insert("rotation_euler", frame=frame)

for f, z in ((1, 0.06), (60, -0.04), (120, 0.05), (180, -0.04), (240, 0.06)):
    rig.location = (0, 0, z); rig.keyframe_insert("location", frame=f)

for f, deg in ((1, -18), (70, 35), (140, 55), (195, 30), (240, -18)):
    tumble.rotation_euler = (0, math.radians(deg), 0); tumble.keyframe_insert("rotation_euler", frame=f)

spin.rotation_euler = (0, 0, 0); spin.keyframe_insert("rotation_euler", frame=1)
spin.rotation_euler = (0, 0, math.radians(360)); spin.keyframe_insert("rotation_euler", frame=240)

bead_holder.rotation_euler = (0, 0, 0); bead_holder.keyframe_insert("rotation_euler", frame=1)
bead_holder.rotation_euler = (0, 0, math.radians(-360)); bead_holder.keyframe_insert("rotation_euler", frame=240)

for f, z, s in ((1, 0, 1.0), (70, 0, 1.0), (140, 1.45, 1.16), (185, 1.45, 1.16), (240, 0, 1.0)):
    glass_sphere.location = (0, 0, z); glass_sphere.scale = (s, s, s)
    glass_sphere.keyframe_insert("location", frame=f); glass_sphere.keyframe_insert("scale", frame=f)

for f, loc in ((1, (0, 0, 0)), (70, (0, 0, 0)), (140, (1.55, 0, 0.35)), (185, (1.55, 0, 0.35)), (240, (0, 0, 0))):
    tilt.location = loc; tilt.keyframe_insert("location", frame=f)

for f, loc in ((1, (0, 0, 0)), (70, (0, 0, 0)), (140, (-1.35, -0.15, -0.45)), (185, (-1.35, -0.15, -0.45)), (240, (0, 0, 0))):
    core.location = loc; core.keyframe_insert("location", frame=f)

for f, loc in ((1, (0, 0, 0)), (70, (0, 0, 0)), (140, (0.65, 0, 0.2)), (185, (0.65, 0, 0.2)), (240, (0, 0, 0))):
    bead_holder.location = loc; bead_holder.keyframe_insert("location", frame=f)

def aim_at(obj, target):
    d = Vector(target) - obj.location
    obj.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()

for f, loc, tgt, lens in (
    (1, (0, -6.3, 0.9), (0, 0, 0.05), 60),
    (70, (0, -5.7, 0.7), (0, 0, 0.05), 60),
    (140, (0, -8.8, 2.0), (0.1, 0, 0.55), 58),
    (185, (3.0, -6.7, 2.35), (0.5, 0, 0.35), 62),
    (240, (0, -5.7, 0.7), (0, 0, 0.05), 60),
):
    main_cam.location = loc; aim_at(main_cam, tgt); main_cam.data.lens = lens
    main_cam.keyframe_insert("location", frame=f)
    main_cam.keyframe_insert("rotation_euler", frame=f)
    main_cam.data.keyframe_insert("lens", frame=f)

for ob in (rig, spin, bead_holder, core, tumble, tilt, glass_sphere, main_cam):
    if ob.animation_data and ob.animation_data.action:
        for fc in ob.animation_data.action.fcurves if hasattr(ob.animation_data.action, "fcurves") else []:
            for kp in fc.keyframe_points: kp.interpolation = "BEZIER"

# ---------- engine / render setup ----------
def setup_engine():
    try:
        scene.render.engine = "BLENDER_EEVEE_NEXT"
        ee = scene.eevee
        try: ee.use_raytracing = True
        except Exception: pass
        try: ee.raytracing_resolution = "FULL"
        except Exception: pass
        try: ee.use_shadow_raytracing = True
        except Exception: pass
        ee.taa_render_samples = int(os.environ.get("ORBE_SAMPLES", "32"))
        log("engine:", scene.render.engine)
    except Exception as ex:
        log("Eevee failed, Cycles fallback:", ex)
        scene.render.engine = "CYCLES"
        scene.cycles.samples = 64
        scene.cycles.use_denoising = True
        scene.cycles.max_bounces = 8
        scene.cycles.transmission_bounces = 6

setup_engine()
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = "PNG"
scene.render.image_settings.color_mode = "RGBA"
scene.render.film_transparent = False
scene.view_settings.view_transform = "AgX"
scene.view_settings.look = "Medium High Contrast" if "Medium High Contrast" in [i.name for i in scene.view_settings.bl_rna.properties["look"].enum_items] else scene.view_settings.look

IMG = os.path.join(OUT, "assets", "images")
os.makedirs(IMG, exist_ok=True)
os.makedirs(os.path.join(OUT, "blender"), exist_ok=True)
os.makedirs(os.path.join(OUT, "assets", "videos"), exist_ok=True)

def render_still(path, w, h, transparent=False, camera=None, frame=24):
    scene.render.resolution_x, scene.render.resolution_y = w, h
    scene.render.film_transparent = transparent
    if camera: scene.camera = camera
    scene.frame_set(frame)
    scene.render.filepath = path
    bpy.ops.render.render(write_still=True)
    log("rendered", path, w, h, "transparent" if transparent else "opaque")

if STAGE == "stills":
    scene.frame_set(24)
    # save editable project first (backdrop visible, main camera active)
    blend_path = os.path.join(OUT, "blender", "orbe-app-icon.blend")
    bpy.ops.wm.save_as_mainfile(filepath=blend_path)
    log("saved blend", blend_path)
    render_still(os.path.join(IMG, "orbe-icon-1024.png"), 1024, 1024, False, main_cam, 12)
    backdrop.hide_render = True
    render_still(os.path.join(IMG, "orbe-orb-transparent.png"), 1024, 1024, True, main_cam, 12)
    backdrop.hide_render = False
    render_still(os.path.join(OUT, "screenshots", "orbe-process.png"), 1024, 768, False, proc_cam, 24)
    scene.camera = main_cam
    log("STILLS_DONE")
elif STAGE == "details":
    scene.render.resolution_x = scene.render.resolution_y = 1000
    for c, fname in ((detail_ring_cam, "detail-ring.png"), (detail_core_cam, "detail-core.png")):
        render_still(os.path.join(IMG, fname), 1000, 1000, False, c, 60)
    render_still(os.path.join(OUT, "screenshots", "orbe-process.png"), 1024, 768, False, detail_wide_cam, 60)
    log("DETAILS_DONE")
elif STAGE == "process":
    render_still(os.path.join(OUT, "screenshots", "orbe-process.png"), 1024, 768, False, proc_cam, 24)
    log("PROCESS_DONE")
elif STAGE == "debug":
    log("raytracing enabled:", getattr(scene.eevee, "use_raytracing", "NOATTR"))
    log("taa samples:", scene.eevee.taa_render_samples)
    glass_sphere.hide_render = True
    render_still(os.path.join(OUT, "blender", "debug-noglass.png"), 480, 480, False, main_cam, 1)
    glass_sphere.hide_render = False
    rig.hide_render = False
    log("DEBUG_DONE")
elif STAGE == "animtest":
    scene.render.resolution_x = scene.render.resolution_y = 720
    render_still(os.path.join(OUT, "blender", "animtest-f30.png"), 720, 720, False, main_cam, 30)
    log("ANIMTEST_DONE")
elif STAGE == "sequence":
    # Scroll-scrubbed film frames for the website (converted to WebP afterwards).
    scene.render.resolution_x = scene.render.resolution_y = 640
    scene.render.film_transparent = False
    scene.camera = main_cam
    scene.frame_start, scene.frame_end = 1, 240
    scene.eevee.taa_render_samples = 24
    seq_dir = os.path.join(OUT, "assets", "sequence-src")
    os.makedirs(seq_dir, exist_ok=True)
    scene.render.filepath = os.path.join(seq_dir, "frame_")
    bpy.ops.render.render(animation=True)
    log("SEQUENCE_DONE")
elif STAGE == "anim":
    scene.render.resolution_x = scene.render.resolution_y = 720
    scene.render.film_transparent = False
    scene.camera = main_cam
    scene.frame_start, scene.frame_end = 1, 144
    r = scene.render
    r.image_settings.file_format = "FFMPEG"
    r.ffmpeg.format = "MPEG4"
    r.ffmpeg.codec = "H264"
    try: r.ffmpeg.constant_rate_factor = "HIGH"
    except Exception: pass
    try: r.ffmpeg.crf = 19
    except Exception: pass
    r.filepath = os.path.join(OUT, "assets", "videos", "orbe-animation")
    bpy.ops.render.render(animation=True)
    log("ANIM_DONE")
else:
    log("unknown stage", STAGE)
