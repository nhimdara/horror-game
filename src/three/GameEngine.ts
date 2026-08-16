import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { WorldBuilder, InteractiveObject } from './WorldBuilder';
import { GhostController } from './GhostController';
import { horrorAudio } from '../audio/HorrorAudioEngine';
import { InventoryItem } from '../types';

export interface GameEngineCallbacks {
  onBatteryChange: (battery: number) => void;
  onFlashlightToggle: (isOn: boolean) => void;
  onInteractionPrompt: (prompt: string | null, promptKhmer: string | null, targetObj: InteractiveObject | null) => void;
  onItemPickedUp: (item: InventoryItem) => void;
  onHidingStateChange: (isHiding: boolean, spotName?: string) => void;
  onTriggerModal: (modalType: 'RADIO' | 'NOTE' | 'BELL_PUZZLE' | 'SANCTUM_PUZZLE' | 'PHONE', data?: unknown) => void;
  onGameOver: () => void;
  onChapterProgress: (chapterId: number, objectiveId: string) => void;
  onHeartbeatPulse: (intensity: number) => void;
}

export class GameEngine {
  public container: HTMLElement;
  public scene: THREE.Scene;
  public camera: THREE.PerspectiveCamera;
  public renderer: THREE.WebGLRenderer;
  private composer: EffectComposer;
  public worldBuilder: WorldBuilder;
  public ghostController: GhostController;

  // Flashlight
  public flashlight: THREE.SpotLight;
  public flashlightTarget: THREE.Object3D;
  private flashlightFill: THREE.PointLight;
  public isFlashlightOn = true;
  public batteryLevel = 88; // 0 to 100%

  // Player Physics & Movement
  public playerPosition = new THREE.Vector3(0, 1.7, 10);
  private playerVelocity = new THREE.Vector3();
  private moveSpeed = 4.2;
  private sprintMultiplier = 1.65;
  private isCrouching = false;
  private isSprinting = false;
  public isHiding = false;
  public currentHidingSpot: string | null = null;

  // Input states
  private keys: Record<string, boolean> = {};
  public isPointerLocked = false;
  private pitch = 0;
  private yaw = 0;
  private mouseSensitivity = 0.0022;

  // Timers & Audio
  private clock = new THREE.Clock();
  private footstepTimer = 0;
  private raycaster = new THREE.Raycaster();
  private currentInteractiveTarget: InteractiveObject | null = null;
  private completedTriggers = new Set<string>();
  private collectedItems = new Set<string>();
  private placedOfferings = new Set<string>();
  private isPaused = false;
  private animatedDoors = new Set<THREE.Object3D>();
  private playerFloorHeight = 0;
  private jumpscareTimer = 0;
  private jumpscareCooldown = 0;

  // Callbacks
  public callbacks: GameEngineCallbacks;
  private animationFrameId: number | null = null;

  constructor(container: HTMLElement, callbacks: GameEngineCallbacks) {
    this.container = container;
    this.callbacks = callbacks;

    // Scene & Camera
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(
      72,
      container.clientWidth / container.clientHeight,
      0.1,
      180
    );
    this.camera.position.copy(this.playerPosition);

    // WebGL Renderer with Shadows & Tonemapping
    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setSize(container.clientWidth, container.clientHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.42;

    container.appendChild(this.renderer.domElement);

    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    const bloom = new UnrealBloomPass(
      new THREE.Vector2(container.clientWidth, container.clientHeight),
      0.34,
      0.7,
      0.86
    );
    this.composer.addPass(bloom);
    this.composer.addPass(new OutputPass());

    // World & Ghost
    this.worldBuilder = new WorldBuilder(this.scene);
    this.worldBuilder.buildAll();

    this.ghostController = new GhostController(this.scene, this.worldBuilder.collisionBoxes);
    this.ghostController.onPlayerCaught = () => {
      if (this.jumpscareCooldown > 0) return;
      horrorAudio.playJumpscareStinger();
      const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(this.camera.quaternion);
      this.ghostController.ghostGroup.position.set(
        this.camera.position.x + forward.x * 1.05,
        this.playerFloorHeight,
        this.camera.position.z + forward.z * 1.05
      );
      this.ghostController.ghostGroup.visible = true;
      this.ghostController.setState('WATCH');
      this.jumpscareTimer = 0.72;
      this.jumpscareCooldown = 9;
      this.callbacks.onHeartbeatPulse(1);
    };

    // Flashlight Setup
    this.flashlightTarget = new THREE.Object3D();
    this.scene.add(this.flashlightTarget);

    this.flashlight = new THREE.SpotLight(0xffe8bd, 5.2, 34, Math.PI / 5.5, 0.48, 1.15);
    this.flashlight.castShadow = true;
    this.flashlight.shadow.mapSize.width = 512;
    this.flashlight.shadow.mapSize.height = 512;
    this.flashlight.target = this.flashlightTarget;
    this.scene.add(this.flashlight);

    // Soft bounced light makes nearby architecture readable without flattening the night scene.
    this.flashlightFill = new THREE.PointLight(0xffd6a0, 0.85, 8, 1.8);
    this.scene.add(this.flashlightFill);

    this.bindEvents();
    this.startLoop();
  }

  private bindEvents() {
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
    window.addEventListener('resize', this.handleResize);
    document.addEventListener('pointerlockchange', this.handlePointerLockChange);

    this.renderer.domElement.addEventListener('click', () => {
      if (!this.isPointerLocked) {
        this.renderer.domElement.requestPointerLock();
      } else {
        this.attemptInteraction();
      }
    });

    document.addEventListener('mousemove', this.handleMouseMove);
  }

  private handleKeyDown = (e: KeyboardEvent) => {
    this.keys[e.code] = true;

    // Flashlight Toggle
    if (e.code === 'KeyF') {
      this.toggleFlashlight();
    }

    // Interact Key
    if (e.code === 'KeyE') {
      this.attemptInteraction();
    }

    // Radio Shortcut
    if (e.code === 'KeyR') {
      this.callbacks.onTriggerModal('RADIO');
    }

    // Unhide
    if (this.isHiding && (e.code === 'KeyE' || e.code === 'KeyW' || e.code === 'KeyS')) {
      this.exitHiding();
    }
  };

  private handleKeyUp = (e: KeyboardEvent) => {
    this.keys[e.code] = false;
  };

  private handleMouseMove = (e: MouseEvent) => {
    if (!this.isPointerLocked) return;

    this.yaw -= e.movementX * this.mouseSensitivity;
    this.pitch -= e.movementY * this.mouseSensitivity;

    // Clamp vertical look angle
    this.pitch = Math.max(-Math.PI / 2.2, Math.min(Math.PI / 2.2, this.pitch));

    const euler = new THREE.Euler(0, 0, 0, 'YXZ');
    euler.x = this.pitch;
    euler.y = this.yaw;
    this.camera.quaternion.setFromEuler(euler);
  };

  private handlePointerLockChange = () => {
    this.isPointerLocked = document.pointerLockElement === this.renderer.domElement;
  };

  private handleResize = () => {
    if (!this.container) return;
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
    this.composer.setSize(width, height);
  };

  public toggleFlashlight() {
    if (this.batteryLevel <= 0 && !this.isFlashlightOn) return;
    this.isFlashlightOn = !this.isFlashlightOn;
    this.flashlight.intensity = this.isFlashlightOn ? 5.2 : 0;
    this.flashlightFill.intensity = this.isFlashlightOn ? 0.85 : 0;
    horrorAudio.playFlashlightClick(this.isFlashlightOn);
    this.callbacks.onFlashlightToggle(this.isFlashlightOn);
  }

  public rechargeFlashlight(amount = 45) {
    this.batteryLevel = Math.min(100, this.batteryLevel + amount);
    this.callbacks.onBatteryChange(this.batteryLevel);
    if (!this.isFlashlightOn && this.batteryLevel > 0) {
      this.toggleFlashlight();
    }
  }

  public teleportTo(x: number, y: number, z: number) {
    this.playerPosition.set(x, y, z);
    this.camera.position.copy(this.playerPosition);
  }

  public setPaused(paused: boolean) {
    this.isPaused = paused;
    if (paused && document.pointerLockElement === this.renderer.domElement) document.exitPointerLock();
  }

  public enterHiding(spotName: string) {
    this.isHiding = true;
    this.currentHidingSpot = spotName;
    if (this.isFlashlightOn) {
      this.toggleFlashlight();
    }
    this.callbacks.onHidingStateChange(true, spotName);
  }

  public exitHiding() {
    this.isHiding = false;
    this.currentHidingSpot = null;
    this.callbacks.onHidingStateChange(false);
  }

  public attemptInteraction() {
    if (!this.currentInteractiveTarget) return;
    const target = this.currentInteractiveTarget;

    switch (target.interactionType) {
      case 'PICKUP':
        horrorAudio.playItemPickup();
        if (target.itemId === 'generator_fuse') {
          this.collectedItems.add('generator_fuse');
          this.callbacks.onItemPickedUp({
            id: 'generator_fuse',
            name: 'Generator Fuse',
            nameKhmer: 'ឌុយម៉ាស៊ីនភ្លើង',
            description: 'A heavy brass fuse needed to restore power to Dara\'s family house generator.',
            category: 'PUZZLE',
            icon: 'zap',
          });
        } else if (target.itemId === 'pagoda_key') {
          this.collectedItems.add('pagoda_key');
          this.callbacks.onItemPickedUp({
            id: 'pagoda_key',
            name: 'Ancient Pagoda Iron Key',
            nameKhmer: 'សោដែកបុរាណវត្តចាស់',
            description: 'A weathered iron key marked with ancient Khmer lotus motifs.',
            category: 'KEY',
            icon: 'key',
          });
          this.callbacks.onChapterProgress(3, 'c3_key');
        } else if (target.itemId === 'offering_lotus') {
          this.collectedItems.add('offering_lotus');
          this.callbacks.onItemPickedUp({
            id: 'offering_lotus',
            name: 'Sacred White Lotus',
            nameKhmer: 'ផ្កាឈូកសក្ការៈ',
            description: 'A pure white lotus flower used in Buddhist ancestral rites.',
            category: 'OFFERING',
            icon: 'flower',
          });
        } else if (target.itemId === 'offering_incense') {
          this.collectedItems.add('offering_incense');
          this.callbacks.onItemPickedUp({
            id: 'offering_incense',
            name: 'Sandalwood Incense',
            nameKhmer: 'ធូបក្រអូប',
            description: 'Fragrant incense sticks for calming wandering spirits.',
            category: 'OFFERING',
            icon: 'flame',
          });
        } else if (target.itemId === 'offering_candle') {
          this.collectedItems.add('offering_candle');
          this.callbacks.onItemPickedUp({
            id: 'offering_candle',
            name: 'Beeswax Candle',
            nameKhmer: 'ទៀនឃ្មុំលឿង',
            description: 'Traditional yellow candle to illuminate the path for departed souls.',
            category: 'OFFERING',
            icon: 'sun',
          });
        }

        if (['offering_lotus', 'offering_incense', 'offering_candle'].every((id) => this.collectedItems.has(id))) {
          this.callbacks.onChapterProgress(4, 'c4_offerings');
        }

        // Remove mesh from interactive list & hide
        target.mesh.visible = false;
        const idx = this.worldBuilder.interactiveObjects.indexOf(target);
        if (idx > -1) this.worldBuilder.interactiveObjects.splice(idx, 1);
        this.currentInteractiveTarget = null;
        this.callbacks.onInteractionPrompt(null, null, null);
        break;

      case 'SWITCH':
        if (target.id === 'dara_phone') {
          this.callbacks.onTriggerModal('PHONE');
          this.callbacks.onChapterProgress(1, 'c1_phone');
          // Trigger Neang Srey first apparition!
          this.ghostController.spawnAt(-10, -22, 'WATCH');
        } else if (target.id === 'generator_fuse_box') {
          if (this.collectedItems.has('generator_fuse')) {
            horrorAudio.playPuzzleSuccess();
            this.callbacks.onChapterProgress(1, 'c1_fuse');
          }
        }
        break;

      case 'DOOR': {
        const door = target.mesh;
        const opening = !door.userData.isOpen;
        door.userData.isOpen = opening;
        door.userData.targetRotation = opening ? -1.28 : 0;
        this.animatedDoors.add(door);
        const collider = door.userData.collider as THREE.Box3 | undefined;
        if (collider) {
          const colliderIndex = this.worldBuilder.collisionBoxes.indexOf(collider);
          if (opening && colliderIndex >= 0) this.worldBuilder.collisionBoxes.splice(colliderIndex, 1);
          if (!opening && colliderIndex < 0) this.worldBuilder.collisionBoxes.push(collider);
        }
        target.prompt = opening ? 'Press [E] to close the wooden door' : 'Press [E] to open the wooden door';
        target.promptKhmer = opening ? 'ចុច [E] ដើម្បីបិទទ្វារឈើ' : 'ចុច [E] ដើម្បីបើកទ្វារឈើ';
        horrorAudio.playDoorCreak(opening);
        this.callbacks.onInteractionPrompt(target.prompt, target.promptKhmer, target);
        break;
      }

      case 'RADIO':
        this.callbacks.onTriggerModal('RADIO');
        this.callbacks.onChapterProgress(2, 'c2_radio');
        break;

      case 'NOTE':
        this.callbacks.onTriggerModal('NOTE', target.data);
        if (target.id === 'sister_notebook') {
          this.callbacks.onChapterProgress(2, 'c2_notebook');
        } else if (target.id === 'monk_diary') {
          this.callbacks.onChapterProgress(3, 'c3_monk_journal');
        } else if (target.id === 'hidden_diary') {
          this.callbacks.onChapterProgress(4, 'c4_diary');
        }
        break;

      case 'BELL': {
        const tone = (target.data?.tone as 'LOW' | 'MED' | 'HIGH') || 'MED';
        horrorAudio.playTempleBell(tone);
        this.callbacks.onTriggerModal('BELL_PUZZLE', { bellStruck: tone });
        break;
      }

      case 'STUPA':
        {
          const needed = `offering_${String(target.data?.offeringRequired)}`;
          if (this.collectedItems.has(needed)) {
            this.placedOfferings.add(needed);
            horrorAudio.playTempleBell('HIGH');
            if (this.placedOfferings.size === 3) this.callbacks.onChapterProgress(4, 'c4_stupas');
          }
        }
        break;

      case 'SANCTUM_SEAL':
        if (target.id === 'secret_floor_hatch') {
          this.callbacks.onChapterProgress(5, 'c5_enter_sanctum');
          this.teleportTo(0, -16.3, -38);
          this.ghostController.spawnAt(0, -51, 'WATCH');
        } else {
          this.callbacks.onChapterProgress(5, 'c5_trinity_puzzle');
          this.callbacks.onTriggerModal('SANCTUM_PUZZLE');
        }
        break;

      case 'HIDING':
        this.enterHiding('Teak Wooden Wardrobe');
        break;
    }
  }

  private updatePlayer(delta: number) {
    if (this.isPaused) return;
    if (this.isHiding) {
      // While hiding, tension heartbeat plays
      horrorAudio.updateHeartbeat(115, true);
      this.callbacks.onHeartbeatPulse(0.7);
      return;
    }

    this.isSprinting = !!(this.keys['ShiftLeft'] || this.keys['ShiftRight']);
    this.isCrouching = !!(this.keys['KeyC'] || this.keys['ControlLeft']);

    const currentSpeed = this.moveSpeed * (this.isSprinting ? this.sprintMultiplier : this.isCrouching ? 0.6 : 1.0);

    const moveVector = new THREE.Vector3();
    if (this.keys['KeyW'] || this.keys['ArrowUp']) moveVector.z -= 1;
    if (this.keys['KeyS'] || this.keys['ArrowDown']) moveVector.z += 1;
    if (this.keys['KeyA'] || this.keys['ArrowLeft']) moveVector.x -= 1;
    if (this.keys['KeyD'] || this.keys['ArrowRight']) moveVector.x += 1;

    const isMoving = moveVector.lengthSq() > 0;
    if (isMoving) {
      moveVector.normalize();
      // Rotate by camera yaw
      moveVector.applyAxisAngle(new THREE.Vector3(0, 1, 0), this.yaw);
      this.movePlayerWithCollisions(moveVector, currentSpeed * delta);

      // Footstep sound coordination
      this.footstepTimer += delta * (this.isSprinting ? 1.6 : 1.0);
      if (this.footstepTimer > 0.48) {
        this.footstepTimer = 0;
        const surface = this.playerPosition.z < -30 ? 'STONE' : this.playerPosition.y > 1.8 ? 'WOOD' : 'DIRT';
        horrorAudio.playFootstep(surface, this.isSprinting);
      }
    }

    // Head bobbing & camera height
    this.playerFloorHeight = this.getWalkableFloorHeight();
    this.playerPosition.y = this.playerFloorHeight;
    const targetHeight = this.isCrouching ? 1.1 : 1.7;
    const bobOffset = isMoving ? Math.sin(this.clock.getElapsedTime() * (this.isSprinting ? 14 : 9)) * 0.05 : 0;
    this.camera.position.set(this.playerPosition.x, this.playerFloorHeight + targetHeight + bobOffset, this.playerPosition.z);

    this.updateLocationProgress();

    // Update Flashlight position & aiming
    this.flashlight.position.copy(this.camera.position);
    this.flashlightFill.position.copy(this.camera.position);
    const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(this.camera.quaternion);
    this.flashlightTarget.position.copy(this.camera.position).add(forward.multiplyScalar(10));

    // Drain Flashlight Battery
    if (this.isFlashlightOn) {
      this.batteryLevel = Math.max(0, this.batteryLevel - delta * 0.45);
      this.callbacks.onBatteryChange(this.batteryLevel);
      if (this.batteryLevel <= 0) {
        this.toggleFlashlight();
      }
    }
  }

  private getWalkableFloorHeight() {
    // The underground sanctum shares the pagoda's X/Z footprint, so preserve
    // its lower level whenever the player has entered through the altar hatch.
    if (this.playerPosition.y < -5 || this.playerFloorHeight < -5) {
      const insideSanctum = Math.abs(this.playerPosition.x) <= 8.6
        && this.playerPosition.z >= -53.7
        && this.playerPosition.z <= -36.3;
      if (insideSanctum) return -17.78;
    }

    const localX = this.playerPosition.x + 10;
    const localZ = this.playerPosition.z + 8;
    const onStairs = Math.abs(localX) <= 1.15 && localZ >= 3.65 && localZ <= 6.65;
    if (onStairs) return THREE.MathUtils.clamp((6.35 - localZ) / 2.42, 0, 1) * 2.2;
    const overHouseDeck = Math.abs(localX) <= 3.45 && localZ >= -3.5 && localZ <= 4.25;
    if (overHouseDeck && this.playerFloorHeight > 1.05) return 2.2;

    // The temple base is raised above the village terrain. Keep the player's
    // feet on its tiled surface rather than allowing the camera into the mesh.
    const insidePagoda = Math.abs(this.playerPosition.x) <= 6.65
      && this.playerPosition.z >= -54.7
      && this.playerPosition.z <= -35.05;
    if (insidePagoda) return 1.235;

    // Smooth processional step/ramp through the open pagoda doorway.
    const onPagodaEntrance = Math.abs(this.playerPosition.x) <= 2.6
      && this.playerPosition.z < -33.55
      && this.playerPosition.z > -35.1;
    if (onPagodaEntrance) {
      const progress = THREE.MathUtils.clamp((-this.playerPosition.z - 33.55) / 1.55, 0, 1);
      return progress * 1.235;
    }
    return 0;
  }

  private updateDoorAnimations(delta: number) {
    this.animatedDoors.forEach((door) => {
      const target = Number(door.userData.targetRotation ?? 0);
      door.rotation.y = THREE.MathUtils.damp(door.rotation.y, target, 8, delta);
      if (Math.abs(door.rotation.y - target) < 0.003) {
        door.rotation.y = target;
        this.animatedDoors.delete(door);
      }
    });
  }

  private updateJumpscare(delta: number) {
    this.jumpscareCooldown = Math.max(0, this.jumpscareCooldown - delta);
    if (this.jumpscareTimer <= 0) return;
    this.jumpscareTimer -= delta;
    const strength = Math.min(1, this.jumpscareTimer / 0.28) * 0.055;
    this.camera.position.x += (Math.random() - 0.5) * strength;
    this.camera.position.y += (Math.random() - 0.5) * strength;
    if (this.jumpscareTimer <= 0) {
      this.ghostController.relocateGhostNear(this.playerPosition, 18 + Math.random() * 8);
      this.ghostController.setState('PATROL');
      this.callbacks.onHeartbeatPulse(0);
    }
  }

  private movePlayerWithCollisions(direction: THREE.Vector3, distance: number) {
    const start = this.playerPosition.clone();
    const desired = start.clone().addScaledVector(direction, distance);
    desired.x = THREE.MathUtils.clamp(desired.x, -112, 112);
    desired.z = THREE.MathUtils.clamp(desired.z, -112, 112);

    const blocked = (position: THREE.Vector3) => {
      const feet = new THREE.Vector3(position.x, this.playerFloorHeight + 1.0, position.z);
      return this.worldBuilder.collisionBoxes.some((box) => box.clone().expandByScalar(0.34).containsPoint(feet));
    };

    if (!blocked(desired)) {
      this.playerPosition.copy(desired);
      return;
    }

    // Slide along walls instead of stopping dead at diagonal angles.
    const xOnly = new THREE.Vector3(desired.x, start.y, start.z);
    if (!blocked(xOnly)) this.playerPosition.x = xOnly.x;
    const zOnly = new THREE.Vector3(this.playerPosition.x, start.y, desired.z);
    if (!blocked(zOnly)) this.playerPosition.z = zOnly.z;
  }

  private updateLocationProgress() {
    const trigger = (key: string, chapter: number, objective: string) => {
      if (this.completedTriggers.has(key)) return;
      this.completedTriggers.add(key);
      this.callbacks.onChapterProgress(chapter, objective);
    };
    if (this.playerPosition.distanceTo(new THREE.Vector3(-10, 1.7, -3)) < 8) trigger('house', 1, 'c1_house');
    if (this.playerPosition.z < -22 && Math.abs(this.playerPosition.x) < 7) trigger('gate', 2, 'c2_gate');
  }

  private updateRaycastInteractions() {
    this.raycaster.setFromCamera(new THREE.Vector2(0, 0), this.camera);

    let nearestObj: InteractiveObject | null = null;
    let minDistance = Infinity;

    for (const obj of this.worldBuilder.interactiveObjects) {
      if (!obj.mesh.visible) continue;
      const dist = this.camera.position.distanceTo(obj.mesh.getWorldPosition(new THREE.Vector3()));
      if (dist <= obj.distance && dist < minDistance) {
        nearestObj = obj;
        minDistance = dist;
      }
    }

    if (nearestObj !== this.currentInteractiveTarget) {
      this.currentInteractiveTarget = nearestObj;
      if (nearestObj) {
        this.callbacks.onInteractionPrompt(nearestObj.prompt, nearestObj.promptKhmer, nearestObj);
      } else {
        this.callbacks.onInteractionPrompt(null, null, null);
      }
    }
  }

  private updateTensionAndHeartbeat() {
    const distToGhost = this.camera.position.distanceTo(this.ghostController.ghostGroup.position);
    const isChasing = this.ghostController.state === 'CHASE';

    if (distToGhost < 22 || isChasing) {
      const tensionNorm = Math.max(0, 1 - distToGhost / 22);
      const bpm = 70 + (isChasing ? 65 : tensionNorm * 45);
      horrorAudio.updateHeartbeat(bpm, true);
      this.callbacks.onHeartbeatPulse(tensionNorm);
    } else if (!this.isHiding) {
      horrorAudio.updateHeartbeat(65, false);
      this.callbacks.onHeartbeatPulse(0);
    }
  }

  public setMouseSensitivity(sens: number) {
    this.mouseSensitivity = sens;
  }

  private startLoop() {
    const loop = () => {
      const delta = Math.min(this.clock.getDelta(), 0.1);

      if (!this.isPaused) {
        this.updatePlayer(delta);
        this.updateDoorAnimations(delta);
        this.ghostController.update(delta, this.playerPosition, this.isFlashlightOn, this.isHiding);
        this.updateJumpscare(delta);
        this.updateRaycastInteractions();
        this.updateTensionAndHeartbeat();
      }

      this.composer.render();
      this.animationFrameId = requestAnimationFrame(loop);
    };
    loop();
  }

  public destroy() {
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
    }
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    window.removeEventListener('resize', this.handleResize);
    document.removeEventListener('pointerlockchange', this.handlePointerLockChange);
    document.removeEventListener('mousemove', this.handleMouseMove);
    if (this.renderer && this.renderer.domElement && this.renderer.domElement.parentNode) {
      this.renderer.domElement.parentNode.removeChild(this.renderer.domElement);
    }
  }
}
