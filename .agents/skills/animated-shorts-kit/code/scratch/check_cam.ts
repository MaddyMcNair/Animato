import {camAt} from '../src/engine/camera/camera';

for (const fr of [10, 50, 300, 500, 1480, 1680, 2150]) {
  const rt = fr / 30;
  const c = camAt(rt);
  console.log(`Frame ${fr} (t=${rt.toFixed(2)}s):`);
  console.log(`  Cam Pos: [${c.p.x.toFixed(2)}, ${c.p.y.toFixed(2)}, ${c.p.z.toFixed(2)}]`);
  console.log(`  LookAt:  [${c.l.x.toFixed(2)}, ${c.l.y.toFixed(2)}, ${c.l.z.toFixed(2)}]`);
  console.log(`  Yaw/Pitch: ${c.yaw.toFixed(2)} rad, ${c.pitch.toFixed(2)} rad`);
  console.log(`  FOV:     ${c.fov.toFixed(1)}`);
}
