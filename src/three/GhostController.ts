import * as THREE from 'three';
import { GhostState } from '../types';
import { horrorAudio } from '../audio/HorrorAudioEngine';

export class GhostController {
  public ghostGroup: THREE.Group;
  public state: GhostState = 'PATROL';
  public position: THREE.Vector3 = new THREE.Vector3(0, 0, -25);
  public targetPosition: THREE.Vector3 = new THREE.Vector3(0, 0, -25);

  // Visual Components
  private apparitionMesh!: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
  private echoMesh!: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
  private walkTexture!: THREE.Texture;
  private runTexture!: THREE.Texture;
  private activeAnimation: 'WALK' | 'RUN' = 'WALK';
  private auraLight!: THREE.PointLight;
  private modelRoot!: THREE.Group;
  private leftArm!: THREE.Group;
  private rightArm!: THREE.Group;
  private head3D!: THREE.Mesh;
  private hair3D!: THREE.Group;

  // AI & Pathing parameters
  private speed = 2.8;
  private chaseSpeed = 5.2;
  private detectionRadius = 14;
  private sightAngle = Math.PI / 2.5;
  private watchTimer = 0;
  private whisperTimer = 0;
  private floatTime = 0;
  private movementPhase = 0;
  private visualLean = 0;
  private currentMoveSpeed = 0;
  private previousPosition = new THREE.Vector3();
  private collisionBoxes: THREE.Box3[];

  // Jumpscare / Event callback
  public onPlayerCaught?: () => void;
  public onStateChanged?: (newState: GhostState) => void;
  public onGhostSpotted?: () => void;

  constructor(scene: THREE.Scene, collisionBoxes: THREE.Box3[] = []) {
    this.collisionBoxes = collisionBoxes;
    this.ghostGroup = new THREE.Group();
    this.createGhostMesh();
    this.ghostGroup.position.copy(this.position);
    this.previousPosition.copy(this.position);
    scene.add(this.ghostGroup);
  }

  private moveWithCollisions(direction: THREE.Vector3, distance: number) {
    const start = this.ghostGroup.position.clone();
    const desired = start.clone().addScaledVector(direction, distance);
    const blocked = (position: THREE.Vector3) => {
      const sample = new THREE.Vector3(position.x, 1.15, position.z);
      return this.collisionBoxes.some((box) => box.clone().expandByScalar(0.48).containsPoint(sample));
    };
    if (!blocked(desired)) {
      this.ghostGroup.position.copy(desired);
      return;
    }
    const xOnly = new THREE.Vector3(desired.x, start.y, start.z);
    if (!blocked(xOnly)) this.ghostGroup.position.x = xOnly.x;
    const zOnly = new THREE.Vector3(this.ghostGroup.position.x, start.y, desired.z);
    if (!blocked(zOnly)) this.ghostGroup.position.z = zOnly.z;
  }

  private createGhostMesh() {
    const loader = new THREE.TextureLoader();
    this.walkTexture = loader.load('/assets/images/neang-srey-walk-sheet.png');
    this.runTexture = loader.load('/assets/images/neang-srey-run-sheet.png');
    [this.walkTexture, this.runTexture].forEach((texture) => {
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.wrapS = THREE.RepeatWrapping;
      texture.repeat.set(1 / 6, 1);
      texture.offset.set(0, 0);
    });

    const apparitionMaterial = new THREE.MeshBasicMaterial({
      map: this.walkTexture,
      transparent: true,
      opacity: 0.94,
      alphaTest: 0.025,
      depthWrite: false,
      side: THREE.DoubleSide,
      toneMapped: false,
    });
    this.apparitionMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.35, 4.3), apparitionMaterial);
    this.apparitionMesh.position.y = 2.05;
    this.apparitionMesh.renderOrder = 4;
    this.ghostGroup.add(this.apparitionMesh);

    const echoMaterial = apparitionMaterial.clone();
    echoMaterial.color.set(0x65a99e);
    echoMaterial.opacity = 0.16;
    echoMaterial.blending = THREE.AdditiveBlending;
    this.echoMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.65, 4.65), echoMaterial);
    this.echoMesh.position.set(0, 2.08, -0.06);
    this.echoMesh.renderOrder = 3;
    this.ghostGroup.add(this.echoMesh);
    this.apparitionMesh.visible = true;
    this.echoMesh.visible = true;

    this.createVolumetricGhost();
    // Keep the procedural volume as an invisible spatial rig; the animated
    // character atlas supplies the realistic visible silhouette.
    this.modelRoot.visible = false;

    // Eerie cyan/spectral point light around Neang Srey
    this.auraLight = new THREE.PointLight(0x6bbdaf, 0.72, 8);
    this.auraLight.position.set(0, 2.0, 0);
    this.ghostGroup.add(this.auraLight);
  }

  private createVolumetricGhost() {
    this.modelRoot = new THREE.Group();
    this.ghostGroup.add(this.modelRoot);

    const skin = new THREE.MeshStandardMaterial({ color: 0xb8c4bf, emissive: 0x152421, emissiveIntensity: 0.42, roughness: 0.72 });
    const cloth = new THREE.MeshStandardMaterial({ color: 0x9a8d72, emissive: 0x18211e, emissiveIntensity: 0.28, roughness: 0.88, transparent: true, opacity: 0.93, side: THREE.DoubleSide });
    const gold = new THREE.MeshStandardMaterial({ color: 0x8c6f35, metalness: 0.68, roughness: 0.48 });
    const hair = new THREE.MeshStandardMaterial({ color: 0x080b0c, roughness: 0.96 });

    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.34, 0.72, 8, 12), cloth);
    torso.position.y = 1.88;
    torso.scale.set(0.86, 1, 0.62);
    this.modelRoot.add(torso);
    const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.55, 1.55, 18), cloth);
    skirt.position.y = 0.83;
    skirt.castShadow = true;
    this.modelRoot.add(skirt);
    const belt = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.055, 8, 20), gold);
    belt.rotation.x = Math.PI / 2;
    belt.position.y = 1.52;
    this.modelRoot.add(belt);

    this.head3D = new THREE.Mesh(new THREE.SphereGeometry(0.27, 20, 20), skin);
    this.head3D.position.set(0, 2.72, 0);
    this.head3D.scale.set(0.82, 1.08, 0.82);
    this.modelRoot.add(this.head3D);

    this.hair3D = new THREE.Group();
    for (let i = 0; i < 13; i++) {
      const strand = new THREE.Mesh(new THREE.CapsuleGeometry(0.035, 1.25 + Math.random() * 0.5, 5, 7), hair);
      const angle = (i / 13) * Math.PI * 2;
      strand.position.set(Math.cos(angle) * 0.22, 2.18 - Math.random() * 0.18, Math.sin(angle) * 0.18);
      strand.rotation.z = (Math.random() - 0.5) * 0.18;
      this.hair3D.add(strand);
    }
    this.modelRoot.add(this.hair3D);

    const createArm = (side: number) => {
      const pivot = new THREE.Group();
      pivot.position.set(side * 0.39, 2.25, 0);
      const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.58, 6, 8), skin);
      upper.position.y = -0.35;
      pivot.add(upper);
      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 10), skin);
      hand.position.y = -0.73;
      hand.scale.set(0.72, 1.18, 0.65);
      pivot.add(hand);
      this.modelRoot.add(pivot);
      return pivot;
    };
    this.leftArm = createArm(-1);
    this.rightArm = createArm(1);

    const eyeMaterial = new THREE.MeshBasicMaterial({ color: 0xd7fff4 });
    [-0.085, 0.085].forEach((x) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 8), eyeMaterial);
      eye.position.set(x, 2.76, 0.215);
      this.modelRoot.add(eye);
    });
  }

  public update(
    delta: number,
    playerPosition: THREE.Vector3,
    isFlashlightOn: boolean,
    isPlayerHidden: boolean
  ) {
    this.floatTime += delta * 2.5;
    const movedDistance = this.ghostGroup.position.distanceTo(this.previousPosition);
    this.currentMoveSpeed = THREE.MathUtils.lerp(
      this.currentMoveSpeed,
      delta > 0 ? movedDistance / delta : 0,
      Math.min(1, delta * 8)
    );
    this.previousPosition.copy(this.ghostGroup.position);

    const distToPlayer = this.ghostGroup.position.distanceTo(playerPosition);

    // Audio & Whispering updates based on distance
    this.whisperTimer += delta;
    if (distToPlayer < 18 && this.whisperTimer > 8) {
      this.whisperTimer = 0;
      horrorAudio.playGhostWhisper();
      if (distToPlayer < 12) {
        horrorAudio.playTroSauWail(2.2);
      }
    }

    // AI State Machine Transition Logic
    switch (this.state) {
      case 'PATROL':
        this.updatePatrol(delta, playerPosition, isFlashlightOn, isPlayerHidden, distToPlayer);
        break;

      case 'WATCH':
        this.updateWatch(delta, playerPosition, isPlayerHidden, distToPlayer);
        break;

      case 'INVESTIGATE':
        this.updateInvestigate(delta, playerPosition, isPlayerHidden, distToPlayer);
        break;

      case 'CHASE':
        this.updateChase(delta, playerPosition, isPlayerHidden, distToPlayer);
        break;

      case 'ATTACK':
        // Jumpscare attack execution
        if (this.onPlayerCaught) {
          this.onPlayerCaught();
        }
        break;

      case 'DISPERSED':
        // Temporarily vanished
        this.ghostGroup.visible = false;
        break;
    }

    this.updateMovementAnimation(delta);
    this.modelRoot.lookAt(playerPosition.x, this.ghostGroup.position.y + 1.5, playerPosition.z);

    // Billboard toward the player with an unstable spectral afterimage.
    this.apparitionMesh.lookAt(playerPosition.x, this.ghostGroup.position.y + 2, playerPosition.z);
    this.echoMesh.lookAt(playerPosition.x, this.ghostGroup.position.y + 2, playerPosition.z);
    this.apparitionMesh.material.opacity = 0.88 + Math.sin(this.floatTime * 2.1) * 0.07;
    this.echoMesh.material.opacity = 0.1 + Math.abs(Math.sin(this.floatTime * 1.35)) * 0.12;
    this.echoMesh.position.x = Math.sin(this.floatTime * 0.8) * 0.055;
    this.auraLight.intensity = 0.5 + Math.abs(Math.sin(this.floatTime * 1.7)) * 0.32;
  }

  private updateMovementAnimation(delta: number) {
    const chasing = this.state === 'CHASE';
    const moving = this.currentMoveSpeed > 0.15;
    const cadence = chasing ? 10.5 : 5.2;
    const stride = chasing ? 0.13 : 0.065;

    if (moving) this.movementPhase += delta * cadence;

    const desiredAnimation: 'WALK' | 'RUN' = chasing ? 'RUN' : 'WALK';
    if (desiredAnimation !== this.activeAnimation) {
      this.activeAnimation = desiredAnimation;
      const texture = chasing ? this.runTexture : this.walkTexture;
      this.apparitionMesh.material.map = texture;
      this.echoMesh.material.map = texture;
      this.apparitionMesh.material.needsUpdate = true;
      this.echoMesh.material.needsUpdate = true;
    }

    // Advance through six genuine character poses instead of deforming one still image.
    const frame = moving ? Math.floor(this.movementPhase) % 6 : 0;
    const activeTexture = chasing ? this.runTexture : this.walkTexture;
    activeTexture.offset.x = frame / 6;

    const stepWave = moving ? Math.abs(Math.sin(this.movementPhase)) : 0;
    const sway = moving ? Math.sin(this.movementPhase * 0.5) : Math.sin(this.floatTime * 0.35) * 0.25;
    const targetLean = chasing ? -0.105 : 0;
    this.visualLean = THREE.MathUtils.lerp(this.visualLean, targetLean, Math.min(1, delta * 5));

    // Patrol has a slow dragging gait; chase becomes a sharp forward lunge.
    this.ghostGroup.position.y = 0.12 + stepWave * stride + Math.sin(this.floatTime * 0.55) * 0.035;
    this.apparitionMesh.rotation.z = sway * (chasing ? 0.035 : 0.018);
    this.apparitionMesh.rotation.x = this.visualLean + (chasing ? Math.sin(this.movementPhase) * 0.018 : 0);
    const sheetAspectCorrection = chasing ? 1 : 0.52;
    this.apparitionMesh.scale.set(
      sheetAspectCorrection * (1 + stepWave * (chasing ? 0.035 : 0.012)),
      1 - stepWave * (chasing ? 0.02 : 0.008),
      1
    );

    // The spectral echo falls farther behind while she runs.
    this.echoMesh.position.z = chasing ? -0.24 - stepWave * 0.12 : -0.08;
    this.echoMesh.position.y = 2.08 - stepWave * (chasing ? 0.12 : 0.035);
    this.echoMesh.rotation.z = -sway * 0.045;
    const echoPulse = 1 + Math.sin(this.floatTime) * 0.025;
    this.echoMesh.scale.set(sheetAspectCorrection * echoPulse, echoPulse, 1);

    const armSwing = moving ? Math.sin(this.movementPhase) * (chasing ? 0.72 : 0.28) : 0;
    this.leftArm.rotation.x = armSwing;
    this.rightArm.rotation.x = -armSwing;
    this.modelRoot.rotation.z = sway * (chasing ? 0.045 : 0.018);
    this.modelRoot.rotation.x = this.visualLean;
    this.modelRoot.position.y = stepWave * (chasing ? 0.1 : 0.045);
    this.head3D.rotation.z = Math.sin(this.floatTime * 0.55) * 0.055;
    this.hair3D.rotation.z = -sway * 0.08;
  }

  private updatePatrol(
    delta: number,
    playerPosition: THREE.Vector3,
    isFlashlightOn: boolean,
    isPlayerHidden: boolean,
    distToPlayer: number
  ) {
    // If player has flashlight on within radius or runs close, investigate or watch
    const effectiveRadius = isFlashlightOn ? this.detectionRadius * 1.6 : this.detectionRadius;

    if (!isPlayerHidden && distToPlayer < effectiveRadius) {
      if (Math.random() > 0.45 && distToPlayer > 8) {
        this.setState('WATCH');
      } else {
        this.setState('CHASE');
        horrorAudio.playJumpscareStinger();
      }
      return;
    }

    // Move gently between wander waypoints
    const dir = new THREE.Vector3().subVectors(this.targetPosition, this.ghostGroup.position);
    if (dir.length() < 1.2) {
      // Pick next wandering waypoint near pagoda or forest
      const randX = (Math.random() - 0.5) * 35;
      const randZ = -20 - Math.random() * 40;
      this.targetPosition.set(randX, 0, randZ);
    } else {
      dir.normalize();
      this.moveWithCollisions(dir, this.speed * delta);
    }
  }

  private updateWatch(delta: number, playerPosition: THREE.Vector3, isPlayerHidden: boolean, distToPlayer: number) {
    // Neang Srey watches the player silently from a distance, then vanishes if player approaches
    this.watchTimer += delta;

    if (distToPlayer < 4.5 && !isPlayerHidden) {
      // Player got too close while she was watching -> Switch to sudden chase!
      this.setState('CHASE');
      horrorAudio.playJumpscareStinger();
    } else if (this.watchTimer > 5.5) {
      // Fade away to another mysterious spot to lead the player
      this.watchTimer = 0;
      this.relocateGhostNear(playerPosition, 18);
      this.setState('PATROL');
    }
  }

  private updateInvestigate(delta: number, playerPosition: THREE.Vector3, isPlayerHidden: boolean, distToPlayer: number) {
    if (!isPlayerHidden && distToPlayer < 7) {
      this.setState('CHASE');
      return;
    }

    const dir = new THREE.Vector3().subVectors(this.targetPosition, this.ghostGroup.position).normalize();
    this.moveWithCollisions(dir, this.speed * 1.3 * delta);

    if (this.ghostGroup.position.distanceTo(this.targetPosition) < 1.5) {
      this.setState('PATROL');
    }
  }

  private updateChase(delta: number, playerPosition: THREE.Vector3, isPlayerHidden: boolean, distToPlayer: number) {
    if (isPlayerHidden) {
      // Player safely broke line of sight by hiding in wardrobe or under bed!
      this.targetPosition.copy(this.ghostGroup.position).add(new THREE.Vector3((Math.random() - 0.5) * 8, 0, (Math.random() - 0.5) * 8));
      this.setState('PATROL');
      return;
    }

    // Ghost rushes towards player
    const dir = new THREE.Vector3().subVectors(playerPosition, this.ghostGroup.position).normalize();
    // She accelerates into a run instead of instantly moving at full speed.
    const chaseRamp = THREE.MathUtils.clamp((14 - distToPlayer) / 10, 0.72, 1.18);
    this.moveWithCollisions(dir, this.chaseSpeed * chaseRamp * delta);

    // Proximity catch
    if (distToPlayer < 1.4) {
      this.setState('ATTACK');
    }
  }

  public setState(newState: GhostState) {
    this.state = newState;
    if (this.onStateChanged) {
      this.onStateChanged(newState);
    }
  }

  public spawnAt(x: number, z: number, state: GhostState = 'WATCH') {
    this.ghostGroup.visible = true;
    this.ghostGroup.position.set(x, 0, z);
    this.setState(state);
    horrorAudio.playTroSauWail(1.8);
  }

  public relocateGhostNear(playerPos: THREE.Vector3, distance = 16) {
    const angle = Math.random() * Math.PI * 2;
    const gx = playerPos.x + Math.cos(angle) * distance;
    const gz = playerPos.z + Math.sin(angle) * distance;
    this.ghostGroup.position.set(gx, 0, gz);
    this.ghostGroup.visible = true;
  }
}
