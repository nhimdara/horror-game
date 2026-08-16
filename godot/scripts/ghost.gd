extends CharacterBody3D
signal jumpscare_started(ghost: Node3D)
enum State { WANDER, WATCH, CHASE, COOLDOWN }
var player: CharacterBody3D
var state := State.WANDER
var target := Vector3.ZERO
var timer := 0.0
var rng := RandomNumberGenerator.new()

func _ready() -> void:
	rng.randomize(); _build_model(); _new_target()

func _build_model() -> void:
	var collider := CollisionShape3D.new(); var shape := CapsuleShape3D.new()
	shape.radius = 0.35; shape.height = 1.8; collider.shape = shape; add_child(collider)
	var dress := MeshInstance3D.new(); var cone := CylinderMesh.new()
	cone.top_radius = 0.27; cone.bottom_radius = 0.6; cone.height = 1.5; cone.radial_segments = 20
	dress.mesh = cone; dress.position.y = 0.22; dress.material_override = _mat(Color("aaa9a2")); add_child(dress)
	var head := MeshInstance3D.new(); var sphere := SphereMesh.new()
	sphere.radius = 0.25; sphere.height = 0.5; head.mesh = sphere; head.position.y = 1.35
	head.material_override = _mat(Color("b9c3ba")); add_child(head)
	var hair := MeshInstance3D.new(); var hair_mesh := SphereMesh.new()
	hair_mesh.radius = 0.29; hair_mesh.height = 0.68; hair.mesh = hair_mesh; hair.position = Vector3(0, 1.4, 0.08)
	hair.material_override = _mat(Color("050505")); add_child(hair)
	for x in [-0.09, 0.09]:
		var eye := MeshInstance3D.new(); var eye_mesh := SphereMesh.new()
		eye_mesh.radius = 0.035; eye_mesh.height = 0.07; eye.mesh = eye_mesh; eye.position = Vector3(x, 1.4, -0.24)
		var glow := _mat(Color.WHITE); glow.emission_enabled = true; glow.emission = Color.WHITE; eye.material_override = glow; add_child(eye)
	var aura := OmniLight3D.new(); aura.light_color = Color("8bc6c3"); aura.light_energy = 1.0; aura.omni_range = 3.0; add_child(aura)

func _physics_process(delta: float) -> void:
	if not player: return
	timer += delta
	var distance := global_position.distance_to(player.global_position)
	if state == State.WANDER:
		_move(target, 1.2, delta)
		if global_position.distance_to(target) < 1 or timer > 8: _new_target()
		if distance < 15: state = State.WATCH; timer = 0
	elif state == State.WATCH:
		look_at(Vector3(player.global_position.x, global_position.y, player.global_position.z)); velocity = Vector3.ZERO
		if timer > 1.1: state = State.CHASE
	elif state == State.CHASE:
		_move(player.global_position, 4.0, delta)
		if distance < 1.7:
			state = State.COOLDOWN; visible = false; jumpscare_started.emit(self)

func _move(destination: Vector3, speed: float, delta: float) -> void:
	var flat := Vector3(destination.x, global_position.y, destination.z)
	var direction := global_position.direction_to(flat)
	velocity.x = direction.x * speed; velocity.z = direction.z * speed
	velocity.y = -0.2 if is_on_floor() else velocity.y - 18.0 * delta
	if direction.length_squared() > 0.01: look_at(flat)
	move_and_slide()

func _new_target() -> void:
	target = Vector3(rng.randf_range(-22, 22), 1, rng.randf_range(-22, 22)); timer = 0

func relocate_after_scare() -> void:
	global_position = player.global_position + Vector3(rng.randf_range(14, 20), 1, rng.randf_range(14, 20))
	visible = true; state = State.WANDER; _new_target()

func _mat(color: Color) -> StandardMaterial3D:
	var material := StandardMaterial3D.new(); material.albedo_color = color; material.roughness = 0.9; return material
