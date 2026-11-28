import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Billboard, Environment, Lightformer, Sparkles, useProgress, useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { characters, techStack, type CharacterId } from '../data/content';
import { loadModel, type Model } from './models';
import { bus, isPhone, pointer, pose, reducedMotion, type Gesture } from '../shared';

type Props = { selected: CharacterId; active: boolean; onReady: () => void; onBusy: (b: boolean) => void; onProgress: (p: number) => void };

const { damp, clamp } = THREE.MathUtils;
const easeOutBack = (t: number) => 1 + 2.70158 * Math.pow(t - 1, 3) + 1.70158 * Math.pow(t - 1, 2);

type Cfg = (typeof characters)[number];

function Orbit() {
  const textures = useTexture(techStack.map((t) => t.icon));
  const group = useRef<THREE.Group>(null!);
  const still = useMemo(reducedMotion, []);
  useFrame(({ clock }) => {
    const t = still ? 0 : clock.elapsedTime * 0.35;
    group.current.children.forEach((c, i) => {
      const a = t + (i / techStack.length) * Math.PI * 2;
      c.position.set(Math.cos(a) * 0.42, 0.52 + Math.sin(a * 1.5) * 0.14, Math.sin(a) * 0.45);
    });
  });
  return (
    <group ref={group}>
      {textures.map((tex, i) => (
        <Billboard key={techStack[i].name}>
          <mesh renderOrder={1}>
            <circleGeometry args={[0.04, 32]} />
            <meshBasicMaterial color="#f2ecdf" depthTest={false} transparent />
          </mesh>
          <mesh position={[0, 0, 0.01]} renderOrder={2}>
            <planeGeometry args={[0.05, 0.05]} />
            <meshBasicMaterial map={tex} transparent depthTest={false} toneMapped={false} />
          </mesh>
        </Billboard>
      ))}
    </group>
  );
}

const tmpE = new THREE.Euler();

function Rig({ model, cfg, phone }: { model: Model; cfg: Cfg; phone: boolean }) {
  const root = useRef<THREE.Group>(null!);
  const body = useRef<THREE.Group>(null!);
  const ring = useRef<THREE.Mesh>(null!);
  const viewport = useThree((s) => s.viewport);
  const still = useMemo(reducedMotion, []);
  const disc = useMemo(() => new THREE.Color(cfg.accent).lerp(new THREE.Color('#0c0b09'), 0.88), [cfg.accent]);
  const look = useRef({ x: 0, y: 0 });
  const intro = useRef(still ? 1 : 0);
  const prev = useRef({ x: pose.x, y: pose.y });
  const lean = useRef({ z: 0, x: 0 });
  const applied = useRef({ head: new THREE.Quaternion(), neck: new THREE.Quaternion(), spine: new THREE.Quaternion() });

  const { scene, norm, mixer, actions, head, neck, spine } = useMemo(() => {
    const scene = model.scene;
    // Measured once, while detached: a cached scene re-mounted under a scaled parent would measure wrong.
    scene.userData.norm ??= (() => {
      const box = new THREE.Box3().setFromObject(scene);
      return { s: 1 / box.getSize(new THREE.Vector3()).y, y: -box.min.y };
    })();
    scene.traverse((o) => (o.frustumCulled = false));
    const mixer = new THREE.AnimationMixer(scene);
    const actions = Object.fromEntries(Object.entries(model.clips).map(([n, c]) => [n, mixer.clipAction(c)]));
    return {
      scene,
      mixer,
      actions,
      norm: scene.userData.norm as { s: number; y: number },
      head: scene.getObjectByName('Head'),
      neck: scene.getObjectByName('Neck'),
      spine: scene.getObjectByName('Torso'),
    };
  }, [model]);

  useEffect(() => {
    let current = actions[cfg.idle];
    current.reset().play();
    if (still) {
      mixer.update(0.4);
      mixer.timeScale = 0;
      return;
    }
    let back: ReturnType<typeof setTimeout>;
    const play = (name: string) => {
      const next = actions[name];
      if (!next) return;
      clearTimeout(back);
      next.reset().fadeIn(0.35);
      next.setLoop(name === cfg.idle ? THREE.LoopRepeat : THREE.LoopOnce, 1);
      next.clampWhenFinished = true;
      next.play();
      if (next !== current) current.fadeOut(0.35);
      current = next;
      if (name !== cfg.idle) back = setTimeout(() => play(cfg.idle), (next.getClip().duration - 0.3) * 1000);
    };
    const run = (g: Gesture) => play(g === 'hello' ? cfg.hello : cfg.extra[Math.floor(Math.random() * cfg.extra.length)]);
    const off = bus.on(run);
    run('hello');
    const wander = setInterval(() => run('extra'), 8000 + Math.random() * 4000);
    return () => {
      off();
      clearInterval(wander);
      clearTimeout(back);
      mixer.stopAllAction();
    };
  }, [actions, mixer, still, cfg]);

  useFrame(({ clock }, dt) => {
    const a = applied.current;
    // Clips may not key these bones, so last frame's look offset must be removed before it is re-applied.
    head?.quaternion.multiply(a.head.invert());
    neck?.quaternion.multiply(a.neck.invert());
    spine?.quaternion.multiply(a.spine.invert());
    a.head.identity();
    a.neck.identity();
    a.spine.identity();

    mixer.update(Math.min(dt, 0.05));

    const g = root.current;
    intro.current = Math.min(1, intro.current + dt / 0.9);
    const k = easeOutBack(intro.current);
    // Cap height by width so body + orbit (about 1.05 x height wide) stay inside the viewport.
    const h = Math.max(Math.min(pose.h * viewport.height, viewport.width * (phone ? 0.9 : 0.45)) * k, 0.0001);
    g.scale.setScalar(h);
    const reach = viewport.width / 2 - 0.56 * h * (phone ? 0.8 : 1);
    const px = clamp((pose.x * viewport.width) / 2, -reach, reach);
    g.position.set(px, (pose.y * viewport.height) / 2 - h / 2, 0);
    if (still) return;

    // Lean into scroll movement and sway gently so the figure never looks pinned in place.
    const vx = (pose.x - prev.current.x) / Math.max(dt, 0.001);
    const vy = (pose.y - prev.current.y) / Math.max(dt, 0.001);
    prev.current.x = pose.x;
    prev.current.y = pose.y;
    lean.current.z = damp(lean.current.z, clamp(-vx * 0.08, -0.2, 0.2), 4, dt);
    lean.current.x = damp(lean.current.x, clamp(vy * 0.05, -0.15, 0.15), 4, dt);
    const t = clock.elapsedTime;

    look.current.x = damp(look.current.x, pointer.x, 4, dt);
    look.current.y = damp(look.current.y, pointer.y, 4, dt);
    const { x, y } = look.current;
    body.current.rotation.set(lean.current.x, (1 - intro.current) * -2.4 + x * 0.32 + Math.sin(t * 0.5) * 0.05, lean.current.z);
    g.position.y += Math.sin(t * 1.6) * 0.004 * h;

    const bend = (bone: THREE.Object3D | undefined, q: THREE.Quaternion, pitch: number, yaw: number) => {
      if (bone) bone.quaternion.multiply(q.setFromEuler(tmpE.set(pitch, yaw, 0)));
    };
    bend(head, a.head, -y * 0.3, x * 0.55);
    bend(neck, a.neck, -y * 0.15, x * 0.3);
    bend(spine, a.spine, 0, x * 0.12);
    if (ring.current) ring.current.rotation.z += dt * 0.4;
  });

  return (
    <group ref={root}>
      <group ref={body}>
        <group scale={norm.s} position={[0, norm.y * norm.s, 0]}>
          <primitive object={scene} />
        </group>
      </group>
      <mesh position={[0, 0.56, -0.45]}>
        <circleGeometry args={[0.38, 64]} />
        <meshBasicMaterial color={disc} toneMapped={false} />
      </mesh>
      <mesh position={[0, 0.56, -0.44]}>
        <ringGeometry args={[0.395, 0.4, 96]} />
        <meshBasicMaterial color="#c8a96b" toneMapped={false} />
      </mesh>
      {!phone && !still && <Sparkles count={14} scale={[3.2, 2.4, 1.4]} position={[0, 0.5, -0.3]} size={16} speed={0.12} color="#c8a96b" opacity={0.16} />}
      {!phone && !still && <Sparkles count={40} scale={[1.5, 1.7, 0.8]} position={[0, 0.55, 0]} size={3} speed={0.25} color="#c8a96b" opacity={0.8} />}
      {!phone && (
      <mesh ref={ring} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]}>
        <ringGeometry args={[0.3, 0.315, 64, 1, 0, Math.PI * 1.6]} />
        <meshBasicMaterial color={cfg.accent} side={THREE.DoubleSide} />
      </mesh>
      )}
      <Suspense fallback={null}>
        <group scale={phone ? 0.8 : 1}>
          <Orbit />
        </group>
      </Suspense>
    </group>
  );
}

function Stage({ selected, onReady, onBusy }: Pick<Props, 'selected' | 'onReady' | 'onBusy'>) {
  const rim = useRef<THREE.DirectionalLight>(null!);
  const [shown, setShown] = useState<{ id: CharacterId; model: Model } | null>(null);
  const phone = useMemo(isPhone, []);
  const instant = useMemo(reducedMotion, []);
  const cfg = characters.find((c) => c.id === (shown?.id ?? selected))!;
  const accent = cfg.accent;

  // Camera drifts with the cursor so disc, figure and orbit separate in depth; rim light breathes.
  useFrame(({ camera, clock }, dt) => {
    if (instant || phone) return;
    camera.position.x = damp(camera.position.x, pointer.x * 0.25, 3, dt);
    camera.position.y = damp(camera.position.y, pointer.y * 0.14, 3, dt);
    camera.lookAt(0, 0, 0);
    rim.current.intensity = 3 + Math.sin(clock.elapsedTime * 0.8);
  });

  useEffect(() => {
    if (shown?.id === selected) return;
    let live = true;
    onBusy(true);
    setShown(null); // unmount old rig; the new one springs up from zero (the swap transition)
    Promise.all([loadModel(selected), new Promise((r) => setTimeout(r, instant ? 0 : 220))])
      .then(([model]) => {
        if (!live) return;
        setShown({ id: selected, model });
        onBusy(false);
        onReady();
      })
      .catch(() => live && onBusy(false));
    return () => {
      live = false;
    };
  }, [selected]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      <hemisphereLight args={['#fff4e0', '#3a3228', phone ? 1.8 : 0.9]} />
      <directionalLight position={[2, 3, 4]} intensity={phone ? 2.6 : 2.2} />
      <directionalLight ref={rim} position={[-3, 2, -2]} intensity={3} color={accent} />
      {!phone && (
        <Environment resolution={64} environmentIntensity={1.3}>
          <Lightformer form="rect" intensity={4} position={[0, 4, 3]} scale={[8, 3, 1]} />
          <Lightformer form="rect" intensity={2} color={accent} position={[-5, 1, -2]} scale={[2, 6, 1]} />
          <Lightformer form="rect" intensity={1.5} position={[5, 0, 2]} scale={[2, 5, 1]} />
        </Environment>
      )}
      {shown && <Rig key={shown.id} model={shown.model} cfg={cfg} phone={phone} />}
    </>
  );
}

export default function Scene(props: Props) {
  const phone = useMemo(isPhone, []);
  const { progress } = useProgress();
  const { onProgress } = props;
  useEffect(() => onProgress(progress), [progress, onProgress]);
  useEffect(() => {
    const move = (e: PointerEvent) => {
      pointer.x = (e.clientX / innerWidth) * 2 - 1;
      pointer.y = -((e.clientY / innerHeight) * 2 - 1);
    };
    addEventListener('pointermove', move, { passive: true });
    return () => removeEventListener('pointermove', move);
  }, []);
  return (
    <Canvas
      className="stage"
      aria-hidden="true"
      frameloop={props.active ? 'always' : 'never'}
      dpr={phone ? [1, 1.5] : [1, 2]}
      camera={{ fov: 30, position: [0, 0, 8] }}
      gl={{ antialias: !phone, alpha: true, powerPreference: 'high-performance' }}
    >
      <Stage selected={props.selected} onReady={props.onReady} onBusy={props.onBusy} />
    </Canvas>
  );
}
