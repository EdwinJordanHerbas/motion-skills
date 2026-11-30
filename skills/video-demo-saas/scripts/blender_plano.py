"""Planos 3D para componer en Remotion: Blender pone los objetos, la luz y la cámara; Remotion, el resto.

Uso (Blender 4.2 o posterior, sin abrir la ventana):
    blender -b --factory-startup --python blender_plano.py -- <plano> <f0> <f1> <escala%> <carpeta_salida> [ancho alto]

    blender -b --factory-startup --python blender_plano.py -- boton 30 30 40 salida/boton      una prueba al 40 %
    blender -b --factory-startup --python blender_plano.py -- boton 0 69 100 public/b3d/boton   el plano entero

Deja una imagen por fotograma (0000.jpg, 0001.jpg...; PNG con transparencia si el plano llama a salida(True)).
Cada fotograma se coloca a mano con las mismas curvas que en Remotion (expo, cam_e, back) y se renderiza
suelto: el movimiento se escribe igual en los dos lados y un plano se puede rehacer por tramos.
La carpeta de salida va con barras normales (/). La fuente del texto 3D se pasa en la variable de entorno
BLENDER_FUENTE (ruta a un .ttf); sin ella se usa la de Blender. Las texturas (mat_img) se leen de la
carpeta de este archivo.
Copia este archivo al proyecto y añade tus planos al final, como el de ejemplo.
Para un móvil con su interfaz: movil('pantalla') devuelve la raíz y el material de la pantalla; cambia(material,
imagen('otra')) cambia de pantalla en un fotograma; carta('aviso', ancho) es una tarjeta que se despega.
Reglas y medidas: references/blender-remotion.md."""

import bpy, bmesh, math, sys, os, random
from mathutils import Vector, Euler

argv = sys.argv[sys.argv.index('--') + 1:]
PLANO, F0, F1, ESC, SALIDA = argv[0], int(argv[1]), int(argv[2]), int(argv[3]), argv[4]
ANCHO, ALTO = (int(argv[5]), int(argv[6])) if len(argv) > 6 else (1080, 1920)
AQUI = os.path.dirname(os.path.abspath(__file__))
FUENTE = os.environ.get('BLENDER_FUENTE', '')
rad = math.radians

def c01(x): return max(0.0, min(1.0, x))
def expo(x):
    x = c01(x)
    return 1 - 2 ** (-10 * x) if x < 1 else 1.0
def cam_e(x):
    x = c01(x)
    return x * x * x * (x * (6 * x - 15) + 10)
def ein(x):
    x = c01(x)
    return x * x * x
def lin(x): return c01(x)
def back(x):
    x = c01(x)
    return 1 + 2.70158 * (x - 1) ** 3 + 1.70158 * (x - 1) ** 2
def t(f, a, d, e=expo): return e((f - a) / d)
def mix(a, b, k): return a + (b - a) * k
def vmix(a, b, k): return Vector(a).lerp(Vector(b), k)

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = 'BLENDER_EEVEE'
sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = ANCHO, ALTO, ESC
try:
    sc.eevee.taa_render_samples = 32
except Exception as e:
    print('eevee', e)
try:
    sc.view_settings.view_transform = 'Standard'
except Exception as e:
    print('vt', e)
sc.world = bpy.data.worlds.new('M'); sc.world.use_nodes = True
FONT = bpy.data.fonts.load(FUENTE) if FUENTE else None

def mundo(color, fuerza):
    w = sc.world.node_tree.nodes['Background']; w.inputs[0].default_value = (*color, 1); w.inputs[1].default_value = fuerza

def salida(alfa=False):
    if alfa:
        sc.render.film_transparent = True
        sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
    else:
        sc.render.image_settings.file_format = 'JPEG'; sc.render.image_settings.quality = 93

def mat(nombre, color, rough=0.5, **kw):
    m = bpy.data.materials.new(nombre); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*color, 1); b.inputs['Roughness'].default_value = rough
    for k, v in kw.items():
        try: b.inputs[k.replace('_', ' ')].default_value = v
        except Exception as e: print('mat', k, e)
    return m

def mat_grad(nombre, eje, c0, c1, rough=0.35, **kw):
    m = mat(nombre, c0, rough, **kw); nt = m.node_tree; b = nt.nodes['Principled BSDF']
    co = nt.nodes.new('ShaderNodeTexCoord'); sx = nt.nodes.new('ShaderNodeSeparateXYZ'); rp = nt.nodes.new('ShaderNodeValToRGB')
    e = rp.color_ramp.elements; e[0].color = (*c0, 1); e[1].color = (*c1, 1)
    nt.links.new(co.outputs['Generated'], sx.inputs[0]); nt.links.new(sx.outputs[eje], rp.inputs[0]); nt.links.new(rp.outputs[0], b.inputs['Base Color'])
    return m

def mat_img(nombre, archivo, fuerza=1.0):
    m = bpy.data.materials.new(nombre); m.use_nodes = True; nt = m.node_tree
    b = nt.nodes['Principled BSDF']; im = nt.nodes.new('ShaderNodeTexImage'); im.image = bpy.data.images.load(os.path.join(AQUI, archivo))
    nt.links.new(im.outputs[0], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = fuerza
    b.inputs['Base Color'].default_value = (0, 0, 0, 1); b.inputs['Roughness'].default_value = 0.15
    return m

def obj(nombre, data, m=None, loc=(0, 0, 0), rot=(0, 0, 0), padre=None):
    o = bpy.data.objects.new(nombre, data); sc.collection.objects.link(o)
    o.location = loc; o.rotation_euler = rot
    if m is not None and data is not None: o.data.materials.append(m)
    if padre: o.parent = padre
    return o

def vacio(nombre='v', loc=(0, 0, 0), padre=None): return obj(nombre, None, None, loc, padre=padre)

def caja(nombre, dims, m, loc=(0, 0, 0), rot=(0, 0, 0), bisel=0.0, seg=6, padre=None):
    me = bpy.data.meshes.new(nombre); bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts: v.co = Vector((v.co.x * dims[0], v.co.y * dims[1], v.co.z * dims[2]))
    bm.to_mesh(me); bm.free()
    o = obj(nombre, me, m, loc, rot, padre)
    if bisel:
        b = o.modifiers.new('b', 'BEVEL'); b.width = bisel; b.segments = seg
        for p in me.polygons: p.use_smooth = True
    return o

def prim(op, m, loc=(0, 0, 0), rot=(0, 0, 0), esc=(1, 1, 1), padre=None, liso=True, **kw):
    getattr(bpy.ops.mesh, op)(location=loc, rotation=rot, **kw); o = bpy.context.object; o.scale = esc
    o.data.materials.append(m)
    if liso:
        for p in o.data.polygons: p.use_smooth = True
    if padre: o.parent = padre
    return o

def plano_img(nombre, w, h, m, loc=(0, 0, 0), rot=(0, 0, 0), padre=None):
    me = bpy.data.meshes.new(nombre); bm = bmesh.new()
    vs = [bm.verts.new(p) for p in ((-w / 2, -h / 2, 0), (w / 2, -h / 2, 0), (w / 2, h / 2, 0), (-w / 2, h / 2, 0))]
    fa = bm.faces.new(vs); uv = bm.loops.layers.uv.new()
    for l, c in zip(fa.loops, ((0, 0), (1, 0), (1, 1), (0, 1))): l[uv].uv = c
    bm.to_mesh(me); bm.free()
    return obj(nombre, me, m, loc, rot, padre)

def texto(cuerpo, tam, m, loc=(0, 0, 0), rot=(0, 0, 0), extr=0.01, bisel=0.0, padre=None, alin='CENTER'):
    cd = bpy.data.curves.new('txt', 'FONT'); cd.body = cuerpo
    if FONT: cd.font = FONT
    cd.align_x = alin; cd.align_y = 'CENTER'; cd.size = tam; cd.extrude = extr; cd.bevel_depth = bisel; cd.bevel_resolution = 5
    return obj('txt', cd, m, loc, rot, padre)

def curva(nombre, pts, m, bisel=0.03, extr=0.0, padre=None, res=24):
    cv = bpy.data.curves.new(nombre, 'CURVE'); cv.dimensions = '3D'; cv.bevel_depth = bisel; cv.extrude = extr
    cv.resolution_u = res; cv.use_fill_caps = True; cv.bevel_resolution = 4
    s = cv.splines.new('BEZIER'); s.bezier_points.add(len(pts) - 1)
    for bp, p in zip(s.bezier_points, pts):
        bp.co = p; bp.handle_left_type = 'AUTO'; bp.handle_right_type = 'AUTO'
    return obj(nombre, cv, m, padre=padre)

def luz(tipo, loc, energia, color=(1, 1, 1), tam=4, hacia=(0, 0, 0)):
    d = bpy.data.lights.new('L', tipo); d.energy = energia; d.color = color
    if tipo == 'AREA': d.size = tam
    o = bpy.data.objects.new('L', d); sc.collection.objects.link(o); o.location = loc
    o.rotation_euler = (Vector(hacia) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    return o

def camara(lente=35, fstop=None):
    d = bpy.data.cameras.new('C'); d.lens = lente
    if fstop: d.dof.use_dof = True; d.dof.aperture_fstop = fstop
    o = bpy.data.objects.new('C', d); sc.collection.objects.link(o); sc.camera = o
    return o

def mira(o, loc, hacia, giro=0.0, foco=None):
    o.location = loc
    q = (Vector(hacia) - Vector(loc)).to_track_quat('-Z', 'Y')
    o.rotation_euler = q.to_euler(); o.rotation_euler.rotate_axis('Z', giro)
    if foco is not None: o.data.dof.focus_distance = max(0.2, (Vector(foco) - Vector(loc)).length)

def render(f):
    sc.render.filepath = os.path.join(SALIDA, f'{f:04d}')
    bpy.ops.render.render(write_still=True)

def cursor(esc=1.0):
    cm = mat('cur', (0.42, 0.26, 0.86), 0.22, Coat_Weight=1.0); nt = cm.node_tree; b = nt.nodes['Principled BSDF']
    vo = nt.nodes.new('ShaderNodeTexVoronoi'); vo.inputs['Scale'].default_value = 90
    rp = nt.nodes.new('ShaderNodeValToRGB'); rp.color_ramp.elements[0].color = (1, 1, 1, 1)
    rp.color_ramp.elements[1].position = 0.06; rp.color_ramp.elements[1].color = (0, 0, 0, 1)
    nt.links.new(vo.outputs['Distance'], rp.inputs[0]); nt.links.new(rp.outputs[0], b.inputs['Emission Strength'])
    b.inputs['Emission Color'].default_value = (0.95, 0.85, 1, 1)
    me = bpy.data.meshes.new('cur'); bm = bmesh.new()
    tri = [(-0.62, 0.42), (0.7, 0.0), (-0.45, -0.62)]
    inf = [bm.verts.new((x, 0.11, z)) for x, z in tri]; sup = [bm.verts.new((x, -0.11, z)) for x, z in tri]
    bm.faces.new(inf); bm.faces.new(list(reversed(sup)))
    for i in range(3): bm.faces.new((sup[i], sup[(i + 1) % 3], inf[(i + 1) % 3], inf[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    o = obj('cursor', me, cm); bv = o.modifiers.new('b', 'BEVEL'); bv.width = 0.07; bv.segments = 8
    for p in me.polygons: p.use_smooth = True
    o.scale = (esc, esc, esc)
    return o

def portatil(fuerza=0.9):
    raiz = vacio('portatil')
    alu = mat('alu', (0.86, 0.78, 0.95), 0.32, Metallic=0.6)
    caja('base', (7.2, 4.8, 0.16), alu, (0, 1.6, 0.08), bisel=0.06, padre=raiz)
    k = caja('tecla', (0.42, 0.42, 0.06), mat('tecla', (0.75, 0.25, 0.3), 0.45), (-3.1, 1.75, 0.18), bisel=0.02, seg=3, padre=raiz)
    a1 = k.modifiers.new('x', 'ARRAY'); a1.count = 14; a1.relative_offset_displace = (1.14, 0, 0)
    a2 = k.modifiers.new('y', 'ARRAY'); a2.count = 5; a2.relative_offset_displace = (0, 1.14, 0)
    caja('pad', (3.0, 1.5, 0.02), mat('pad', (0.9, 0.84, 0.97), 0.25), (0, 0.45, 0.165), bisel=0.008, seg=2, padre=raiz)
    tapa = vacio('tapa', (0, 4.0, 0.16), raiz); tapa.rotation_euler = (rad(-14), 0, 0)
    caja('marco', (7.2, 0.1, 4.6), alu, (0, 0, 2.3), bisel=0.04, padre=tapa)
    plano_img('pant', 6.9, 4.3, mat_img('pant', 'pantalla.png', fuerza), (0, -0.06, 2.3), (rad(90), 0, 0), tapa)
    return raiz

def bote(loc, color=(0.95, 0.75, 0.86), esc=1.0):
    r = vacio('bote', loc); r.scale = (esc, esc, esc)
    prim('primitive_cylinder_add', mat('bote', color, 0.4), (0, 0, 0.55), padre=r, radius=0.55, depth=1.1, vertices=48)
    random.seed(4)
    for i in range(9):
        c = [(1, 0.8, 0.3), (0.3, 0.8, 0.6), (1, 0.4, 0.6), (0.4, 0.6, 1), (0.95, 0.95, 0.95)][i % 5]
        a = random.uniform(0, 6.28); inc = random.uniform(0.08, 0.3)
        prim('primitive_cylinder_add', mat('lap', c, 0.4), (0.2 * math.cos(a), 0.2 * math.sin(a), 1.0), (inc * math.sin(a), -inc * math.cos(a), 0), padre=r, radius=0.045, depth=1.7, vertices=12)
    return r

# ------------------------------------------------------------------ móvil, pantallas y tarjetas con textura
# Las texturas son capturas de Remotion (npx remotion still) guardadas en la carpeta «tex» junto a este archivo.
TEX = os.path.join(AQUI, 'tex')
def imagen(nombre): return bpy.data.images.load(os.path.join(TEX, nombre + '.png'))

def mat_tex(nombre, img, emis=1.0, rough=0.25):
    m = bpy.data.materials.new(nombre); m.use_nodes = True; nt = m.node_tree
    b = nt.nodes['Principled BSDF']; im = nt.nodes.new('ShaderNodeTexImage'); im.image = img
    nt.links.new(im.outputs[0], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = emis
    b.inputs['Base Color'].default_value = (0, 0, 0, 1); b.inputs['Roughness'].default_value = rough   # solo emisión: el color de la interfaz sale tal cual
    m['nodo'] = im.name
    return m

def redondo(nombre, w, h, r, grosor, m, padre=None, uv=False, seg=10):
    """Rectángulo redondeado en el plano XZ, mirando a -Y. grosor 0 = una cara con UV (pantallas y tarjetas)."""
    me = bpy.data.meshes.new(nombre); bm = bmesh.new(); pts = []
    for cx, cz, a0 in ((w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, 90), (-w / 2 + r, -h / 2 + r, 180), (w / 2 - r, -h / 2 + r, 270)):
        for i in range(seg + 1):
            a = rad(a0 + 90 * i / seg); pts.append((cx + r * math.cos(a), cz + r * math.sin(a)))
    y0 = -grosor / 2
    cara = bm.faces.new([bm.verts.new((x, y0, z)) for x, z in pts])
    if uv:
        l_uv = bm.loops.layers.uv.new()
        for l in cara.loops: l[l_uv].uv = (0.5 + l.vert.co.x / w, l.vert.co.z / h + 0.5)
    if grosor:
        r_ = bmesh.ops.extrude_face_region(bm, geom=[cara])
        bmesh.ops.translate(bm, vec=(0, grosor, 0), verts=[v for v in r_['geom'] if isinstance(v, bmesh.types.BMVert)])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    o = obj(nombre, me, m, padre=padre)
    if grosor:
        b = o.modifiers.new('b', 'BEVEL'); b.width = min(0.06, grosor * 0.4); b.segments = 5; b.limit_method = 'ANGLE'
        for p in me.polygons: p.use_smooth = True
    return o

def movil(tex):
    """Móvil de 2,0 × 4,3; devuelve (raíz, material de pantalla). Lo que va sobre la pantalla se cuelga de la raíz."""
    raiz = vacio('movil')
    redondo('cuerpo', 2.0, 4.3, 0.36, 0.2, mat('marco', (0.03, 0.03, 0.04), 0.18, Metallic=0.9, Coat_Weight=1.0), raiz)
    pm = mat_tex('pant', imagen(tex), 1.0, 0.12)
    p = redondo('pant', 1.86, 4.16, 0.3, 0, pm, raiz, uv=True); p.location = (0, -0.103, 0)
    return raiz, pm

def cambia(m, img): m.node_tree.nodes[m['nodo']].image = img

def carta(tex, ancho, r=None, emis=0.95):
    img = imagen(tex); alto = ancho * img.size[1] / img.size[0]
    c = redondo(tex, ancho, alto, r if r is not None else alto * 0.17, 0, mat_tex(tex, img, 1.0, 0.3), uv=True)
    return c, alto

# ------------------------------------------------------------------ papel que se enrolla y se arruga
def hoja(nombre, w, h, m, n=36):
    """Hoja con UV y vértices en rejilla, para curvarla y arrugarla fotograma a fotograma. Devuelve (objeto, posiciones base)."""
    me = bpy.data.meshes.new(nombre); bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=n, y_segments=n, size=0.5)
    uv = bm.loops.layers.uv.new()
    for fa in bm.faces:
        for l in fa.loops: l[uv].uv = (l.vert.co.x + 0.5, l.vert.co.y + 0.5)
    for v in bm.verts: v.co.x *= w; v.co.y *= h
    bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = True
    o = obj(nombre, me, m); so = o.modifiers.new('s', 'SOLIDIFY'); so.thickness = 0.008
    return o, [v.co.copy() for v in me.vertices]

def curva_hoja(o, base, esquina, radio, arruga=0.0, fase=0.0):
    """Enrolla la esquina inferior izquierda (lo que queda más allá de la línea «esquina») y arruga el resto."""
    n = Vector((-0.62, -0.78, 0)); me = o.data
    for v, p in zip(me.vertices, base):
        d = p.x * n.x + p.y * n.y - esquina
        z = arruga * (math.sin(3.1 * p.x + 1.3 * p.y + fase) + math.sin(5.7 * p.y - 2.2 * p.x + fase * 1.7) + 0.6 * math.sin(9.0 * p.x + 7.0 * p.y)) * 0.4
        if d > 0:
            th = min(d / radio, 2.9)
            q = p - n * d + n * (radio * math.sin(th)); v.co = (q.x, q.y, radio * (1 - math.cos(th)) + z * 0.3 + 0.01 + arruga * 1.05)
        else:
            v.co = (p.x, p.y, z + 0.01 + arruga * 1.05)
    me.update()

# ------------------------------------------------------------------ plano de ejemplo: botón de cristal
def boton():
    """Botón de cristal sobre un portátil; entra el cursor y lo pulsa. 70 fotogramas."""
    salida(); mundo((0.72, 0.5, 0.95), 0.45)
    try: sc.eevee.use_raytracing = True      # solo donde hay cristal: multiplica por cinco el tiempo
    except Exception as e: print(e)
    caja('mesa', (60, 60, 0.2), mat('mesa', (0.62, 0.42, 0.9), 0.55), (0, 0, -0.1))
    portatil()                               # su pantalla lee «pantalla.png»: la interfaz sacada de Remotion
    gl = mat('cristal', (0.86, 0.62, 1.0), 0.16, Transmission_Weight=0.75, IOR=1.4, Coat_Weight=1.0, Coat_Roughness=0.05)
    try: gl.use_raytrace_refraction = True
    except Exception as e: print(e)
    gb = gl.node_tree.nodes['Principled BSDF']; gb.inputs['Emission Color'].default_value = (1, 0.9, 1, 1)
    raiz = vacio('boton')
    caja('pill', (3.5, 0.5, 1.12), gl, bisel=0.24, seg=14, padre=raiz)
    tinta = mat('tinta', (0.5, 0.12, 0.62), 0.35); tb = tinta.node_tree.nodes['Principled BSDF']; tb.inputs['Emission Color'].default_value = (1, 1, 1, 1)
    texto('Publicar', 0.74, tinta, (0, -0.262, -0.02), (rad(90), 0, 0), extr=0.02, padre=raiz)
    cur = cursor()
    # luces bajas: con la vista «Standard», por encima de unos 450 W una luz de área quema la escena
    luz('AREA', (-5, -5, 8), 420, (1, 0.9, 0.96), 7, (0, 0, 1.5)); luz('AREA', (6, 4, 5), 260, (0.75, 0.55, 1), 5, (0, 0, 1.5)); luz('AREA', (0, -7, 1.5), 70, (1, 0.8, 0.95), 4, (0, 0, 1.8))
    cam = camara(38, 0.16)                   # f/0,16 a escala de metros: el fondo se desenfoca de verdad
    for f in range(F0, F1 + 1):
        d = f / 69.0
        k = t(f, 6, 26, cam_e)                                        # el cursor llega
        pulsa = math.sin(c01((f - 34) / 9) * math.pi) if f >= 34 else 0
        brillo = t(f, 37, 8) * (1 - t(f, 52, 14, cam_e))
        rot = Euler((rad(-16), 0, rad(mix(16, 9, d)))); normal = rot.to_matrix() @ Vector((0, 1, 0))
        raiz.rotation_euler = rot; raiz.location = Vector((0.15, -0.9, 2.15)) + normal * (0.22 * pulsa)
        gb.inputs['Emission Strength'].default_value = 0.55 * brillo; tb.inputs['Emission Strength'].default_value = 1.2 * brillo
        punta = raiz.location + rot.to_matrix() @ Vector((0.95, -0.4, -0.3))
        cur.location = vmix((3.6, -4.2, 0.1), punta + Vector((0.55, -0.15, -0.5)), k) + normal * (0.2 * pulsa)
        cur.rotation_euler = (rad(mix(40, 12, k)), rad(mix(-80, -38, k)), rad(mix(60, 150, k)))
        ang = rad(mix(-14, -5, d)); r = mix(9.2, 8.1, cam_e(d))
        loc = (math.sin(ang) * r + 0.15, -math.cos(ang) * r, mix(3.5, 3.1, d))
        mira(cam, loc, (0.15, -0.2, 1.75), rad(mix(-5, -2, d)), raiz.location)
        render(f)

PLANOS = {'boton': boton}
if PLANO not in PLANOS: raise SystemExit('Planos: ' + ', '.join(PLANOS))
PLANOS[PLANO]()
