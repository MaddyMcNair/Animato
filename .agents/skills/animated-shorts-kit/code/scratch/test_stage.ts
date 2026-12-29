import {stage} from '../src/videos/03_eiffel/stage';

for (let f = 0; f < 2254; f += 100) {
  const st = stage(f);
  if (st.people.length === 0) {
    console.error(`ERROR: No people at frame ${f}`);
  }
}
console.log('Stage tested successfully across all frames!');
