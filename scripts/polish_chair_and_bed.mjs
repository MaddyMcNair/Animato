import fs from 'fs';
import path from 'path';

const filePath = path.resolve('.agents/skills/animated-shorts-kit/code/src/videos/07_bobross/set.tsx');
let code = fs.readFileSync(filePath, 'utf8');

// 1. Polish Scene 1 chair geometry
const chairOld = `            {[[-0.22, -0.18], [0.22, -0.18], [-0.22, 0.18], [0.22, 0.18]].map(([x, z], idx) => (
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

const chairNew = `            {[[-0.22, -0.18], [0.22, -0.18], [-0.22, 0.18], [0.22, 0.18]].map(([x, z], idx) => (
              <group key={idx} position={[x, 0.22, z]}>
                <OutlinedCyl s={[0.045, 0.44, 0.045]} mat={WOOD_OAK_MAT} />
                <mesh geometry={UNIT_CYL} material={BRASS_SHINE_MAT} position={[0, -0.20, 0]} scale={[0.048, 0.04, 0.048]} />
              </group>
            ))}
            {/* Chair Seat with Crimson Velvet Cushion */}
            <OutlinedBox p={[0, 0.44, 0]} s={[0.56, 0.08, 0.48]} mat={WOOD_OAK_MAT} />
            <OutlinedBox p={[0, 0.485, 0]} s={[0.50, 0.04, 0.42]} mat={SOFA_CRIMSON_MAT} />

            {/* Armrests & Front Support Posts */}
            <OutlinedBox p={[-0.26, 0.64, 0]} s={[0.06, 0.04, 0.44]} mat={WOOD_OAK_MAT} />
            <OutlinedBox p={[0.26, 0.64, 0]} s={[0.06, 0.04, 0.44]} mat={WOOD_OAK_MAT} />
            <OutlinedCyl p={[-0.26, 0.55, 0.18]} s={[0.035, 0.16, 0.035]} mat={WOOD_OAK_MAT} />
            <OutlinedCyl p={[0.26, 0.55, 0.18]} s={[0.035, 0.16, 0.035]} mat={WOOD_OAK_MAT} />

            {/* Continuous Back Posts firmly rooted to the seat */}
            <OutlinedCyl p={[-0.24, 0.80, -0.20]} s={[0.04, 0.65, 0.04]} mat={WOOD_OAK_MAT} />
            <OutlinedCyl p={[0.24, 0.80, -0.20]} s={[0.04, 0.65, 0.04]} mat={WOOD_OAK_MAT} />
            <OutlinedCyl p={[0, 0.80, -0.20]} s={[0.028, 0.48, 0.028]} mat={WOOD_OAK_MAT} />
            <OutlinedCyl p={[-0.12, 0.80, -0.20]} s={[0.024, 0.48, 0.024]} mat={WOOD_OAK_MAT} />
            <OutlinedCyl p={[0.12, 0.80, -0.20]} s={[0.024, 0.48, 0.024]} mat={WOOD_OAK_MAT} />

            {/* Crest Rail and Back Slats */}
            <OutlinedBox p={[0, 1.12, -0.20]} s={[0.56, 0.10, 0.04]} mat={WOOD_OAK_MAT} />
            <OutlinedBox p={[0, 0.94, -0.20]} s={[0.48, 0.04, 0.03]} mat={WOOD_OAK_MAT} />
            <OutlinedBox p={[0, 0.68, -0.20]} s={[0.48, 0.04, 0.03]} mat={WOOD_OAK_MAT} />`;

if (code.includes(chairOld)) {
  code = code.replace(chairOld, chairNew);
  console.log('Polished Scene 1 chair geometry');
} else {
  console.error('Could not find chairOld');
}

// 2. Polish Scene 5 bed posts and shadow
const bedPostsOld = `          <group position={[0.05, 0, 7.08]}>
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
          </group>`;

const bedPostsNew = `          <group position={[0.05, 0, 7.08]}>
            {/* 4 Sturdy Dark Iron Corner Posts */}
            {[[-0.62, -0.30], [0.62, -0.30], [-0.62, 0.30], [0.62, 0.30]].map(([bx, bz], bi) => (
              <OutlinedCyl key={bi} p={[bx, 0.45, bz]} s={[0.045, 0.90, 0.045]} mat={STUDIO_BLACK_MAT} />
            ))}
            {/* Mattress Frame */}
            <OutlinedBox p={[0, 0.38, 0]} s={[1.25, 0.08, 0.60]} mat={BARRACKS_TRIM_MAT} />
            {/* Olive Green Military Blanket Mattress Top at Y = 0.48 */}
            <OutlinedBox p={[-0.04, 0.44, 0]} s={[1.18, 0.08, 0.56]} mat={BARRACKS_WALL_MAT} />
            {/* White Pillow at back head of bed */}
            <OutlinedBox p={[-0.44, 0.52, -0.15]} s={[0.28, 0.08, 0.28]} mat={FLAG_WHITE_MAT} />
            {/* Contact shadow under bed */}
            <mesh geometry={UNIT_PLANE} material={getContactShadowMat()} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0.15]} scale={[1.8, 1.2, 1]} />
          </group>`;

if (code.includes(bedPostsOld)) {
  code = code.replace(bedPostsOld, bedPostsNew);
  console.log('Polished Scene 5 bed posts');
} else {
  console.error('Could not find bedPostsOld');
}

fs.writeFileSync(filePath, code, 'utf8');
console.log('Done polish!');
