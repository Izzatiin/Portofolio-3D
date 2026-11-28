// Sources (CC0, Quaternius, via poly.pizza): see CREDITS.md. Put Hoodie/Casual/Business/Woman.glb into tools-src/, then: npm run models
import { NodeIO } from '@gltf-transform/core';
import { EXTMeshoptCompression, EXTTextureWebP, KHRMeshQuantization } from '@gltf-transform/extensions';
import { dedup, prune, quantize, meshopt, textureCompress, resample } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptDecoder } from 'meshoptimizer';
import sharp from 'sharp';

// Keep only the clips the site uses (names after the "Armature|" prefix).
const KEEP = {
  Hoodie: ['Idle_Neutral', 'Wave', 'Interact'],
  Casual: ['Idle_Neutral', 'Wave', 'Interact'],
  Business: ['Idle_Neutral', 'Wave', 'Interact'],
  Woman: ['Female_Idle', 'Female_Clapping'],
};

await MeshoptEncoder.ready;
await MeshoptDecoder.ready;
const io = new NodeIO()
  .registerExtensions([EXTMeshoptCompression, EXTTextureWebP, KHRMeshQuantization])
  .registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });

for (const [name, clips] of Object.entries(KEEP)) {
  const doc = await io.read(`tools-src/${name}.glb`);
  doc.getRoot().listAnimations().filter((a) => !clips.includes(a.getName().replace(/^.*\|/, ''))).forEach((a) => a.dispose());
  await doc.transform(
    dedup(),
    resample({ tolerance: 0.001 }),
    prune(),
    textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [1024, 1024] }),
    quantize(),
    meshopt({ encoder: MeshoptEncoder, level: 'high' }),
  );
  await io.write(`public/models/${name}.glb`, doc);
}
