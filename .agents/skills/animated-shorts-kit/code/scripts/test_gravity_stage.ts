import {stage} from '../src/videos/08_gravity/stage';
import {SHOT_START} from '../src/videos/08_gravity/timeline';

console.log('Testing stage across all 33 shots...');
let pass = true;
for (const [name, f] of Object.entries(SHOT_START)) {
  try {
    const s = stage(f);
    if (!s.people || s.people.length === 0) {
      console.warn(`Warning: Shot ${name} at frame ${f} has no people!`);
    } else {
      const p = s.people[0];
      // verify no NaN
      if (p.p.some(isNaN)) {
        console.error(`NaN in position for shot ${name}`);
        pass = false;
      }
    }
  } catch (err: any) {
    console.error(`Error in shot ${name} at frame ${f}:`, err.message);
    pass = false;
  }
}
if (pass) {
  console.log('ALL 33 SHOTS PASSED STAGE VALIDATION CLEANLY!');
}
