extends Node
signal objective_changed
var chapter_title := "CHAPTER 1 - The Return to the Village"
var objectives := [
	{"text": "Enter Dara's family stilt house", "done": false},
	{"text": "Restore generator power", "done": false},
	{"text": "Listen to Sreyneang's voicemail", "done": false}
]
var inventory: Array[String] = []
func complete_objective(index: int) -> void:
	if index >= 0 and index < objectives.size():
		objectives[index].done = true
		objective_changed.emit()

