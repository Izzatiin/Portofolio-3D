import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import type { CharacterId } from '../data/content';

const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
export type Model = { scene: THREE.Group; clips: Record<string, THREE.AnimationClip> };

const cache = new Map<string, Promise<unknown>>();
function load<T>(key: string, fn: () => Promise<T>) {
  let p = cache.get(key) as Promise<T> | undefined;
  if (!p) {
    p = fn();
    cache.set(key, p);
    p.catch(() => cache.delete(key));
  }
  return p;
}

/** Characters download on first request. Clip names lose the armature prefix ("CharacterArmature|Wave" -> "Wave"). */
export async function loadModel(id: CharacterId): Promise<Model> {
  const gltf = await load(id, () => loader.loadAsync(`/models/${id}.glb`));
  return { scene: gltf.scene, clips: Object.fromEntries(gltf.animations.map((c) => [c.name.replace(/^.*\|/, ''), c])) };
}
