extends AnimatableBody3D
var is_open := false
var busy := false
func _ready() -> void:
	var mesh_node := MeshInstance3D.new()
	var mesh := BoxMesh.new()
	mesh.size = Vector3(1.45, 2.35, 0.12)
	mesh_node.mesh = mesh
	mesh_node.position = Vector3(0.725, 1.175, 0)
	var mat := StandardMaterial3D.new()
	mat.albedo_color = Color("2b120a")
	mesh_node.material_override = mat
	add_child(mesh_node)
	var collider := CollisionShape3D.new()
	var shape := BoxShape3D.new()
	shape.size = mesh.size
	collider.shape = shape
	collider.position = mesh_node.position
	add_child(collider)
func get_interaction_prompt() -> String:
	return "Close door" if is_open else "Open door"
func interact(_player) -> void:
	if busy: return
	busy = true
	is_open = not is_open
	var tween := create_tween().set_trans(Tween.TRANS_SINE)
	tween.tween_property(self, "rotation:y", deg_to_rad(-100.0 if is_open else 0.0), 0.65)
	await tween.finished
	busy = false
