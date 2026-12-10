"""Blender MCP station: Claude drives Blender (bpy, headless) to build a small lighthouse island, then exports it as OBJ + MTL for
the Three.js studio (assets/tools/blender/lighthouse.obj) and renders a check still.

    tools/blender/blender-5.3.0-windows-x64/blender.exe -b --factory-startup -P scripts/blender/lighthouse.py -- <out_dir>
"""
import math
import sys
import bpy

out = sys.argv[sys.argv.index("--") + 1] if "--" in sys.argv else "."
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene


def mat(name, rgb, rough=0.6, metal=0.0, emit=None, alpha=1.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*rgb, 1.0)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    if emit:
        b.inputs["Emission Color"].default_value = (*emit, 1.0)
        b.inputs["Emission Strength"].default_value = 4.0
    if alpha < 1.0:
        b.inputs["Alpha"].default_value = alpha
        m.blend_method = "BLEND" if hasattr(m, "blend_method") else None
    return m


SAND, GRASS, ROCK = mat("sand", (0.93, 0.78, 0.52), 0.9), mat("grass", (0.24, 0.62, 0.30), 0.8), mat("rock", (0.42, 0.40, 0.42), 0.85)
WHITE, RED = mat("white", (0.95, 0.94, 0.90), 0.5), mat("red", (0.86, 0.16, 0.14), 0.45)
DARK = mat("dark", (0.10, 0.11, 0.13), 0.4, 0.6)
GLASS = mat("glass", (0.85, 0.95, 1.0), 0.05, 0.0, alpha=0.35)
LAMP = mat("lamp", (1.0, 0.86, 0.45), 0.3, 0.0, emit=(1.0, 0.8, 0.35))
WATER = mat("water", (0.10, 0.55, 0.62), 0.15)
WOOD = mat("wood", (0.55, 0.33, 0.18), 0.7)


def add(obj, m):
    obj.data.materials.append(m)
    return obj


# water disc + island (sand ring + grass cap), gently lumpy
bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=1.55, depth=0.12, location=(0, 0, 0.06))
add(bpy.context.object, WATER).name = "water"
bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=1.05, depth=0.28, location=(0, 0, 0.2))
isl = add(bpy.context.object, SAND)
isl.name = "sand"
bpy.ops.mesh.primitive_uv_sphere_add(segments=40, ring_count=16, radius=0.9, location=(0.05, -0.02, 0.24))
g = add(bpy.context.object, GRASS)
g.scale = (1.0, 0.95, 0.22)
g.name = "grass"
# rocks
for k, (x, y, r) in enumerate(((0.85, 0.45, 0.16), (-0.8, 0.55, 0.13), (0.65, -0.75, 0.18), (-0.95, -0.3, 0.12), (0.2, 0.98, 0.1))):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=r, location=(x, y, 0.24))
    rk = add(bpy.context.object, ROCK)
    rk.rotation_euler = (k * 0.7, k * 1.3, k * 0.4)
    rk.name = f"rock{k}"
# the tower: five stripes, tapering
H, R0, R1 = 1.5, 0.30, 0.20
n = 6
for i in range(n):
    z0, z1 = 0.32 + H * i / n, 0.32 + H * (i + 1) / n
    ra, rb = R0 + (R1 - R0) * i / n, R0 + (R1 - R0) * (i + 1) / n
    bpy.ops.mesh.primitive_cone_add(vertices=40, radius1=ra, radius2=rb, depth=z1 - z0, location=(0, 0, (z0 + z1) / 2))
    add(bpy.context.object, RED if i % 2 else WHITE).name = f"stripe{i}"
top = 0.32 + H
# gallery deck + railing, lamp room glass, the lamp, the dark cap
bpy.ops.mesh.primitive_cylinder_add(vertices=40, radius=0.32, depth=0.05, location=(0, 0, top + 0.025))
add(bpy.context.object, DARK).name = "deck"
for k in range(16):
    a = 2 * math.pi * k / 16
    bpy.ops.mesh.primitive_cylinder_add(vertices=6, radius=0.008, depth=0.14, location=(0.3 * math.cos(a), 0.3 * math.sin(a), top + 0.12))
    add(bpy.context.object, DARK).name = f"rail{k}"
bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=0.2, depth=0.26, location=(0, 0, top + 0.18))
add(bpy.context.object, GLASS).name = "glass"
bpy.ops.mesh.primitive_uv_sphere_add(segments=20, ring_count=10, radius=0.1, location=(0, 0, top + 0.18))
add(bpy.context.object, LAMP).name = "lamp"
bpy.ops.mesh.primitive_cone_add(vertices=32, radius1=0.24, radius2=0.02, depth=0.2, location=(0, 0, top + 0.41))
add(bpy.context.object, DARK).name = "cap"
# a door, a little boat at the jetty
bpy.ops.mesh.primitive_cube_add(size=1, location=(0, -0.29, 0.45))
d = add(bpy.context.object, DARK)
d.scale = (0.12, 0.02, 0.2)
d.name = "door"
bpy.ops.mesh.primitive_cube_add(size=1, location=(0.55, -1.15, 0.16))
j = add(bpy.context.object, WOOD)
j.scale = (0.12, 0.45, 0.03)
j.name = "jetty"
bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=10, radius=0.2, location=(0.95, -1.25, 0.13))
bt = add(bpy.context.object, RED)
bt.scale = (1.0, 0.45, 0.35)
bt.name = "boat"

# glTF's Python exporter needs _ctypes, which this machine's Application Control policy blocks; Blender's native C++ OBJ
# exporter does not, so the island goes out as OBJ + MTL (Three.js OBJLoader/MTLLoader read both)
bpy.ops.wm.obj_export(filepath=f"{out}/lighthouse.obj", export_materials=True, export_normals=True, export_uv=True, forward_axis="NEGATIVE_Z", up_axis="Y")

# a check still (EEVEE): camera at a 3/4 view, sun + world light
cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam"))
sc.collection.objects.link(cam)
cam.location = (3.6, -3.9, 2.6)
cam.rotation_euler = (math.radians(66), 0, math.radians(43))
sc.camera = cam
sun = bpy.data.objects.new("sun", bpy.data.lights.new("sun", "SUN"))
sun.data.energy = 3.5
sun.rotation_euler = (math.radians(45), math.radians(10), math.radians(30))
sc.collection.objects.link(sun)
world = bpy.data.worlds.new("w")
sc.world = world
world.use_nodes = True
world.node_tree.nodes["Background"].inputs[0].default_value = (0.05, 0.08, 0.16, 1)
world.node_tree.nodes["Background"].inputs[1].default_value = 0.8
sc.render.engine = "BLENDER_EEVEE" if "BLENDER_EEVEE" in [e.identifier for e in bpy.types.RenderSettings.bl_rna.properties["engine"].enum_items] else "BLENDER_EEVEE_NEXT"
sc.render.resolution_x, sc.render.resolution_y = 720, 720
sc.render.filepath = f"{out}/lighthouse_check.png"
bpy.ops.render.render(write_still=True)
print("LIGHTHOUSE_OK", out)
