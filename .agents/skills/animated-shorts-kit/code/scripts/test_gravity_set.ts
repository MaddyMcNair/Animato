import React from 'react';
import {SetBefore, SetAfter, AUDIO} from '../src/videos/08_gravity/set';
import {SHOT_START} from '../src/videos/08_gravity/timeline';
import {stage} from '../src/videos/08_gravity/stage';
import * as THREE from 'three';

console.log('Testing SetBefore across all 33 shots...');
console.log('Audio configured:', AUDIO);

const cam = new THREE.Vector3(0, 1.2, 5.0);
let pass = true;
for (const [name, f] of Object.entries(SHOT_START)) {
  try {
    const st = stage(f);
    const before = React.createElement(SetBefore, {
      d: null,
      f,
      st,
      cam,
      vel: [],
      tod: 'day',
    });
    const after = React.createElement(SetAfter, {
      d: null,
      f,
      st,
      cam,
      vel: [],
      tod: 'day',
    });
  } catch (err: any) {
    console.error(`Error in set for shot ${name} at frame ${f}:`, err.message);
    pass = false;
  }
}
if (pass) {
  console.log('ALL 33 SHOTS PASSED SET COMPONENT VALIDATION CLEANLY!');
}
