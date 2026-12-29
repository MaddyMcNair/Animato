import fs from 'fs';
import path from 'path';

const filePath = path.resolve('.agents/skills/animated-shorts-kit/code/src/videos/07_bobross/set.tsx');
let code = fs.readFileSync(filePath, 'utf8');

// 1. Fix OutlinedBox and OutlinedCyl to use INK_OUTLINE_MAT (inverted hull with side: THREE.BackSide)
code = code.replace(
  '<mesh geometry={UNIT_BOX} material={INK_MAT} scale={[s[0] + k, s[1] + k, s[2] + k]} />',
  '<mesh geometry={UNIT_BOX} material={INK_OUTLINE_MAT} scale={[s[0] + k, s[1] + k, s[2] + k]} />'
);

code = code.replace(
  '<mesh geometry={UNIT_CYL} material={INK_MAT} scale={[s[0] + k, s[1] + k * 0.4, s[2] + k]} />',
  '<mesh geometry={UNIT_CYL} material={INK_OUTLINE_MAT} scale={[s[0] + k, s[1] + k * 0.4, s[2] + k]} />'
);

// 2. Fix Scene 5 bed alignment so bed is behind sergeant and he sits on front edge
const bedOld = /\{\/\* Horizontal Bunk Bed oriented across room at Z = 7\.38[\s\S]*?<group position=\{\[0\.05, 0, 7\.38\]\}>[\s\S]*?<\/group>\s*<\/group>\s*\)/m;

const bedNew = `{/* Horizontal Bunk Bed positioned behind Sergeant so he sits on the front edge at Z = 7.38 */}
          <group position={[0.05, 0, 7.08]}>
            {/* 4 Corner Posts */}
            {[[-0.62, -0.30], [0.62, -0.30], [-0.62, 0.30], [0.62, 0.30]].map(([bx, bz], bi) => (
              <OutlinedCyl key={bi} p={[bx, 0.45, bz]} s={[0.042, 0.90, 0.042]} mat={METAL_GREY_MAT} />
            ))}
            {/* Mattress Frame */}
            <OutlinedBox p={[0, 0.38, 0]} s={[1.25, 0.08, 0.60]} mat={BARRACKS_TRIM_MAT} />
            {/* Olive Green Military Blanket Mattress Top at Y = 0.48 */}
            <OutlinedBox p={[-0.04, 0.44, 0]} s={[1.18, 0.08, 0.56]} mat={BARRACKS_WALL_MAT} />
            {/* White Pillow at back head of bed */}
            <OutlinedBox p={[-0.44, 0.52, -0.15]} s={[0.28, 0.08, 0.28]} mat={FLAG_WHITE_MAT} />
            {/* Contact shadow under bed */}
            <mesh geometry={UNIT_PLANE} material={getContactShadowMat()} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]} scale={[1.5, 0.85, 1]} />
          </group>

          {/* Footlocker trunk beside bed */}
          <group position={[0.88, 0, 7.15]}>
            <OutlinedBox p={[0, 0.16, 0]} s={[0.34, 0.30, 0.52]} mat={BARRACKS_TRIM_MAT} />
            <mesh geometry={UNIT_BOX} material={BRASS_SHINE_MAT} position={[-0.17, 0.18, 0]} scale={[0.02, 0.06, 0.06]} />
            <mesh geometry={UNIT_PLANE} material={getContactShadowMat()} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]} scale={[0.5, 0.65, 1]} />
          </group>
        </group>
      )`;

if (bedOld.test(code)) {
  code = code.replace(bedOld, bedNew);
  console.log('Replaced bed alignment');
} else {
  console.error('Could not find bedOld pattern!');
}

fs.writeFileSync(filePath, code, 'utf8');
console.log('Applied fix_outlines_and_bed.mjs successfully!');
