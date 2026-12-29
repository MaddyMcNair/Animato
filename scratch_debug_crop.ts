import * as THREE from 'three';
import {camAt, applyCam, charPts, ASPECT} from '../.agents/skills/animated-shorts-kit/code/src/engine/camera/camera';
import {stage} from '../.agents/skills/animated-shorts-kit/code/src/engine/core/staging';
import {setupAt} from '../.agents/skills/animated-shorts-kit/code/src/engine/camera/camera';

const fr = 2136;
const rt = fr / 30;
const c = camAt(rt);
console.log('c.p:', c.p, 'c.anchor:', c.anchor);
const st = stage(fr);
console.log('people count:', st.people.length);
const p = st.people.find((x) => x.who === 'bob_iconic');
console.log('person:', p);
if (p) {
  const q = charPts(p, fr, c.p, null);
  console.log('q.top:', q.top);
  console.log('q.chin:', q.chin);
  console.log('q.head:', q.head);
  const cam = new THREE.PerspectiveCamera(40, ASPECT, 0.05, 80);
  applyCam(cam, c);
  console.log('cam pos:', cam.position, 'cam matrixWorld:', cam.matrixWorld.elements.slice(0, 4));
  const proj = q.top.clone().project(cam);
  console.log('proj top:', proj);
}
const s = setupAt(rt);
console.log('setupAt:', s);
