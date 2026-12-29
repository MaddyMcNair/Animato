import fs from 'fs';
import path from 'path';

const filePath = path.resolve('.agents/skills/animated-shorts-kit/code/src/videos/07_bobross/set.tsx');
let code = fs.readFileSync(filePath, 'utf8');

// 1. Refine Scene 1 empty chair materials so it's a beautifully illuminated warm artist armchair
const chairOld = `            {[[-0.22, -0.18], [0.22, -0.18], [-0.22, 0.18], [0.22, 0.18]].map(([x, z], idx) => (
              <group key={idx} position={[x, 0.22, z]}>
                <OutlinedCyl s={[0.04, 0.44, 0.04]} mat={WOOD_DARK_MAT} />
                <mesh geometry={UNIT_CYL} material={BRASS_SHINE_MAT} position={[0, -0.20, 0]} scale={[0.044, 0.04, 0.044]} />
              </group>
            ))}
            <OutlinedBox p={[0, 0.44, 0]} s={[0.54, 0.08, 0.48]} mat={WOOD_CHAIR_MAT} />
            <OutlinedBox p={[0, 0.47, 0]} s={[0.48, 0.03, 0.42]} mat={WOOD_DARK_MAT} />
            <OutlinedBox p={[-0.26, 0.64, 0]} s={[0.06, 0.04, 0.44]} mat={WOOD_CHAIR_MAT} />
            <OutlinedBox p={[0.26, 0.64, 0]} s={[0.06, 0.04, 0.44]} mat={WOOD_CHAIR_MAT} />
            <OutlinedCyl p={[-0.24, 0.88, -0.20]} s={[0.034, 0.58, 0.034]} mat={WOOD_DARK_MAT} />
            <OutlinedCyl p={[0.24, 0.88, -0.20]} s={[0.034, 0.58, 0.034]} mat={WOOD_DARK_MAT} />
            <OutlinedBox p={[0, 1.12, -0.20]} s={[0.52, 0.12, 0.04]} mat={WOOD_CHAIR_MAT} />
            <OutlinedBox p={[0, 0.92, -0.20]} s={[0.46, 0.05, 0.03]} mat={WOOD_CHAIR_MAT} />
            <OutlinedBox p={[0, 0.74, -0.20]} s={[0.46, 0.05, 0.03]} mat={WOOD_CHAIR_MAT} />`;

const chairNew = `            {[[-0.22, -0.18], [0.22, -0.18], [-0.22, 0.18], [0.22, 0.18]].map(([x, z], idx) => (
              <group key={idx} position={[x, 0.22, z]}>
                <OutlinedCyl s={[0.045, 0.44, 0.045]} mat={WOOD_OAK_MAT} />
                <mesh geometry={UNIT_CYL} material={BRASS_SHINE_MAT} position={[0, -0.20, 0]} scale={[0.048, 0.04, 0.048]} />
              </group>
            ))}
            <OutlinedBox p={[0, 0.44, 0]} s={[0.56, 0.08, 0.48]} mat={WOOD_OAK_MAT} />
            <OutlinedBox p={[0, 0.48, 0]} s={[0.50, 0.04, 0.42]} mat={SOFA_CRIMSON_MAT} />
            <OutlinedBox p={[-0.26, 0.64, 0]} s={[0.06, 0.04, 0.44]} mat={WOOD_OAK_MAT} />
            <OutlinedBox p={[0.26, 0.64, 0]} s={[0.06, 0.04, 0.44]} mat={WOOD_OAK_MAT} />
            <OutlinedCyl p={[-0.24, 0.88, -0.20]} s={[0.038, 0.58, 0.038]} mat={WOOD_OAK_MAT} />
            <OutlinedCyl p={[0.24, 0.88, -0.20]} s={[0.038, 0.58, 0.038]} mat={WOOD_OAK_MAT} />
            <OutlinedBox p={[0, 1.12, -0.20]} s={[0.54, 0.12, 0.04]} mat={WOOD_OAK_MAT} />
            <OutlinedBox p={[0, 0.92, -0.20]} s={[0.48, 0.05, 0.03]} mat={WOOD_OAK_MAT} />
            <OutlinedBox p={[0, 0.74, -0.20]} s={[0.48, 0.05, 0.03]} mat={WOOD_OAK_MAT} />`;

if (code.includes(chairOld)) {
  code = code.replace(chairOld, chairNew);
  console.log('Updated Scene 1 chair illumination');
} else {
  console.error('Could not find chairOld');
}

// 2. Refine Scene 5 bed alignment so Sergeant sits directly on the bed
const scene5Old = /\{\/\* -+ \*\/\}\s*\{\/\* SCENE 5: HATED IT[\s\S]*?\{f >= S\.hated_it && f < S\.born_florida && \([\s\S]*?\)\s*\}\s*(?=\{\/\* -+ \*\/\}\s*\{\/\* SCENE 6)/m;

const scene5New = `{/* ------------------------------------------------------------- */}
      {/* SCENE 5: HATED IT (270..336) - Nighttime Barracks Bunk */}
      {/* ------------------------------------------------------------- */}
      {f >= S.hated_it && f < S.born_florida && (
        <group>
          {/* Wood floor */}
          <mesh geometry={UNIT_PLANE} material={getBarracksFloorMat()} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 7.5]} scale={[14, 14, 1]} />
          {/* Barracks Wall */}
          <mesh geometry={UNIT_PLANE} material={TIMBER_WALL_MAT} position={[0, 2.0, 4.9]} scale={[12, 4.0, 1]} />

          {/* Night window with deep blue sky, crescent moon and stars right behind Bob's shoulder */}
          <group position={[-0.60, 1.45, 4.95]}>
            <mesh geometry={UNIT_BOX} material={INK_MAT} scale={[1.14, 1.14, 0.04]} />
            <mesh geometry={UNIT_PLANE} material={getNightWindowMat()} position={[0, 0, 0.025]} scale={[1.10, 1.10, 1]} />
          </group>

          {/* Horizontal Bunk Bed oriented across room at Z = 7.38 (Matching Sergeant BARRACKS_BED_POS = [0.05, 0.0, 7.38]) */}
          <group position={[0.05, 0, 7.38]}>
            {/* 4 Corner Posts */}
            {[[-0.62, -0.26], [0.62, -0.26], [-0.62, 0.26], [0.62, 0.26]].map(([bx, bz], bi) => (
              <OutlinedCyl key={bi} p={[bx, 0.45, bz]} s={[0.042, 0.90, 0.042]} mat={METAL_GREY_MAT} />
            ))}
            {/* Mattress Frame */}
            <OutlinedBox p={[0, 0.38, 0]} s={[1.25, 0.08, 0.54]} mat={BARRACKS_TRIM_MAT} />
            {/* Olive Green Military Blanket Mattress Top at Y = 0.50 (where hips sit naturally) */}
            <OutlinedBox p={[-0.04, 0.48, 0]} s={[1.18, 0.12, 0.50]} mat={BARRACKS_WALL_MAT} />
            {/* White Pillow on left side */}
            <OutlinedBox p={[-0.44, 0.56, 0]} s={[0.28, 0.08, 0.42]} mat={FLAG_WHITE_MAT} />
            {/* Contact shadow under bed */}
            <mesh geometry={UNIT_PLANE} material={getContactShadowMat()} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]} scale={[1.5, 0.75, 1]} />
          </group>

          {/* Footlocker trunk beside bed */}
          <group position={[0.88, 0, 7.38]}>
            <OutlinedBox p={[0, 0.16, 0]} s={[0.34, 0.30, 0.52]} mat={BARRACKS_TRIM_MAT} />
            <mesh geometry={UNIT_BOX} material={BRASS_SHINE_MAT} position={[-0.17, 0.18, 0]} scale={[0.02, 0.06, 0.06]} />
            <mesh geometry={UNIT_PLANE} material={getContactShadowMat()} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]} scale={[0.5, 0.65, 1]} />
          </group>
        </group>
      )}
      
      `;

if (scene5Old.test(code)) {
  code = code.replace(scene5Old, scene5New);
  console.log('Updated Scene 5 bed alignment');
} else {
  console.error('Could not find scene5Old');
}

fs.writeFileSync(filePath, code, 'utf8');
console.log('Fine-tuning completed!');
