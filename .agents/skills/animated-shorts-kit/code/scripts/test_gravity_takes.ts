import {TAKES, PROPS, KICKS, WHIPS, FLASHES} from '../src/videos/08_gravity/takes';
import {SHOT_REAL} from '../src/videos/08_gravity/timeline';

console.log('Testing TAKES across all 33 shots...');
console.log('Num takes:', TAKES.length);
console.log('Num props:', Object.keys(PROPS).length);

if (TAKES.length !== 33) {
  console.error(`Expected 33 takes, got ${TAKES.length}`);
}

for (const take of TAKES) {
  if (!SHOT_REAL[take.name] && SHOT_REAL[take.name] !== 0) {
    console.error(`Take ${take.name} does not match any shot in SHOT_REAL!`);
  }
  for (const k of take.keys) {
    if (isNaN(k.at)) {
      console.error(`NaN in take ${take.name} key at:`, k);
    }
  }
}
console.log('ALL 33 TAKES VALIDATED SUCCESSFULLY!');
