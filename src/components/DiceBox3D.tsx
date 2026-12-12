import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundPhase, SymbolId } from '../types/game';
import { createDiceFaceCanvas } from './DongHoArt';

interface DiceBox3DProps {
  dice: [SymbolId, SymbolId, SymbolId];
  phase: RoundPhase;
  rollNonce: number;
}

// Target quaternion for putting a specific symbol face pointing +Y (upward)
function getFaceUpQuaternion(
  symbol: SymbolId,
  yawOffset: number,
  tiltTowardCamera = 0,
): THREE.Quaternion {
  const base = new THREE.Euler(0, 0, 0, 'XYZ');
  switch (symbol) {
    case 'nai': // +Y
      base.set(0, 0, 0);
      break;
    case 'bau': // -Y
      base.set(Math.PI, 0, 0);
      break;
    case 'ga': // +Z
      base.set(-Math.PI / 2, 0, 0);
      break;
    case 'ca': // -Z
      base.set(Math.PI / 2, 0, 0);
      break;
    case 'cua': // +X
      base.set(0, 0, Math.PI / 2);
      break;
    case 'tom': // -X
      base.set(0, 0, -Math.PI / 2);
      break;
  }
  const qFace = new THREE.Quaternion().setFromEuler(base);
  const qYaw = new THREE.Quaternion().setFromAxisAngle(
    new THREE.Vector3(0, 1, 0),
    yawOffset,
  );
  const qTilt = new THREE.Quaternion().setFromAxisAngle(
    new THREE.Vector3(1, 0, 0),
    tiltTowardCamera,
  );
  return qTilt.multiply(qYaw.multiply(qFace));
}

// Decorative folk paper box texture with "BẦU CUA DÂN GIAN"
function createPaperBoxTexture(isFront: boolean): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 512, 512);
  grad.addColorStop(0, '#B92B27');
  grad.addColorStop(0.5, '#A0221E');
  grad.addColorStop(1, '#8A1C19');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 240; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 224, 150, 0.06)' : 'rgba(30, 10, 5, 0.08)';
    ctx.fillRect(Math.random() * 512, Math.random() * 512, 4, 2);
  }

  ctx.strokeStyle = '#F2C14E';
  ctx.lineWidth = 14;
  ctx.strokeRect(22, 22, 468, 468);

  ctx.strokeStyle = '#231914';
  ctx.lineWidth = 4;
  ctx.strokeRect(36, 36, 440, 440);

  [
    [52, 52],
    [460, 52],
    [52, 460],
    [460, 460],
  ].forEach(([x, y]) => {
    ctx.fillStyle = '#F2C14E';
    ctx.beginPath();
    ctx.arc(x, y, 10, 0, Math.PI * 2);
    ctx.fill();
  });

  if (isFront) {
    ctx.fillStyle = '#F6ECD6';
    ctx.beginPath();
    ctx.arc(256, 256, 134, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 8;
    ctx.strokeStyle = '#231914';
    ctx.stroke();

    ctx.lineWidth = 4;
    ctx.strokeStyle = '#D98A1A';
    ctx.beginPath();
    ctx.arc(256, 256, 116, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#B92B27';
    ctx.font = 'bold 50px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('BẦU CUA', 256, 228);

    ctx.fillStyle = '#231914';
    ctx.font = 'bold 34px Georgia, serif';
    ctx.fillText('DÂN GIAN', 256, 286);
  } else {
    ctx.strokeStyle = 'rgba(242, 193, 78, 0.35)';
    ctx.lineWidth = 3;
    for (let x = 80; x <= 432; x += 64) {
      for (let y = 80; y <= 432; y += 64) {
        ctx.beginPath();
        ctx.moveTo(x, y - 16);
        ctx.lineTo(x + 16, y);
        ctx.lineTo(x, y + 16);
        ctx.lineTo(x - 16, y);
        ctx.closePath();
        ctx.stroke();
      }
    }
  }

  return canvas;
}

// Woven bamboo tray texture
function createTrayTexture(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#DFBA77';
  ctx.fillRect(0, 0, 512, 512);

  for (let y = 0; y < 512; y += 16) {
    for (let x = 0; x < 512; x += 32) {
      const offset = ((y / 16) % 2) * 16;
      ctx.fillStyle = (x + offset) % 64 === 0 ? '#CE9F52' : '#E7C88B';
      ctx.fillRect(x + offset, y, 28, 13);
      ctx.strokeStyle = 'rgba(70, 42, 14, 0.25)';
      ctx.lineWidth = 1;
      ctx.strokeRect(x + offset, y, 28, 13);
    }
  }

  ctx.strokeStyle = 'rgba(185, 43, 39, 0.45)';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(256, 256, 175, 0, Math.PI * 2);
  ctx.stroke();

  return canvas;
}

export const DiceBox3D: React.FC<DiceBox3DProps> = ({
  dice,
  phase,
  rollNonce,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef({
    dice,
    phase,
    rollNonce,
  });

  stateRef.current = { dice, phase, rollNonce };

  const animRef = useRef({
    lastPhase: phase as RoundPhase,
    lastNonce: rollNonce,
    openProgress: 0,
    openStartTime: 0,
    closeStartTime: 0,
    closeStartValue: 0,
    diceHiddenTargets: [
      getFaceUpQuaternion(dice[0], -0.18, 0),
      getFaceUpQuaternion(dice[1], 0.22, 0),
      getFaceUpQuaternion(dice[2], 0.05, 0),
    ] as [THREE.Quaternion, THREE.Quaternion, THREE.Quaternion],
    // Showcase targets when opened: aligned cleanly side-by-side & tilted slightly forward toward viewer!
    diceRevealTargets: [
      getFaceUpQuaternion(dice[0], 0, 0.48),
      getFaceUpQuaternion(dice[1], 0, 0.48),
      getFaceUpQuaternion(dice[2], 0, 0.48),
    ] as [THREE.Quaternion, THREE.Quaternion, THREE.Quaternion],
    diceSpinVel: [
      new THREE.Vector3(9, 12, 7),
      new THREE.Vector3(-11, 8, 10),
      new THREE.Vector3(8, -10, -11),
    ],
  });

  useEffect(() => {
    const a = animRef.current;
    const prev = a.lastPhase;
    a.lastPhase = phase;

    if (rollNonce !== a.lastNonce) {
      a.lastNonce = rollNonce;
      a.diceHiddenTargets = [
        getFaceUpQuaternion(dice[0], (Math.random() - 0.5) * 0.55, 0),
        getFaceUpQuaternion(dice[1], (Math.random() - 0.5) * 0.55, 0),
        getFaceUpQuaternion(dice[2], (Math.random() - 0.5) * 0.55, 0),
      ];
      a.diceRevealTargets = [
        getFaceUpQuaternion(dice[0], 0, 0.48),
        getFaceUpQuaternion(dice[1], 0, 0.48),
        getFaceUpQuaternion(dice[2], 0, 0.48),
      ];
      a.diceSpinVel = [
        new THREE.Vector3(10 + Math.random() * 5, 11 + Math.random() * 6, 8 + Math.random() * 5),
        new THREE.Vector3(-(9 + Math.random() * 6), 10 + Math.random() * 5, 9 + Math.random() * 5),
        new THREE.Vector3(9 + Math.random() * 5, -(11 + Math.random() * 5), -(8 + Math.random() * 6)),
      ];
    }

    if (phase === 'opening' && prev !== 'opening') {
      a.openStartTime = performance.now();
    } else if (phase === 'betting' && (prev === 'revealed' || prev === 'opening')) {
      a.closeStartTime = performance.now();
      a.closeStartValue = a.openProgress;
    } else if (phase === 'shaking' || phase === 'ready_to_open') {
      if (a.openProgress > 0.01) {
        a.closeStartTime = performance.now();
        a.closeStartValue = a.openProgress;
      }
    }
  }, [dice, phase, rollNonce]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      const gl = document.createElement('canvas').getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    const width = container.clientWidth || 360;
    const height = container.clientHeight || 260;

    const scene = new THREE.Scene();
    scene.background = null;

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 50);
    camera.position.set(0.45, 4.95, 6.3);
    camera.lookAt(0.35, 0.6, 0);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.86;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.28;
    pmremGenerator.dispose();

    const hemiLight = new THREE.HemisphereLight(0xfff1d6, 0x3b281a, 0.55);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffe8c2, 1.05);
    keyLight.position.set(4.5, 8.5, 5.5);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -4;
    keyLight.shadow.camera.right = 6;
    keyLight.shadow.camera.top = 4;
    keyLight.shadow.camera.bottom = -4;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xffd78a, 0.3);
    rimLight.position.set(-4, 4, -4);
    scene.add(rimLight);

    const disposables: Array<{ dispose: () => void }> = [];
    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    const trayGroup = new THREE.Group();
    trayGroup.position.set(-0.35, 0, 0);
    scene.add(trayGroup);

    const trayTex = new THREE.CanvasTexture(createTrayTexture());
    trayTex.colorSpace = THREE.SRGBColorSpace;
    trayTex.anisotropy = maxAniso;
    disposables.push(trayTex);

    const trayRimGeo = new THREE.CylinderGeometry(2.35, 2.48, 0.24, 48);
    const trayRimMat = new THREE.MeshStandardMaterial({
      color: 0x5c2314,
      roughness: 0.35,
      metalness: 0.08,
    });
    const trayRim = new THREE.Mesh(trayRimGeo, trayRimMat);
    trayRim.position.y = 0.12;
    trayRim.receiveShadow = true;
    trayRim.castShadow = true;
    trayGroup.add(trayRim);
    disposables.push(trayRimGeo, trayRimMat);

    const trayInnerGeo = new THREE.CylinderGeometry(2.14, 2.14, 0.06, 48);
    const trayInnerMat = new THREE.MeshStandardMaterial({
      map: trayTex,
      roughness: 0.72,
      metalness: 0.02,
    });
    const trayInner = new THREE.Mesh(trayInnerGeo, trayInnerMat);
    trayInner.position.y = 0.23;
    trayInner.receiveShadow = true;
    trayGroup.add(trayInner);
    disposables.push(trayInnerGeo, trayInnerMat);

    const shadowGeo = new THREE.PlaneGeometry(11, 7);
    const shadowMat = new THREE.ShadowMaterial({ opacity: 0.28 });
    const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.set(0.6, 0.01, 0);
    shadowPlane.receiveShadow = true;
    scene.add(shadowPlane);
    disposables.push(shadowGeo, shadowMat);

    // Build 6 shared folk-art face decal materials
    const faceOrder: Array<{
      symbol: SymbolId;
      pos: [number, number, number];
      rot: [number, number, number];
    }> = [
      { symbol: 'nai', pos: [0, 0.432, 0], rot: [-Math.PI / 2, 0, 0] },
      { symbol: 'bau', pos: [0, -0.432, 0], rot: [Math.PI / 2, 0, 0] },
      { symbol: 'ga', pos: [0, 0, 0.432], rot: [0, 0, 0] },
      { symbol: 'ca', pos: [0, 0, -0.432], rot: [0, Math.PI, 0] },
      { symbol: 'cua', pos: [0.432, 0, 0], rot: [0, Math.PI / 2, 0] },
      { symbol: 'tom', pos: [-0.432, 0, 0], rot: [0, -Math.PI / 2, 0] },
    ];

    const faceMaterials: THREE.MeshStandardMaterial[] = faceOrder.map((f) => {
      let tex: THREE.CanvasTexture;
      const canvas = createDiceFaceCanvas(f.symbol, () => {
        tex.needsUpdate = true;
      });
      tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = maxAniso;
      const mat = new THREE.MeshStandardMaterial({
        map: tex,
        roughness: 0.84,
        metalness: 0.0,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      });
      disposables.push(tex, mat);
      return mat;
    });

    const dieCoreGeo = new RoundedBoxGeometry(0.86, 0.86, 0.86, 3, 0.1);
    const dieCoreMat = new THREE.MeshStandardMaterial({
      color: 0xd8b478,
      roughness: 0.68,
      metalness: 0.02,
    });
    const decalGeo = new THREE.PlaneGeometry(0.7, 0.7);
    disposables.push(dieCoreGeo, dieCoreMat, decalGeo);

    // Positions inside box vs showcase row when opened ("đưa 3 mặt lại để người chơi dể nhìn kết quả")
    const diceHiddenPositions: [number, number, number][] = [
      [-0.74, 0.69, -0.32],
      [0.7, 0.69, -0.24],
      [-0.02, 0.69, 0.64],
    ];

    const diceRevealPositions: [number, number, number][] = [
      [-0.98, 0.88, 0.45],
      [0.0, 0.88, 0.45],
      [0.98, 0.88, 0.45],
    ];

    const diceGroups: THREE.Group[] = diceHiddenPositions.map((pos, idx) => {
      const g = new THREE.Group();
      const core = new THREE.Mesh(dieCoreGeo, dieCoreMat);
      core.castShadow = true;
      core.receiveShadow = true;
      g.add(core);

      faceOrder.forEach((face, fIdx) => {
        const plate = new THREE.Mesh(decalGeo, faceMaterials[fIdx]);
        plate.position.set(...face.pos);
        plate.rotation.set(...face.rot);
        g.add(plate);
      });

      g.position.set(...pos);
      g.quaternion.copy(animRef.current.diceHiddenTargets[idx]);
      trayGroup.add(g);
      return g;
    });

    // 3D Paper Box ("BẦU CUA DÂN GIAN")
    const boxW = 3.15;
    const boxH = 2.18;
    const boxD = 2.65;
    const wallT = 0.07;

    const boxPivot = new THREE.Group();
    boxPivot.position.set(boxW / 2, 0.25, 0);
    trayGroup.add(boxPivot);

    const boxInnerGroup = new THREE.Group();
    boxInnerGroup.position.set(-boxW / 2, 0, 0);
    boxPivot.add(boxInnerGroup);

    const frontTex = new THREE.CanvasTexture(createPaperBoxTexture(true));
    frontTex.colorSpace = THREE.SRGBColorSpace;
    frontTex.anisotropy = maxAniso;
    const sideTex = new THREE.CanvasTexture(createPaperBoxTexture(false));
    sideTex.colorSpace = THREE.SRGBColorSpace;
    sideTex.anisotropy = maxAniso;

    const boxFrontMat = new THREE.MeshStandardMaterial({
      map: frontTex,
      roughness: 0.65,
      metalness: 0.04,
    });
    const boxSideMat = new THREE.MeshStandardMaterial({
      map: sideTex,
      roughness: 0.7,
      metalness: 0.03,
    });
    const boxKraftInnerMat = new THREE.MeshStandardMaterial({
      color: 0xc29e6d,
      roughness: 0.85,
      metalness: 0.0,
    });
    const goldTrimMat = new THREE.MeshStandardMaterial({
      color: 0xe6b53c,
      roughness: 0.35,
      metalness: 0.55,
    });
    disposables.push(frontTex, sideTex, boxFrontMat, boxSideMat, boxKraftInnerMat, goldTrimMat);

    const topGeo = new THREE.BoxGeometry(boxW, wallT, boxD);
    const topMesh = new THREE.Mesh(topGeo, boxFrontMat);
    topMesh.position.set(0, boxH, 0);
    topMesh.castShadow = true;
    topMesh.receiveShadow = true;
    boxInnerGroup.add(topMesh);
    disposables.push(topGeo);

    const finialGeo = new THREE.CylinderGeometry(0.18, 0.24, 0.16, 20);
    const finialMesh = new THREE.Mesh(finialGeo, goldTrimMat);
    finialMesh.position.set(0, boxH + 0.1, 0);
    finialMesh.castShadow = true;
    boxInnerGroup.add(finialMesh);
    disposables.push(finialGeo);

    const fbGeo = new THREE.BoxGeometry(boxW, boxH, wallT);
    const frontWall = new THREE.Mesh(fbGeo, boxFrontMat);
    frontWall.position.set(0, boxH / 2, boxD / 2 - wallT / 2);
    frontWall.castShadow = true;
    boxInnerGroup.add(frontWall);

    const backWall = new THREE.Mesh(fbGeo, boxSideMat);
    backWall.position.set(0, boxH / 2, -boxD / 2 + wallT / 2);
    backWall.castShadow = true;
    boxInnerGroup.add(backWall);
    disposables.push(fbGeo);

    const lrGeo = new THREE.BoxGeometry(wallT, boxH, boxD - wallT * 2);
    const leftWall = new THREE.Mesh(lrGeo, boxSideMat);
    leftWall.position.set(-boxW / 2 + wallT / 2, boxH / 2, 0);
    leftWall.castShadow = true;
    boxInnerGroup.add(leftWall);

    const rightWall = new THREE.Mesh(lrGeo, boxSideMat);
    rightWall.position.set(boxW / 2 - wallT / 2, boxH / 2, 0);
    rightWall.castShadow = true;
    boxInnerGroup.add(rightWall);
    disposables.push(lrGeo);

    const innerTopGeo = new THREE.PlaneGeometry(boxW - 0.16, boxD - 0.16);
    const innerTop = new THREE.Mesh(innerTopGeo, boxKraftInnerMat);
    innerTop.rotation.x = Math.PI / 2;
    innerTop.position.set(0, boxH - wallT * 0.6, 0);
    boxInnerGroup.add(innerTop);

    const innerLeftGeo = new THREE.PlaneGeometry(boxD - 0.16, boxH - 0.1);
    const innerLeft = new THREE.Mesh(innerLeftGeo, boxKraftInnerMat);
    innerLeft.rotation.y = Math.PI / 2;
    innerLeft.position.set(-boxW / 2 + wallT + 0.005, boxH / 2, 0);
    boxInnerGroup.add(innerLeft);

    const innerBackGeo = new THREE.PlaneGeometry(boxW - 0.16, boxH - 0.1);
    const innerBack = new THREE.Mesh(innerBackGeo, boxKraftInnerMat);
    innerBack.position.set(0, boxH / 2, -boxD / 2 + wallT + 0.005);
    boxInnerGroup.add(innerBack);
    disposables.push(innerTopGeo, innerLeftGeo, innerBackGeo);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 360;
      const h = container.clientHeight || 260;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    const clock = new THREE.Clock();
    const _deltaEuler = new THREE.Euler();
    const _deltaQuat = new THREE.Quaternion();
    const _camTargetPos = new THREE.Vector3();
    const _lookTarget = new THREE.Vector3(0.35, 0.6, 0);
    const _lookGoal = new THREE.Vector3();
    let frameId = 0;
    let disposed = false;

    const OPEN_DURATION_MS = 3000;
    const CLOSE_DURATION_MS = 650;

    function easeSuspense(t: number): number {
      return t < 0.5
        ? 2.2 * t * t * t
        : 1 - Math.pow(-2 * t + 2, 3) / 2;
    }

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();
      const now = performance.now();
      const { phase: curPhase } = stateRef.current;
      const anim = animRef.current;

      if (curPhase === 'opening') {
        const t = Math.min(1, (now - anim.openStartTime) / OPEN_DURATION_MS);
        anim.openProgress = easeSuspense(t);
      } else if (curPhase === 'revealed') {
        anim.openProgress = 1;
      } else if (anim.openProgress > 0) {
        const t = Math.min(1, (now - anim.closeStartTime) / CLOSE_DURATION_MS);
        anim.openProgress = anim.closeStartValue * (1 - t);
        if (t >= 1) anim.openProgress = 0;
      }

      if (curPhase === 'shaking') {
        const shakeX = Math.sin(elapsed * 42) * 0.14 + Math.cos(elapsed * 29) * 0.07;
        const shakeY = Math.abs(Math.sin(elapsed * 26)) * 0.22;
        const shakeZ = Math.cos(elapsed * 37) * 0.11;
        const tiltZ = Math.sin(elapsed * 31) * 0.09;
        const tiltX = Math.cos(elapsed * 24) * 0.08;

        trayGroup.position.set(-0.35 + shakeX * 0.4, shakeY * 0.35, shakeZ * 0.4);
        boxPivot.position.set(boxW / 2 + shakeX * 0.5, 0.25 + shakeY, shakeZ * 0.5);
        boxPivot.rotation.set(tiltX, 0, tiltZ);
      } else {
        trayGroup.position.x = THREE.MathUtils.damp(trayGroup.position.x, -0.35, 10, dt);
        trayGroup.position.y = THREE.MathUtils.damp(trayGroup.position.y, 0, 10, dt);
        trayGroup.position.z = THREE.MathUtils.damp(trayGroup.position.z, 0, 10, dt);

        const targetRotZ = -anim.openProgress * 1.66;
        const liftSlightly = Math.sin(anim.openProgress * Math.PI) * 0.18;
        boxPivot.position.set(
          boxW / 2 + anim.openProgress * 0.52,
          0.25 + liftSlightly,
          -anim.openProgress * 0.22,
        );
        boxPivot.rotation.set(0, 0, targetRotZ);
      }

      // Dice motion: tumbling inside when shaking, lined up & facing player clearly when opened!
      const isRevealing = curPhase === 'opening' || curPhase === 'revealed';
      const showcaseBlend = isRevealing ? Math.max(0, (anim.openProgress - 0.35) / 0.65) : 0;

      diceGroups.forEach((die, idx) => {
        const hidden = diceHiddenPositions[idx];
        const reveal = diceRevealPositions[idx];

        if (curPhase === 'shaking') {
          const vel = anim.diceSpinVel[idx];
          _deltaEuler.set(vel.x * dt, vel.y * dt, vel.z * dt);
          _deltaQuat.setFromEuler(_deltaEuler);
          die.quaternion.premultiply(_deltaQuat).normalize();

          const bounce = Math.abs(Math.sin(elapsed * (16 + idx * 3.5) + idx)) * 0.55;
          const jitterX = Math.sin(elapsed * 22 + idx * 2.1) * 0.14;
          const jitterZ = Math.cos(elapsed * 19 + idx * 1.7) * 0.14;
          die.position.set(hidden[0] + jitterX, hidden[1] + bounce, hidden[2] + jitterZ);
        } else {
          const targetX = THREE.MathUtils.lerp(hidden[0], reveal[0], showcaseBlend);
          const targetY = THREE.MathUtils.lerp(hidden[1], reveal[1], showcaseBlend);
          const targetZ = THREE.MathUtils.lerp(hidden[2], reveal[2], showcaseBlend);

          die.position.x = THREE.MathUtils.damp(die.position.x, targetX, 10, dt);
          die.position.y = THREE.MathUtils.damp(die.position.y, targetY, 10, dt);
          die.position.z = THREE.MathUtils.damp(die.position.z, targetZ, 10, dt);

          const targetQuat =
            showcaseBlend > 0.2
              ? anim.diceRevealTargets[idx]
              : anim.diceHiddenTargets[idx];
          die.quaternion.slerp(targetQuat, 1 - Math.exp(-8 * dt));
        }
      });

      // Bring camera smoothly toward the 3 aligned dice when opened so results are super easy to read
      if (isRevealing && anim.openProgress > 0.35) {
        _camTargetPos.set(-0.32, 3.65, 5.1);
        _lookGoal.set(-0.28, 0.72, 0.35);
      } else {
        _camTargetPos.set(0.45, 4.95, 6.3);
        _lookGoal.set(0.35, 0.6, 0);
      }
      camera.position.lerp(_camTargetPos, 1 - Math.exp(-3.2 * dt));
      _lookTarget.lerp(_lookGoal, 1 - Math.exp(-3.2 * dt));
      camera.lookAt(_lookTarget);

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }
    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className="relative w-full h-full min-h-[150px] select-none">
      <div ref={mountRef} className="w-full h-full" />
      {phase === 'betting' && (
        <div className="pointer-events-none absolute bottom-1.5 left-1/2 -translate-x-1/2 whitespace-nowrap bg-[#231914]/85 text-[#F6ECD6] px-2.5 py-0.5 rounded text-[11px] font-medium">
          Hộp giấy đang đậy kín
        </div>
      )}
      {phase === 'shaking' && (
        <div className="pointer-events-none absolute bottom-1.5 left-1/2 -translate-x-1/2 whitespace-nowrap bg-[#B92B27]/95 text-[#FFF5E0] px-2.5 py-0.5 rounded text-[11px] font-semibold">
          Đang lắc xí ngầu...
        </div>
      )}
      {phase === 'opening' && (
        <div className="pointer-events-none absolute bottom-1.5 left-1/2 -translate-x-1/2 whitespace-nowrap bg-[#D98A1A]/95 text-[#231914] px-2.5 py-0.5 rounded text-[11px] font-bold">
          Đang khui hộp từ từ...
        </div>
      )}
    </div>
  );
};
