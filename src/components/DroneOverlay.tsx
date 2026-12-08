import { useEffect, useRef, type MutableRefObject } from 'react';
import * as THREE from 'three';
import { MTLLoader } from 'three/examples/jsm/loaders/MTLLoader.js';
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader.js';

export type InterventionPhase =
  | 'idle'
  | 'approach'
  | 'bonk'
  | 'scold'
  | 'exit'
  | 'afk-drone'
  | 'afk-stare'
  | 'afk-startle';

interface DroneOverlayProps {
  targetRef: MutableRefObject<{ x: number; y: number }>;
  focusPointRef?: MutableRefObject<{ x: number; y: number } | null>;
  isScanning: boolean;
  isParked?: boolean;
  interventionPhase?: InterventionPhase;
  theme: 'dark' | 'light';
  visible: boolean;
}

interface DroneThemeMaterials {
  chassisMat: THREE.MeshStandardMaterial;
  armMat: THREE.MeshStandardMaterial;
  edgeMat: THREE.LineBasicMaterial;
  lensMat: THREE.MeshBasicMaterial;
  beamMat: THREE.MeshBasicMaterial;
}

function getDronePalette(theme: 'dark' | 'light') {
  if (theme === 'dark') {
    return {
      chassis: 0x24242a,
      arm: 0x35353e,
      edge: 0xd4d4dc,
      lensCruise: 0x34d399,
      lensScan: 0x7dd3fc,
      lensParked: 0x71717a,
      beam: 0x67e8f9,
    };
  }
  return {
    chassis: 0x1e1e23,
    arm: 0x2e2e36,
    edge: 0x111113,
    lensCruise: 0x2f9e5b,
    lensScan: 0x0284c7,
    lensParked: 0x8a8a8f,
    beam: 0x0ea5e9,
  };
}

function clamp(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, v));
}

export default function DroneOverlay({
  targetRef,
  focusPointRef,
  isScanning,
  isParked = false,
  interventionPhase = 'idle',
  theme,
  visible,
}: DroneOverlayProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const focusPropRef = useRef(focusPointRef);
  const scanningRef = useRef(isScanning);
  const parkedRef = useRef(isParked);
  const phaseRef = useRef<InterventionPhase>(interventionPhase);
  const themeRef = useRef(theme);
  const visibleRef = useRef(visible);
  const matsRef = useRef<DroneThemeMaterials | null>(null);

  focusPropRef.current = focusPointRef;
  scanningRef.current = isScanning;
  parkedRef.current = isParked;
  phaseRef.current = interventionPhase;
  themeRef.current = theme;
  visibleRef.current = visible;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    const fov = 38;
    const camZ = 12;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(fov, width / height, 0.1, 60);
    camera.position.set(0, 0, camZ);
    camera.lookAt(0, 0, 0);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);

    // Architectural studio lighting + warm hemisphere fill for smooth vinyl-toy shading
    const ambient = new THREE.AmbientLight(0xffffff, 1.15);
    const hemi = new THREE.HemisphereLight(0xfff7ed, 0x3f3f46, 0.55);
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.0);
    keyLight.position.set(4, 7, 8);
    const rimLight = new THREE.DirectionalLight(0xa5f3fc, 1.1);
    rimLight.position.set(-5, -3, 4);
    scene.add(ambient, hemi, keyLight, rimLight);

    const palette = getDronePalette(themeRef.current);

    const chassisMat = new THREE.MeshStandardMaterial({
      color: palette.chassis,
      metalness: 0.55,
      roughness: 0.32,
    });
    const armMat = new THREE.MeshStandardMaterial({
      color: palette.arm,
      metalness: 0.45,
      roughness: 0.4,
    });
    const edgeMat = new THREE.LineBasicMaterial({
      color: palette.edge,
      transparent: true,
      opacity: 0.55,
    });
    const lensMat = new THREE.MeshBasicMaterial({
      color: palette.lensCruise,
    });
    const beamMat = new THREE.MeshBasicMaterial({
      color: palette.beam,
      transparent: true,
      opacity: 0.12,
      side: THREE.DoubleSide,
      depthWrite: false,
    });

    matsRef.current = { chassisMat, armMat, edgeMat, lensMat, beamMat };

    const drone = new THREE.Group();
    const disposables: THREE.BufferGeometry[] = [];
    const charMats: THREE.Material[] = [];
    const charTextures: THREE.Texture[] = [];

    // Octagonal body + wireframe accent
    const bodyGeom = new THREE.CylinderGeometry(0.42, 0.36, 0.18, 8);
    const bodyEdgesGeom = new THREE.EdgesGeometry(bodyGeom);
    const domeGeom = new THREE.CylinderGeometry(0.18, 0.24, 0.08, 8);
    disposables.push(bodyGeom, bodyEdgesGeom, domeGeom);

    const bodyMesh = new THREE.Mesh(bodyGeom, chassisMat);
    const bodyWire = new THREE.LineSegments(bodyEdgesGeom, edgeMat);
    const domeMesh = new THREE.Mesh(domeGeom, armMat);
    domeMesh.position.y = 0.13;
    drone.add(bodyMesh, bodyWire, domeMesh);

    // 4 diagonal arms, rotor shrouds, and spinning blade crosses
    const armGeom = new THREE.BoxGeometry(0.95, 0.045, 0.065);
    const shroudGeom = new THREE.TorusGeometry(0.24, 0.025, 8, 24);
    const bladeGeom = new THREE.BoxGeometry(0.42, 0.014, 0.045);
    disposables.push(armGeom, shroudGeom, bladeGeom);

    const rotors: THREE.Group[] = [];
    const armAngles = [Math.PI * 0.25, Math.PI * 0.75, -Math.PI * 0.25, -Math.PI * 0.75];

    armAngles.forEach((angle) => {
      const armPivot = new THREE.Group();
      armPivot.rotation.y = angle;

      const armMesh = new THREE.Mesh(armGeom, armMat);
      armMesh.position.x = 0.48;
      armPivot.add(armMesh);

      const shroudMesh = new THREE.Mesh(shroudGeom, chassisMat);
      shroudMesh.rotation.x = Math.PI / 2;
      shroudMesh.position.set(0.92, 0.03, 0);
      armPivot.add(shroudMesh);

      const rotorGroup = new THREE.Group();
      rotorGroup.position.set(0.92, 0.045, 0);
      const bladeA = new THREE.Mesh(bladeGeom, edgeMat);
      const bladeB = new THREE.Mesh(bladeGeom, edgeMat);
      bladeB.rotation.y = Math.PI / 2;
      rotorGroup.add(bladeA, bladeB);
      armPivot.add(rotorGroup);
      rotors.push(rotorGroup);

      drone.add(armPivot);
    });

    // Front gimbal pod + illuminated lens ring
    const gimbalGeom = new THREE.SphereGeometry(0.14, 14, 14);
    const lensGeom = new THREE.RingGeometry(0.055, 0.085, 20);
    disposables.push(gimbalGeom, lensGeom);

    const gimbal = new THREE.Mesh(gimbalGeom, chassisMat);
    gimbal.position.set(0, -0.1, 0.3);
    const lens = new THREE.Mesh(lensGeom, lensMat);
    lens.position.set(0, -0.1, 0.445);
    drone.add(gimbal, lens);

    // Translucent scan cone below gimbal
    const beamGeom = new THREE.ConeGeometry(0.62, 1.9, 20, 1, true);
    disposables.push(beamGeom);
    const beamMesh = new THREE.Mesh(beamGeom, beamMat);
    beamMesh.position.set(0, -1.02, 0.22);
    beamMesh.rotation.x = Math.PI;
    drone.add(beamMesh);

    // Defer 2.15 MB Roblox 3D avatar load until after initial hero settle or first intervention
    let disposed = false;
    let avatarLoadStarted = false;
    const charRoot = new THREE.Group();
    charRoot.visible = false;
    charRoot.scale.setScalar(width < 640 ? 0.85 : 1.0);
    scene.add(charRoot);

    const charModelPivot = new THREE.Group();
    charRoot.add(charModelPivot);

    const loadAvatar = () => {
      if (avatarLoadStarted || disposed) return;
      avatarLoadStarted = true;

      const mtlLoader = new MTLLoader();
      mtlLoader.setResourcePath('/roblox-avatar/');
      mtlLoader.load('/roblox-avatar/avatar.mtl', (materials) => {
        if (disposed) return;
        materials.preload();

        const objLoader = new OBJLoader();
        objLoader.setMaterials(materials);
        objLoader.load('/roblox-avatar/avatar.obj', (obj) => {
          const cleanupLoaded = () => {
            obj.traverse((child) => {
              if (child instanceof THREE.Mesh) {
                child.geometry?.dispose();
                const mats = Array.isArray(child.material) ? child.material : [child.material];
                mats.forEach((m) => {
                  if (!m) return;
                  if ('map' in m && m.map instanceof THREE.Texture) m.map.dispose();
                  m.dispose();
                });
              }
            });
          };

          if (disposed) {
            cleanupLoaded();
            return;
          }

          // Roblox avatar faces -Z; rotate 180 deg so she faces +Z toward our camera
          obj.rotation.y = Math.PI;
          obj.updateMatrixWorld(true);

          const box = new THREE.Box3().setFromObject(obj);
          const size = box.getSize(new THREE.Vector3());
          const center = box.getCenter(new THREE.Vector3());
          const scale = 1.75 / Math.max(0.001, size.y);

          const modelHolder = new THREE.Group();
          modelHolder.scale.setScalar(scale);
          obj.position.set(-center.x, -center.y, -center.z);
          modelHolder.add(obj);

          obj.traverse((child) => {
            if (child instanceof THREE.Mesh) {
              if (child.geometry) disposables.push(child.geometry);
              const mats = Array.isArray(child.material) ? child.material : [child.material];
              mats.forEach((m) => {
                if (!m) return;
                charMats.push(m);
                if ('alphaMap' in m) m.alphaMap = null;
                m.transparent = false;
                m.opacity = 1;
                m.side = THREE.DoubleSide;
                m.vertexColors = false;
                if ('color' in m && m.color instanceof THREE.Color) {
                  m.color.setHex(0xffffff);
                }
                if ('specular' in m && m.specular instanceof THREE.Color) {
                  m.specular.setHex(0x111111);
                }
                if ('map' in m && m.map instanceof THREE.Texture) {
                  m.map.colorSpace = THREE.SRGBColorSpace;
                  charTextures.push(m.map);
                }
                m.needsUpdate = true;
              });
            }
          });

          charModelPivot.add(modelHolder);
        });
      });
    };

    const preloadTimer = window.setTimeout(loadAvatar, 10000);

    const impactGeom = new THREE.RingGeometry(0.18, 0.3, 20);
    const impactMat = new THREE.MeshBasicMaterial({
      color: 0xfef08a,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    disposables.push(impactGeom);
    charMats.push(impactMat);
    const impactRing = new THREE.Mesh(impactGeom, impactMat);
    impactRing.visible = false;
    scene.add(impactRing);

    const getVisibleBounds = () => {
      const visibleHeight = 2 * Math.tan((fov * Math.PI) / 360) * camZ;
      const visibleWidth = visibleHeight * (width / Math.max(1, height));
      return { visibleWidth, visibleHeight };
    };

    const screenToWorld = (px: number, py: number) => {
      const { visibleWidth, visibleHeight } = getVisibleBounds();
      const nx = (px / Math.max(1, width)) * 2 - 1;
      const ny = -((py / Math.max(1, height)) * 2 - 1);
      return {
        x: nx * (visibleWidth * 0.5),
        y: ny * (visibleHeight * 0.5),
      };
    };

    const initialWorld = screenToWorld(targetRef.current.x, targetRef.current.y);
    drone.position.set(initialWorld.x, initialWorld.y + 0.55, 0);
    drone.scale.setScalar(width < 640 ? 0.68 : 0.85);
    scene.add(drone);

    const handleResize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      camera.aspect = width / Math.max(1, height);
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
      drone.scale.setScalar(width < 640 ? 0.68 : 0.85);
      charRoot.scale.setScalar(width < 640 ? 0.85 : 1.0);
    };
    window.addEventListener('resize', handleResize);

    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;
    let curX = drone.position.x;
    let curY = drone.position.y;
    let curZ = 0;

    let prevPhase: InterventionPhase = 'idle';
    let phaseElapsed = 0;
    let bonkFired = false;
    let bonkRecoil = 0;
    let charX = 0;
    let charY = 0;
    let charZ = 0.35;
    let charStandX = 0;
    let charStandY = 0;
    let charExitEdgeX = 5;

    const beamParkedScale = new THREE.Vector3(0.85, 0.85, 0.85);
    const beamNormalScale = new THREE.Vector3(1, 1, 1);

    const animate = (now: number) => {
      if (!visibleRef.current || document.hidden) {
        lastTime = now;
        rafId = window.requestAnimationFrame(animate);
        return;
      }

      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      elapsed += dt;

      const phase = phaseRef.current;
      if (!avatarLoadStarted && phase !== 'idle') {
        loadAvatar();
      }
      const { visibleWidth } = getVisibleBounds();
      const halfW = visibleWidth * 0.5;
      const closeHalfH = Math.tan((fov * Math.PI) / 360) * (camZ - 3.6);

      if (phase !== prevPhase) {
        if (phase === 'approach') {
          const offsetSide = curX >= 0 ? -1.15 : 1.15;
          charStandX = clamp(curX + offsetSide, -halfW + 0.9, halfW - 0.9);
          charStandY = curY - 0.18;
          const entryEdge = charStandX >= 0 ? halfW + 1.3 : -halfW - 1.3;
          charX = entryEdge;
          charY = charStandY;
          charExitEdgeX = entryEdge;
          bonkFired = false;
        } else if (phase === 'bonk') {
          bonkFired = false;
        } else if (phase === 'exit') {
          charExitEdgeX = charX >= 0 ? halfW + 1.5 : -halfW - 1.5;
        } else if (phase === 'afk-stare') {
          charX = width < 640 ? -0.45 : -0.62;
          charY = -closeHalfH - 1.2;
          charZ = 3.6;
          charStandY = -closeHalfH + 0.58;
        } else if (phase === 'afk-startle') {
          charZ = 3.6;
          bonkRecoil = 0.65;
        }
        prevPhase = phase;
        phaseElapsed = 0;
      } else {
        phaseElapsed += dt;
      }

      const isAfkDrone = phase === 'afk-drone';
      const isAfkStare = phase === 'afk-stare';
      const isAfkStartle = phase === 'afk-startle';
      const isAfkCurious = isAfkDrone || isAfkStare;

      const worldTarget = screenToWorld(targetRef.current.x, targetRef.current.y);
      const goalX = isAfkCurious ? (width < 640 ? 0.45 : 0.68) : worldTarget.x;
      const goalY = isAfkCurious ? -0.15 : worldTarget.y + 0.55;
      const goalZ = isAfkStare ? 3.4 : isAfkDrone ? 3.0 : scanningRef.current ? 0.45 : 0;

      const damp = 1 - Math.exp((isAfkCurious ? -2.2 : isAfkStartle ? -1.7 : -7.5) * dt);
      const nextX = curX + (goalX - curX) * damp;
      const nextY = curY + (goalY - curY) * damp;
      const nextZ = curZ + (goalZ - curZ) * damp;

      const vx = (nextX - curX) / Math.max(0.004, dt);
      const vy = (nextY - curY) / Math.max(0.004, dt);

      curX = nextX;
      curY = nextY;
      curZ = nextZ;

      if (bonkRecoil > 0) {
        bonkRecoil = Math.max(0, bonkRecoil - dt / 0.48);
      }

      const isParkedNow = parkedRef.current && !scanningRef.current;
      const bobAmp = isParkedNow ? 0.025 : 0.07;
      const bob = Math.sin(elapsed * 2.8) * bobAmp;
      drone.position.set(curX, curY + bob - 0.22 * bonkRecoil, curZ);

      // Face-tracking gimbal bias when hovering around a focal point
      const focusPt = focusPropRef.current?.current ?? null;
      let lookDx = 0;
      let lookDy = 0;
      if (focusPt) {
        const focusWorld = screenToWorld(focusPt.x, focusPt.y);
        lookDx = clamp((focusWorld.x - curX) * 0.22, -0.48, 0.48);
        lookDy = clamp((curY - focusWorld.y) * 0.16, -0.2, 0.35);
      }

      // Bank, pitch, yaw + curious AFK tilt, panicked shiver, or bonk recoil
      const wobbleZ = Math.sin(elapsed * 38) * 0.72 * bonkRecoil;
      const targetRotZ = isAfkCurious
        ? Math.sin(elapsed * 1.5) * 0.18
        : isAfkStartle
          ? Math.sin(elapsed * 26) * 0.28 + wobbleZ
          : clamp(-vx * 0.04, -0.45, 0.45) + wobbleZ;
      const targetRotX = isAfkCurious
        ? 0.04
        : clamp((isParkedNow ? 0.18 : 0.32) + vy * 0.035 + lookDy, -0.1, 0.85) -
          0.35 * bonkRecoil;
      const targetRotY = isAfkCurious
        ? Math.sin(elapsed * 0.9) * 0.12
        : isAfkStartle
          ? Math.sin(elapsed * 18) * 0.35
          : clamp(vx * 0.035 + lookDx, -0.65, 0.65);

      const rotDamp = 1 - Math.exp(-9 * dt);
      drone.rotation.z += (targetRotZ - drone.rotation.z) * rotDamp;
      drone.rotation.x += (targetRotX - drone.rotation.x) * rotDamp;
      drone.rotation.y += (targetRotY - drone.rotation.y) * rotDamp;

      const speedMag = Math.hypot(vx, vy);
      const baseRotor = isAfkStartle ? 36 : scanningRef.current ? 30 : isParkedNow ? 6 : 18;
      const rotorSpeed = baseRotor + clamp(speedMag * 0.8, 0, 14);
      rotors.forEach((r, idx) => {
        r.rotation.y += (idx % 2 === 0 ? 1 : -1) * rotorSpeed * dt;
      });

      const activePalette = getDronePalette(themeRef.current);
      if (isAfkStartle) {
        lensMat.color.setHex(
          Math.floor(elapsed * 14) % 2 === 0 ? activePalette.lensScan : activePalette.lensCruise
        );
        beamMat.opacity += (0 - beamMat.opacity) * rotDamp;
        beamMesh.scale.lerp(beamParkedScale, rotDamp);
      } else if (scanningRef.current) {
        lensMat.color.setHex(activePalette.lensScan);
        const pulse = 0.22 + Math.sin(elapsed * 12) * 0.06;
        beamMat.opacity = pulse;
        beamMesh.scale.set(1.16, 1.08, 1.16);
      } else if (isParkedNow) {
        lensMat.color.setHex(activePalette.lensParked);
        beamMat.opacity += (0 - beamMat.opacity) * rotDamp;
        beamMesh.scale.lerp(beamParkedScale, rotDamp);
      } else {
        lensMat.color.setHex(activePalette.lensCruise);
        beamMat.opacity += (0.11 - beamMat.opacity) * rotDamp;
        beamMesh.scale.lerp(beamNormalScale, rotDamp);
      }

      // Animate real 3D Roblox avatar & bonk impact ring
      if (phase === 'idle' || isAfkDrone) {
        charRoot.visible = false;
        impactRing.visible = false;
      } else {
        charRoot.visible = true;
        const charDamp = 1 - Math.exp(-6.2 * dt);

        if (phase === 'approach') {
          charX += (charStandX - charX) * charDamp;
          charY += (charStandY - charY) * charDamp;
          const hop = Math.abs(Math.sin(phaseElapsed * 14)) * 0.24;
          charRoot.position.set(charX, charY + hop, 0.35);

          const faceYaw = clamp(Math.atan2(curX - charX, 0.9), -0.9, 0.9);
          charRoot.rotation.y += (faceYaw - charRoot.rotation.y) * rotDamp;
          charModelPivot.position.set(0, 0, 0);
          charModelPivot.rotation.z = Math.sin(phaseElapsed * 14) * 0.13;
          charModelPivot.rotation.x = 0;
        } else if (phase === 'bonk') {
          charRoot.position.set(charX, charY, 0.35);
          const faceYaw = clamp(Math.atan2(curX - charX, 0.9), -0.9, 0.9);
          charRoot.rotation.y += (faceYaw - charRoot.rotation.y) * rotDamp;

          const towardDir = curX >= charX ? -1 : 1;
          // Wind-back lean (0..0.16s) then sharp lunge/tilt bonk into drone (0.16..0.38s)
          const lungeT =
            phaseElapsed < 0.16
              ? -(phaseElapsed / 0.16) * 0.35
              : -0.35 + clamp((phaseElapsed - 0.16) / 0.14, 0, 1) * 0.85;
          charModelPivot.rotation.z = towardDir * lungeT * 0.68;
          charModelPivot.position.x = -towardDir * Math.max(0, lungeT) * 0.42;
          charModelPivot.rotation.x = Math.max(0, lungeT) * 0.22;

          if (!bonkFired && phaseElapsed >= 0.18) {
            bonkFired = true;
            bonkRecoil = 1.0;
            impactRing.visible = true;
            impactRing.position.set(curX, curY, 0.6);
            impactRing.scale.setScalar(0.5);
            impactMat.opacity = 0.85;
          }
        } else if (phase === 'scold') {
          const bounce = Math.abs(Math.sin(phaseElapsed * 6)) * 0.08;
          charRoot.position.set(charX, charY + bounce, 0.35);
          charRoot.rotation.y += (0 - charRoot.rotation.y) * rotDamp;
          charModelPivot.position.x *= 0.82;
          charModelPivot.rotation.x *= 0.82;
          charModelPivot.rotation.z = Math.sin(phaseElapsed * 6) * 0.06;
        } else if (phase === 'exit') {
          charX += (charExitEdgeX - charX) * (1 - Math.exp(-3.8 * dt));
          const hop = Math.abs(Math.sin(phaseElapsed * 14)) * 0.24;
          charRoot.position.set(charX, charY + hop, 0.35);
          const exitYaw = charExitEdgeX >= 0 ? 0.85 : -0.85;
          charRoot.rotation.y += (exitYaw - charRoot.rotation.y) * rotDamp;
          charModelPivot.position.set(0, 0, 0);
          charModelPivot.rotation.z = Math.sin(phaseElapsed * 14) * 0.13;
          charModelPivot.rotation.x = 0;
        } else if (isAfkStare) {
          charY += (charStandY - charY) * (1 - Math.exp(-1.9 * dt));
          charZ = 3.6;
          charRoot.position.set(charX, charY, charZ);
          charRoot.rotation.y += (0 - charRoot.rotation.y) * rotDamp;
          charModelPivot.position.set(0, 0, 0);
          charModelPivot.rotation.z = Math.sin(phaseElapsed * 1.4) * 0.14;
          charModelPivot.rotation.x = 0.08;
        } else if (isAfkStartle) {
          const isInitialJolt = phaseElapsed < 0.55;
          const joltT = clamp(phaseElapsed / 0.32, 0, 1);
          const jump = isInitialJolt ? Math.sin(joltT * Math.PI) * 0.42 : 0;

          if (!isInitialJolt) {
            charZ += (0.3 - charZ) * (1 - Math.exp(-1.35 * dt));
            charY += (-closeHalfH - 1.35 - charY) * (1 - Math.exp(-1.25 * dt));
          }

          charRoot.position.set(charX, charY + jump, charZ);
          charModelPivot.position.set(0, 0, 0);
          charModelPivot.rotation.x = 0;

          if (isInitialJolt) {
            charRoot.rotation.y = Math.sin(phaseElapsed * 22) * 0.38;
            charModelPivot.rotation.z = Math.sin(phaseElapsed * 32) * 0.24;
          } else {
            charRoot.rotation.y = Math.sin(phaseElapsed * 14) * 0.28;
            charModelPivot.rotation.z = Math.sin(phaseElapsed * 20) * 0.16;
          }
        }

        if (impactRing.visible) {
          impactRing.scale.addScalar(dt * 4.2);
          impactMat.opacity = Math.max(0, impactMat.opacity - dt * 2.4);
          if (impactMat.opacity <= 0.01) {
            impactRing.visible = false;
          }
        }
      }

      renderer.render(scene, camera);
      rafId = window.requestAnimationFrame(animate);
    };

    rafId = window.requestAnimationFrame(animate);

    return () => {
      disposed = true;
      window.clearTimeout(preloadTimer);
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      matsRef.current = null;
      disposables.forEach((g) => g.dispose());
      charMats.forEach((m) => m.dispose());
      charTextures.forEach((t) => t.dispose());
      chassisMat.dispose();
      armMat.dispose();
      edgeMat.dispose();
      lensMat.dispose();
      beamMat.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [targetRef]);

  // Sync palette with dark/light theme changes without recreating WebGL context
  useEffect(() => {
    const mats = matsRef.current;
    if (!mats) return;
    const p = getDronePalette(theme);
    mats.chassisMat.color.setHex(p.chassis);
    mats.armMat.color.setHex(p.arm);
    mats.edgeMat.color.setHex(p.edge);
    mats.beamMat.color.setHex(p.beam);
    mats.lensMat.color.setHex(
      scanningRef.current ? p.lensScan : parkedRef.current ? p.lensParked : p.lensCruise
    );
  }, [theme]);

  return (
    <div
      ref={containerRef}
      className={`drone-overlay-canvas ${visible ? 'is-visible' : ''}`}
      aria-hidden="true"
    />
  );
}
