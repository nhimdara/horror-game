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
var prompt: Label
var battery_label: Label
var pitch := 0.0

func _ready() -> void:
	var collider := CollisionShape3D.new()
	var capsule := CapsuleShape3D.new()
	capsule.radius = 0.38; capsule.height = 1.8
	collider.shape = capsule; add_child(collider)
	head = Node3D.new(); head.position.y = 0.68; add_child(head)
	camera = Camera3D.new(); camera.current = true; head.add_child(camera)
	light = SpotLight3D.new(); light.light_color = Color("ffe0ae"); light.light_energy = 5.0
	light.spot_range = 28.0; light.spot_angle = 34.0; light.shadow_enabled = true; camera.add_child(light)
	ray = RayCast3D.new(); ray.target_position = Vector3(0, 0, -3.2)
	ray.collide_with_areas = true; camera.add_child(ray)
	_build_hud()
	Input.mouse_mode = Input.MOUSE_MODE_CAPTURED
	floor_snap_length = 0.45; floor_max_angle = deg_to_rad(48.0)

func _build_hud() -> void:
	var hud := CanvasLayer.new(); add_child(hud)
	var objectives := Label.new(); objectives.position = Vector2(20, 20)
	objectives.text = "CHAPTER 1  ស្រមោលនៅវត្ត\nThe Return to the Village\n\n○ Enter Dara's family stilt house\n○ Restore generator power\n○ Listen to Sreyneang's voicemail"
	objectives.add_theme_color_override("font_color", Color("e7d8bd")); objectives.add_theme_font_size_override("font_size", 16); hud.add_child(objectives)
	prompt = Label.new(); prompt.set_anchors_preset(Control.PRESET_CENTER_BOTTOM); prompt.position = Vector2(-180, -90)
	prompt.size = Vector2(360, 35); prompt.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	prompt.add_theme_color_override("font_color", Color("ffd27a")); hud.add_child(prompt)
	battery_label = Label.new(); battery_label.set_anchors_preset(Control.PRESET_BOTTOM_LEFT)
	battery_label.position = Vector2(22, -50); battery_label.add_theme_color_override("font_color", Color("ff792d")); hud.add_child(battery_label)
	var crosshair := Label.new(); crosshair.set_anchors_preset(Control.PRESET_CENTER); crosshair.text = "+"
	crosshair.add_theme_color_override("font_color", Color("ffad58")); hud.add_child(crosshair)

func _unhandled_input(event: InputEvent) -> void:
	if event is InputEventMouseMotion and can_move and Input.mouse_mode == Input.MOUSE_MODE_CAPTURED:
		rotate_y(-event.relative.x * mouse_sensitivity)
		pitch = clamp(pitch - event.relative.y * mouse_sensitivity, -1.35, 1.35); head.rotation.x = pitch
	if event.is_action_pressed("ui_cancel"):
		Input.mouse_mode = Input.MOUSE_MODE_VISIBLE if Input.mouse_mode == Input.MOUSE_MODE_CAPTURED else Input.MOUSE_MODE_CAPTURED
	if event.is_action_pressed("flashlight") and battery > 0:
		light.visible = not light.visible
	if event.is_action_pressed("interact") and ray.is_colliding():
		var target = ray.get_collider()
		if target.has_method("interact"): target.interact(self)

func _physics_process(delta: float) -> void:
	velocity.y = -0.2 if is_on_floor() else velocity.y - 18.0 * delta
	var input := Input.get_vector("move_left", "move_right", "move_forward", "move_back") if can_move else Vector2.ZERO
	var direction := (transform.basis * Vector3(input.x, 0, input.y)).normalized()
	var speed := sprint_speed if Input.is_action_pressed("sprint") else walk_speed
	velocity.x = move_toward(velocity.x, direction.x * speed, 20.0 * delta)
	velocity.z = move_toward(velocity.z, direction.z * speed, 20.0 * delta)
	move_and_slide()
	if light.visible:
		battery = maxf(0, battery - delta * 0.42)
		if battery <= 0: light.visible = false
	battery_label.text = "FLASHLIGHT %d%%  [F]" % roundi(battery)
	prompt.text = ""
	if ray.is_colliding():
		var target = ray.get_collider()
		if target.has_method("get_interaction_prompt"): prompt.text = "[E] " + target.get_interaction_prompt()

func play_jumpscare(_ghost: Node3D) -> void:
	if not can_move: return
	can_move = false
	var overlay := ColorRect.new(); overlay.color = Color(0.5, 0, 0, 0.85)
	overlay.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT); get_node("CanvasLayer").add_child(overlay)
	var face := Label.new(); face.text = "ស្រីនាង"; face.add_theme_font_size_override("font_size", 90)
	face.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; face.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	face.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT); overlay.add_child(face)
	await get_tree().create_timer(0.65).timeout
	overlay.queue_free(); can_move = true; jumpscare_finished.emit()
