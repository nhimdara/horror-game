extends Node3D
const DoorScript = preload("res://scripts/door.gd")

func _ready() -> void:
	_environment()
	_box("Ground", Vector3(0, -0.35, 0), Vector3(90, 0.7, 90), Color("071315"))
	_box("Path", Vector3(5, 0.02, -7), Vector3(3.5, 0.05, 42), Color("38271c"))
	_house(Vector3(-7, 0, -4)); _pagoda(Vector3(14, 0, -17))
	for p in [Vector3(-18,0,-2),Vector3(-20,0,-17),Vector3(25,0,-9),Vector3(20,0,9),Vector3(-14,0,20)]: _tree(p)
	_box("NorthLimit", Vector3(0,2.5,-44), Vector3(90,5,0.5), Color.TRANSPARENT).visible = false
	_box("SouthLimit", Vector3(0,2.5,44), Vector3(90,5,0.5), Color.TRANSPARENT).visible = false
	_box("WestLimit", Vector3(-44,2.5,0), Vector3(0.5,5,90), Color.TRANSPARENT).visible = false
	_box("EastLimit", Vector3(44,2.5,0), Vector3(0.5,5,90), Color.TRANSPARENT).visible = false

func _environment() -> void:
	var world := WorldEnvironment.new(); var env := Environment.new()
	env.background_mode = Environment.BG_COLOR; env.background_color = Color("020811")
	env.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR; env.ambient_light_color = Color("18304a"); env.ambient_light_energy = 0.45
	env.fog_enabled = true; env.fog_light_color = Color("142836"); env.fog_density = 0.012
	world.environment = env; add_child(world)
	var moon := DirectionalLight3D.new(); moon.rotation_degrees = Vector3(-52,-28,0)
	moon.light_color = Color("7894b2"); moon.light_energy = 0.7; moon.shadow_enabled = true; add_child(moon)

func _house(origin: Vector3) -> void:
	var house := Node3D.new(); house.name = "DaraStiltHouse"; house.position = origin; add_child(house)
	var fy := 3.1; var wood := Color("4e2817")
	_box("Floor", Vector3(0,fy,0), Vector3(9,0.3,7), Color("211008"), house)
	for x in [-3.7,-1.25,1.25,3.7]:
		for z in [-2.7,2.7]: _post(Vector3(x,1.45,z),0.28,3.0,house)
	_box("BackWall",Vector3(0,fy+1.55,3.35),Vector3(9,3.1,0.25),wood,house)
	_box("LeftWall",Vector3(-4.4,fy+1.55,0),Vector3(0.25,3.1,7),wood,house)
	_box("RightWall",Vector3(4.4,fy+1.55,0),Vector3(0.25,3.1,7),wood,house)
	_box("FrontLeft",Vector3(-2.65,fy+1.55,-3.35),Vector3(3.6,3.1,0.25),wood,house)
	_box("FrontRight",Vector3(2.65,fy+1.55,-3.35),Vector3(3.6,3.1,0.25),wood,house)
	_box("Header",Vector3(0,fy+2.7,-3.35),Vector3(1.7,0.85,0.25),wood,house)
	var door := DoorScript.new(); door.position = Vector3(-0.72,fy,-3.48); house.add_child(door)
	for i in range(11): _box("Step",Vector3(0,0.15+i*0.28,-7.2+i*0.36),Vector3(2,0.24,0.65),Color("35180e"),house)
	var roof := _visual_box(Vector3(0,fy+3.7,0),Vector3(10.3,0.35,8.4),Color("160906"),house); roof.rotation_degrees.z = 0
	var lamp := OmniLight3D.new(); lamp.position = Vector3(-1,fy+2.2,-3.8); lamp.light_color = Color("ff7933"); lamp.light_energy = 2.7; lamp.omni_range = 8; house.add_child(lamp)

func _pagoda(origin: Vector3) -> void:
	var node := Node3D.new(); node.name = "VillagePagoda"; node.position = origin; add_child(node)
	var red := Color("59160e"); var gold := Color("b27619")
	_box("Foundation",Vector3(0,0.45,0),Vector3(15,0.9,18),Color("3b3530"),node)
	_box("Floor",Vector3(0,0.95,0),Vector3(14,0.15,17),Color("6b5140"),node)
	_box("Back",Vector3(0,3.6,8.2),Vector3(14,5.3,0.35),red,node)
	_box("Left",Vector3(-6.8,3.6,0),Vector3(0.35,5.3,16.5),red,node)
	_box("Right",Vector3(6.8,3.6,0),Vector3(0.35,5.3,16.5),red,node)
	_box("FrontL",Vector3(-4.7,3.6,-8.2),Vector3(4.2,5.3,0.35),red,node)
	_box("FrontR",Vector3(4.7,3.6,-8.2),Vector3(4.2,5.3,0.35),red,node)
	for x in [-5.4,5.4]:
		for z in [-6.5,0,6.5]: _post(Vector3(x,3.8,z),0.4,5.7,node,gold)
	for level in range(3):
		var roof := MeshInstance3D.new(); var pyramid := CylinderMesh.new()
		pyramid.top_radius=0; pyramid.bottom_radius=10.5-level*1.8; pyramid.height=1.7; pyramid.radial_segments=4
		roof.mesh=pyramid; roof.position=Vector3(0,7+level*1.1,0); roof.rotation_degrees.y=45; roof.material_override=_mat(red if level != 1 else gold); node.add_child(roof)
	var lamp := OmniLight3D.new(); lamp.position=Vector3(0,4,4); lamp.light_color=Color("ffb047"); lamp.light_energy=3; lamp.omni_range=12; node.add_child(lamp)

func _tree(pos: Vector3) -> void:
	var node:=Node3D.new(); node.position=pos; add_child(node); _post(Vector3(0,2.3,0),0.45,4.6,node,Color("21130d"))
	var crown:=MeshInstance3D.new(); var sphere:=SphereMesh.new(); sphere.radius=2; sphere.height=3.2
	crown.mesh=sphere; crown.position.y=5; crown.material_override=_mat(Color("071c14")); node.add_child(crown)

func _box(name:String,pos:Vector3,size:Vector3,color:Color,parent:Node=null) -> MeshInstance3D:
	if parent == null: parent = self
	var mesh_node:=_visual_box(pos,size,color,parent); mesh_node.name=name
	var body:=StaticBody3D.new(); body.position=pos; var collider:=CollisionShape3D.new(); var shape:=BoxShape3D.new(); shape.size=size
	collider.shape=shape; body.add_child(collider); parent.add_child(body); return mesh_node
func _visual_box(pos:Vector3,size:Vector3,color:Color,parent:Node) -> MeshInstance3D:
	var node:=MeshInstance3D.new(); var mesh:=BoxMesh.new(); mesh.size=size; node.mesh=mesh; node.position=pos; node.material_override=_mat(color); parent.add_child(node); return node
func _post(pos:Vector3,radius:float,height:float,parent:Node,color:=Color("35180e")) -> void:
	var mesh:=CylinderMesh.new(); mesh.top_radius=radius; mesh.bottom_radius=radius; mesh.height=height
	var node:=MeshInstance3D.new(); node.mesh=mesh; node.position=pos; node.material_override=_mat(color); parent.add_child(node)
	var body:=StaticBody3D.new(); body.position=pos; var collider:=CollisionShape3D.new(); var shape:=CylinderShape3D.new(); shape.radius=radius; shape.height=height; collider.shape=shape; body.add_child(collider); parent.add_child(body)
func _mat(color:Color) -> StandardMaterial3D:
	var material:=StandardMaterial3D.new(); material.albedo_color=color; material.roughness=0.93
	if color.a < 1: material.transparency=BaseMaterial3D.TRANSPARENCY_ALPHA
	return material
