extends Node3D
@onready var player = $Player
@onready var ghost = $Ghost
func _ready() -> void:
	_setup_inputs()
	ghost.player = player
	ghost.jumpscare_started.connect(player.play_jumpscare)
	player.jumpscare_finished.connect(ghost.relocate_after_scare)

func _setup_inputs() -> void:
	_bind_key("move_forward", KEY_W)
	_bind_key("move_back", KEY_S)
	_bind_key("move_left", KEY_A)
	_bind_key("move_right", KEY_D)
	_bind_key("sprint", KEY_SHIFT)
	_bind_key("crouch", KEY_C)
	_bind_key("interact", KEY_E)
	_bind_key("flashlight", KEY_F)

func _bind_key(action: StringName, key: Key) -> void:
	if not InputMap.has_action(action): InputMap.add_action(action)
	if InputMap.action_get_events(action).is_empty():
		var event := InputEventKey.new()
		event.physical_keycode = key
		InputMap.action_add_event(action, event)

