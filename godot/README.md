# Shadows of the Pagoda - Godot 4 Port

This is the native Godot migration. The existing React/Three.js version in the repository root is preserved.

Included: first-person movement, sprint/crouch, flashlight battery, interaction ray, animated door, solid floors/walls/objects, walkable house steps, Cambodian stilt house, pagoda, trees, fog, chapter HUD, and a non-lethal wandering/chasing ghost with a Slendrina-style jumpscare.

## Run

1. Install Godot 4.3 or newer.
2. In Godot Project Manager choose **Import**.
3. Select `godot/project.godot`.
4. Press F6/F5.

Controls: WASD move, Shift sprint, C crouch, E interact, F flashlight, Esc release mouse.

The environment currently uses procedural meshes so the project has no external model-license dependency. Imported `.glb` models can later replace these meshes while keeping the existing collision bodies and scripts.
