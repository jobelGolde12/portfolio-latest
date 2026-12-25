// Dev-only test fixture: writes a tiny morph-target GLB to public/models.
// Used to prove the external-character loader path; delete the output after.
import * as THREE from 'three';

// Node has no FileReader; the GLTF binary exporter only uses it to read a Blob.
globalThis.FileReader = class FileReaderShim {
  result = null;
  onloadend = null;
  readAsArrayBuffer(blob) {
    blob.arrayBuffer().then((buffer) => {
      this.result = buffer;
      this.onloadend?.();
    });
  }
};
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import { mkdir, writeFile } from 'node:fs/promises';

const scene = new THREE.Scene();

const geometry = new THREE.BoxGeometry(0.4, 1.3, 0.25, 2, 2, 2);
geometry.translate(0, 0.65, 0);

// One morph target that squashes the head area, standing in for jawOpen.
const base = geometry.attributes.position;
const morph = new Float32Array(base.count * 3);
for (let i = 0; i < base.count; i += 1) {
  const y = base.getY(i);
  const weight = y > 1.15 ? 0.06 : 0;
  morph[i * 3] = 0;
  morph[i * 3 + 1] = weight;
  morph[i * 3 + 2] = 0;
}
geometry.morphAttributes.position = [new THREE.Float32BufferAttribute(morph, 3)];
geometry.morphTargetsRelative = true;

const material = new THREE.MeshStandardMaterial({ name: 'skin', color: '#b07d5b', roughness: 0.6 });
const mesh = new THREE.Mesh(geometry, material);
mesh.name = 'Character';
mesh.updateMorphTargets();
mesh.morphTargetDictionary = { jawOpen: 0, eyeBlinkLeft: 0, eyeBlinkRight: 0 };
mesh.morphTargetInfluences = [0];
scene.add(mesh);

// A looping idle clip so the animation path is exercised too.
const track = new THREE.NumberKeyframeTrack('.position[y]', [0, 1, 2], [0, 0.004, 0]);
const clip = new THREE.AnimationClip('Idle', 2, [track]);

const exporter = new GLTFExporter();
const buffer = await new Promise((resolve, reject) => {
  exporter.parse(scene, resolve, reject, { binary: true, animations: [clip] });
});

await mkdir('public/models', { recursive: true });
await writeFile('public/models/character.glb', Buffer.from(buffer));
console.log('wrote public/models/character.glb', Buffer.from(buffer).length, 'bytes');
