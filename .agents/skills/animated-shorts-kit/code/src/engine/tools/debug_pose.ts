import { computePose } from '../chars/rig';
import { SK, LOOKS } from '../chars/charparts';
import * as THREE from 'three';

const sailor = { who: 'greek_sailor', p: [-0.92, 0, 6], act: 'row', sit: true, view: 'side', dir: 1 };
const pose = computePose(sailor as any, 1350, 'side', 1, new THREE.Vector3(0, 1.5, 11));

console.log('Side-view sailor pose:', {
  lL: pose.lL,
  lR: pose.lR,
  aL: pose.aL,
  aR: pose.aR,
  lean: pose.lean,
});
