extends CharacterBody3D

signal jumpscare_finished

@export var walk_speed := 4.2
@export var sprint_speed := 7.0
@export var mouse_sensitivity := 0.0022

var battery := 100.0
var can_move := true

var head: Node3D
var camera: Camera3D
var light: SpotLight3D
var ray: RayCast3D

var hud: CanvasLayer
var prompt: Label
var battery_label: Label

var pitch := 0.0


func _ready() -> void:
	# =========================
	# PLAYER COLLIDER
	# =========================
	var collider := CollisionShape3D.new()
	var capsule := CapsuleShape3D.new()

	capsule.radius = 0.38
	capsule.height = 1.8

	collider.shape = capsule
	add_child(collider)

	# =========================
	# HEAD
	# =========================
	head = Node3D.new()
	head.name = "Head"
	head.position.y = 0.68
	add_child(head)

	# =========================
	# CAMERA
	# =========================
	camera = Camera3D.new()
	camera.name = "Camera3D"
	camera.current = true
	head.add_child(camera)

	# =========================
	# FLASHLIGHT
	# =========================
	light = SpotLight3D.new()
	light.name = "Flashlight"

	light.light_color = Color("ffe0ae")
	light.light_energy = 5.0
	light.spot_range = 28.0
	light.spot_angle = 34.0
	light.shadow_enabled = true

	camera.add_child(light)

	# =========================
	# RAYCAST
	# =========================
	ray = RayCast3D.new()
	ray.name = "InteractionRay"
	ray.target_position = Vector3(0, 0, -3.2)
	ray.collide_with_areas = true
	ray.collide_with_bodies = true

	camera.add_child(ray)

	# =========================
	# HUD
	# =========================
	_build_hud()

	# =========================
	# MOUSE
	# =========================
	Input.mouse_mode = Input.MOUSE_MODE_CAPTURED

	# =========================
	# MOVEMENT SETTINGS
	# =========================
	floor_snap_length = 0.45
	floor_max_angle = deg_to_rad(48.0)


func _build_hud() -> void:
	hud = CanvasLayer.new()
	hud.name = "HUD"
	add_child(hud)

	# =========================
	# OBJECTIVES
	# =========================
	var objectives := Label.new()

	objectives.position = Vector2(20, 20)

	objectives.text = """CHAPTER 1  ស្រមោលនៅវត្ត
The Return to the Village

○ Enter Dara's family stilt house
○ Restore generator power
○ Listen to Sreyneang's voicemail"""

	objectives.add_theme_color_override(
		"font_color",
		Color("e7d8bd")
	)

	objectives.add_theme_font_size_override(
		"font_size",
		16
	)

	hud.add_child(objectives)

	# =========================
	# INTERACTION PROMPT
	# =========================
	prompt = Label.new()

	prompt.set_anchors_preset(Control.PRESET_CENTER_BOTTOM)
	prompt.position = Vector2(-180, -90)
	prompt.size = Vector2(360, 35)

	prompt.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER

	prompt.add_theme_color_override(
		"font_color",
		Color("ffd27a")
	)

	hud.add_child(prompt)

	# =========================
	# BATTERY
	# =========================
	battery_label = Label.new()

	battery_label.set_anchors_preset(Control.PRESET_BOTTOM_LEFT)
	battery_label.position = Vector2(22, -50)

	battery_label.add_theme_color_override(
		"font_color",
		Color("ff792d")
	)

	hud.add_child(battery_label)

	# =========================
	# CROSSHAIR
	# =========================
	var crosshair := Label.new()

	crosshair.set_anchors_preset(Control.PRESET_CENTER)
	crosshair.text = "+"

	crosshair.add_theme_color_override(
		"font_color",
		Color("ffad58")
	)

	hud.add_child(crosshair)


func _unhandled_input(event: InputEvent) -> void:
	# =========================
	# MOUSE LOOK
	# =========================
	if (
		event is InputEventMouseMotion
		and can_move
		and Input.mouse_mode == Input.MOUSE_MODE_CAPTURED
	):
		rotate_y(-event.relative.x * mouse_sensitivity)

		pitch = clamp(
			pitch - event.relative.y * mouse_sensitivity,
			-1.35,
			1.35
		)

		head.rotation.x = pitch

	# =========================
	# ESCAPE / MOUSE
	# =========================
	if event.is_action_pressed("ui_cancel"):
		if Input.mouse_mode == Input.MOUSE_MODE_CAPTURED:
			Input.mouse_mode = Input.MOUSE_MODE_VISIBLE
		else:
			Input.mouse_mode = Input.MOUSE_MODE_CAPTURED

	# =========================
	# FLASHLIGHT
	# =========================
	if event.is_action_pressed("flashlight"):
		if battery > 0.0:
			light.visible = not light.visible

	# =========================
	# INTERACT
	# =========================
	if event.is_action_pressed("interact"):
		if ray.is_colliding():
			var target := ray.get_collider()

			if target != null and target.has_method("interact"):
				target.interact(self)


func _physics_process(delta: float) -> void:
	# =========================
	# GRAVITY
	# =========================
	if is_on_floor():
		velocity.y = -0.2
	else:
		velocity.y -= 18.0 * delta

	# =========================
	# MOVEMENT INPUT
	# =========================
	var input := Vector2.ZERO

	if can_move:
		input = Input.get_vector(
			"move_left",
			"move_right",
			"move_forward",
			"move_back"
		)

	# =========================
	# MOVEMENT DIRECTION
	# =========================
	var direction := (
		transform.basis *
		Vector3(input.x, 0.0, input.y)
	).normalized()

	# =========================
	# WALK / SPRINT
	# =========================
	var speed := walk_speed

	if Input.is_action_pressed("sprint"):
		speed = sprint_speed

	# =========================
	# SMOOTH MOVEMENT
	# =========================
	velocity.x = move_toward(
		velocity.x,
		direction.x * speed,
		20.0 * delta
	)

	velocity.z = move_toward(
		velocity.z,
		direction.z * speed,
		20.0 * delta
	)

	move_and_slide()

	# =========================
	# FLASHLIGHT BATTERY
	# =========================
	if light.visible and can_move:
		battery = maxf(
			0.0,
			battery - delta * 0.42
		)

		if battery <= 0.0:
			light.visible = false

	# =========================
	# BATTERY UI
	# =========================
	battery_label.text = (
		"FLASHLIGHT %d%%  [F]"
		% roundi(battery)
	)

	# =========================
	# INTERACTION PROMPT
	# =========================
	prompt.text = ""

	if ray.is_colliding():
		var target := ray.get_collider()

		if target != null:
			if target.has_method("get_interaction_prompt"):
				prompt.text = (
					"[E] "
					+ str(target.get_interaction_prompt())
				)


func play_jumpscare(_ghost: Node3D) -> void:
	# =========================
	# PREVENT DOUBLE JUMPSCARE
	# =========================
	if not can_move:
		return

	can_move = false

	# =========================
	# RED SCREEN
	# =========================
	var overlay := ColorRect.new()

	overlay.color = Color(
		0.5,
		0.0,
		0.0,
		0.85
	)

	overlay.set_anchors_and_offsets_preset(
		Control.PRESET_FULL_RECT
	)

	hud.add_child(overlay)

	# =========================
	# GHOST NAME / FACE
	# =========================
	var face := Label.new()

	face.text = "ស្រីនាង"

	face.add_theme_font_size_override(
		"font_size",
		90
	)

	face.horizontal_alignment = (
		HORIZONTAL_ALIGNMENT_CENTER
	)

	face.vertical_alignment = (
		VERTICAL_ALIGNMENT_CENTER
	)

	face.set_anchors_and_offsets_preset(
		Control.PRESET_FULL_RECT
	)

	overlay.add_child(face)

	# =========================
	# JUMPSCARE DURATION
	# =========================
	await get_tree().create_timer(0.65).timeout

	# =========================
	# REMOVE OVERLAY
	# =========================
	if is_instance_valid(overlay):
		overlay.queue_free()

	can_move = true

	jumpscare_finished.emit()
