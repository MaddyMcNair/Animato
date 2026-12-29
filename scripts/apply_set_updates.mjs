import fs from 'fs';
import path from 'path';

const filePath = path.resolve('.agents/skills/animated-shorts-kit/code/src/videos/07_bobross/set.tsx');
let code = fs.readFileSync(filePath, 'utf8');

// 1. Add CONTACT_SHADOW_MAT definition if missing
if (!code.includes('const CONTACT_SHADOW_MAT =')) {
  code = code.replace(
    "const INK_MAT = new THREE.MeshBasicMaterial({color: INK});",
    `const INK_MAT = new THREE.MeshBasicMaterial({color: INK});\nconst CONTACT_SHADOW_MAT = new THREE.MeshBasicMaterial({color: '#000000', transparent: true, opacity: 0.28, depthWrite: false});`
  );
}

// 2. Replace DaytonaBeachSet with new DaytonaBeachSet and add OrlandoWoodshopSet
const daytonaOldPattern = /\/\/ =+[\r\n]+\/\/ COMPONENT 7: DAYTONA BEACH SET[\s\S]*?const DaytonaBeachSet: React\.FC<\{f: number\}> = \(\{f\}\) => \{[\s\S]*?\n\};\n/m;

const newDaytonaAndWoodshop = `// =====================================================================
// COMPONENT 7: DAYTONA BEACH BOARDWALK SET (Scene 6 Take A: f336 - f432)
// =====================================================================
const DaytonaBeachSet: React.FC<{f: number}> = ({f}) => {
  const waveZ = Math.sin(f * 0.08) * 0.08;
  return (
    <group>
      {/* Florida Sunny Morning Sky Backdrop */}
      <mesh geometry={UNIT_PLANE} material={SKY_FLORIDA_MAT} position={[0, 4.0, 4.2]} scale={[24, 10, 1]} />

      {/* Warm Golden Sun Disc with Light Glow */}
      <group position={[1.8, 3.8, 4.6]}>
        <mesh geometry={UNIT_SPHERE} material={SUN_GOLD_MAT} scale={[0.7, 0.7, 0.2]} />
        <mesh geometry={UNIT_PLANE} material={getLightPoolMat()} scale={[1.8, 1.8, 1]} layers={NOINK} />
      </group>

      {/* Drifting cartoon clouds */}
      <HappyCloud p={[-1.2 + (f - 336) * 0.005, 4.3, 5.0]} s={0.75} />
      <HappyCloud p={[0.9 + (f - 336) * 0.004, 4.6, 5.2]} s={0.60} />

      {/* Pushed-back Turquoise Ocean (Z = 0.1, Y = -0.45 -- 3.2 meters behind Bob!) */}
      <mesh geometry={UNIT_PLANE} material={OCEAN_TURQUOISE_MAT} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.45, 0.1]} scale={[32, 8.2, 1]} />
      {/* Dynamic white surf foam line along shore */}
      <mesh geometry={UNIT_PLANE} material={FOAM_WHITE_MAT} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.43, 4.15 + waveZ]} scale={[26, 0.25, 1]} />

      {/* Lower Golden Sand Beach Plane (Y = -0.35, Z = 5.4) */}
      <mesh geometry={UNIT_PLANE} material={SAND_BEACH_MAT} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.35, 5.4]} scale={[24, 2.5, 1]} />

      {/* Raised Wooden Boardwalk Deck where Bob walks at Z = 7.35, Y = 0.0 */}
      <mesh geometry={UNIT_PLANE} material={WOOD_OAK_MAT} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.0, 7.4]} scale={[22, 1.6, 1]} />
      {/* Boardwalk front edge fascia */}
      <OutlinedBox p={[0, -0.12, 6.6]} s={[22, 0.24, 0.08]} mat={WOOD_DARK_MAT} />

      {/* Boardwalk Guardrail along Z = 6.62 separating Bob from the beach below */}
      <group position={[0, 0, 6.62]}>
        {/* Top rail */}
        <OutlinedBox p={[0, 0.65, 0]} s={[22, 0.06, 0.08]} mat={WOOD_DARK_MAT} />
        {/* Mid rail */}
        <OutlinedBox p={[0, 0.32, 0]} s={[22, 0.04, 0.06]} mat={WOOD_DARK_MAT} />
        {/* Upright guardrail posts */}
        {[-2.4, -1.8, -1.2, -0.6, 0.0, 0.6, 1.2, 1.8, 2.4].map((px, i) => (
          <OutlinedBox key={i} p={[px, 0.32, 0]} s={[0.07, 0.68, 0.07]} mat={WOOD_DARK_MAT} />
        ))}
        {/* Vintage Daytona Beach 1942 Boardwalk Sign mounted to rail in view */}
        <group position={[0.0, 0.88, 0.02]}>
          <mesh geometry={UNIT_BOX} material={INK_MAT} scale={[1.44, 0.38, 0.04]} />
          <mesh geometry={UNIT_PLANE} material={getDaytonaSignMat()} position={[0, 0, 0.025]} scale={[1.40, 0.34, 1]} />
        </group>
      </group>

      {/* Tropical Palm Trees framed on boardwalk edges */}
      <mesh geometry={UNIT_PLANE} material={getPalmMat()} position={[-1.25, 1.2, 6.8]} scale={[1.3, 2.1, 1]} layers={NOINK} />
      <mesh geometry={UNIT_PLANE} material={getPalmMat()} position={[1.35, 1.25, 6.8]} scale={[-1.3, 2.1, 1]} layers={NOINK} />

      {/* Vintage Cast Iron Streetlamp on boardwalk at X = 0.95 */}
      <group position={[0.95, 0, 7.0]}>
        <OutlinedCyl p={[0, 0.04, 0]} s={[0.16, 0.08, 0.16]} mat={STUDIO_BLACK_MAT} />
        <OutlinedCyl p={[0, 0.95, 0]} s={[0.04, 1.8, 0.04]} mat={STUDIO_BLACK_MAT} />
        <OutlinedBox p={[0, 1.88, 0]} s={[0.22, 0.28, 0.22]} mat={STUDIO_BLACK_MAT} />
        <mesh geometry={UNIT_BOX} material={SUN_GOLD_MAT} position={[0, 1.88, 0]} scale={[0.18, 0.22, 0.18]} />
        {/* Warm light pool on boardwalk */}
        <mesh geometry={UNIT_PLANE} material={getLightPoolMat()} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]} scale={[0.8, 0.8, 1]} layers={NOINK} />
      </group>

      {/* Boardwalk Park Bench at X = -0.92 */}
      <group position={[-0.92, 0, 7.05]}>
        <OutlinedBox p={[0, 0.22, 0]} s={[0.65, 0.05, 0.28]} mat={WOOD_DARK_MAT} />
        <OutlinedBox p={[0, 0.45, -0.12]} s={[0.65, 0.35, 0.04]} mat={WOOD_DARK_MAT} />
        <OutlinedBox p={[-0.28, 0.11, 0]} s={[0.05, 0.22, 0.26]} mat={STUDIO_BLACK_MAT} />
        <OutlinedBox p={[0.28, 0.11, 0]} s={[0.05, 0.22, 0.26]} mat={STUDIO_BLACK_MAT} />
        <mesh geometry={UNIT_PLANE} material={getContactShadowMat()} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]} scale={[0.8, 0.5, 1]} />
      </group>
    </group>
  );
};

// =====================================================================
// COMPONENT 7B: ORLANDO CARPENTER WOODSHOP SET (Scene 6 Take B: f433 - f486)
// =====================================================================
const OrlandoWoodshopSet: React.FC<{f: number}> = ({f}) => {
  return (
    <group>
      {/* Polished Pine Workshop Floor */}
      <mesh geometry={UNIT_PLANE} material={WOOD_FLOOR_MAT} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 7.5]} scale={[16, 16, 1]} />

      {/* Sawdust and Wood Shaving Patches on Floor */}
      <mesh geometry={UNIT_PLANE} material={SAWDUST_MAT} rotation={[-Math.PI / 2, 0, 0.2]} position={[-0.25, 0.005, 7.35]} scale={[1.8, 1.2, 1]} />
      <mesh geometry={UNIT_PLANE} material={SAWDUST_MAT} rotation={[-Math.PI / 2, 0, -0.3]} position={[0.35, 0.005, 7.4]} scale={[1.4, 0.9, 1]} />

      {/* Woodshop Back Wall at Z = 5.05 */}
      <mesh geometry={UNIT_PLANE} material={TIMBER_WALL_MAT} position={[0, 2.5, 5.0]} scale={[16, 5.0, 1]} />

      {/* Sunlit Workshop Window with Garden Palm Silhouettes at X = -1.0, Z = 5.05 */}
      <group position={[-1.0, 1.55, 5.05]}>
        <mesh geometry={UNIT_BOX} material={INK_MAT} scale={[1.24, 1.24, 0.04]} />
        <mesh geometry={UNIT_PLANE} material={getWorkshopWindowMat()} position={[0, 0, 0.025]} scale={[1.20, 1.20, 1]} />
        {/* Warm Sunlight Streaming across room */}
        <mesh geometry={UNIT_PLANE} material={getLightPoolMat()} rotation={[-Math.PI / 2.3, 0, 0.35]} position={[0.5, -0.6, 1.2]} scale={[1.6, 2.6, 1]} layers={NOINK} />
      </group>

      {/* Detailed Tool Pegboard Wall at X = 0.10, Z = 5.05 */}
      <group position={[0.10, 1.55, 5.05]}>
        <mesh geometry={UNIT_BOX} material={INK_MAT} scale={[1.84, 1.24, 0.04]} />
        <mesh geometry={UNIT_PLANE} material={getWoodshopPegboardMat()} position={[0, 0, 0.025]} scale={[1.80, 1.20, 1]} />
      </group>

      {/* Lumber Storage Rack on Right Wall at X = 1.25, Z = 5.8 */}
      <group position={[1.25, 0.9, 5.8]} rotation={[0, -0.35, 0]}>
        <OutlinedBox p={[-0.25, 0, 0]} s={[0.06, 1.8, 0.06]} mat={METAL_GREY_MAT} />
        <OutlinedBox p={[0.25, 0, 0]} s={[0.06, 1.8, 0.06]} mat={METAL_GREY_MAT} />
        {/* Horizontal wood boards stacked on rack */}
        <OutlinedBox p={[0, -0.4, 0.1]} s={[1.2, 0.12, 0.35]} mat={WOOD_OAK_MAT} />
        <OutlinedBox p={[0.05, -0.1, 0.1]} s={[1.3, 0.14, 0.32]} mat={WOOD_DARK_MAT} />
        <OutlinedBox p={[-0.05, 0.2, 0.1]} s={[1.1, 0.10, 0.30]} mat={WOOD_OAK_MAT} />
        <OutlinedBox p={[0, 0.5, 0.1]} s={[1.0, 0.08, 0.25]} mat={WOOD_DARK_MAT} />
      </group>

      {/* Heavy Carpenter's Workbench placed at Z = 6.95 (in front of Young Bob at X=-0.36 and Father at X=+0.36) */}
      <group position={[0.05, 0, 6.95]}>
        {/* Thick solid maple benchtop */}
        <OutlinedBox p={[0, 0.52, 0]} s={[1.35, 0.10, 0.52]} mat={WORKBENCH_MAT} />
        {/* 4 Heavy timber workbench legs */}
        {[[-0.56, -0.20], [0.56, -0.20], [-0.56, 0.20], [0.56, 0.20]].map(([lx, lz], idx) => (
          <OutlinedBox key={idx} p={[lx, 0.23, lz]} s={[0.09, 0.46, 0.09]} mat={WOOD_DARK_MAT} />
        ))}
        {/* Lower tool shelf */}
        <OutlinedBox p={[0, 0.12, 0]} s={[1.1, 0.04, 0.42]} mat={WOOD_DARK_MAT} />

        {/* Cast Iron Carpenter Vise mounted to left end */}
        <OutlinedBox p={[-0.62, 0.53, 0.12]} s={[0.14, 0.16, 0.18]} mat={METAL_GREY_MAT} />
        <OutlinedCyl p={[-0.72, 0.53, 0.12]} s={[0.02, 0.22, 0.02]} r={[0, 0, Math.PI / 2]} mat={BRASS_SHINE_MAT} />

        {/* Wooden Hand Plane on Bench with curly wood shavings */}
        <OutlinedBox p={[-0.10, 0.61, 0.02]} s={[0.26, 0.08, 0.10]} mat={WOOD_DARK_MAT} />
        <OutlinedCyl p={[-0.02, 0.67, 0.02]} s={[0.03, 0.07, 0.03]} mat={WOOD_DARK_MAT} />
        <OutlinedBox p={[0.26, 0.58, 0.05]} s={[0.34, 0.02, 0.06]} mat={METAL_CHROME_MAT} />

        {/* Feathered contact shadow under workbench */}
        <mesh geometry={UNIT_PLANE} material={getContactShadowMat()} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]} scale={[1.6, 0.8, 1]} />
      </group>
    </group>
  );
};
`;

if (daytonaOldPattern.test(code)) {
  code = code.replace(daytonaOldPattern, newDaytonaAndWoodshop + '\n');
  console.log('Replaced DaytonaBeachSet and added OrlandoWoodshopSet');
} else {
  console.error('Could not find DaytonaBeachSet pattern!');
}

// 3. Update Scene 1 (The Question) in SetBefore
const scene1OldPattern = /\{\/\* -+ \*\/\}\s*\{\/\* SCENE 1: THE QUESTION[\s\S]*?\{f < S\.twenty_years && \([\s\S]*?\)\s*\}\s*(?=\{\/\* -+ \*\/\}\s*\{\/\* SCENE 2-4)/m;

const scene1New = `{/* ------------------------------------------------------------- */}
      {/* SCENE 1: THE QUESTION (0..38) - Theatrical Spotlight on Empty Chair */}
      {/* ------------------------------------------------------------- */}
      {f < S.twenty_years && (
        <group>
          {/* Deep Charcoal / Velvet Acoustic Drapery Backdrop at Z=4.8 */}
          <mesh geometry={UNIT_PLANE} material={getAcousticDrapeMat()} position={[0, 3.8, 4.8]} scale={[20, 10, 1]} />

          {/* Polished Mahogany Hardwood Stage Floor */}
          <mesh geometry={UNIT_PLANE} material={getMahoganyFloorMat()} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 7.5]} scale={[16, 16, 1]} />

          {/* Overhead Theatrical Spotlight Fixture */}
          <group position={[0, 4.2, 6.2]}>
            <OutlinedCyl p={[0, 0, 0]} s={[0.35, 0.45, 0.35]} r={[Math.PI / 2, 0, 0]} mat={STUDIO_BLACK_MAT} />
            <mesh geometry={UNIT_PLANE} material={getLightPoolMat()} position={[0, -0.22, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[0.35, 0.35, 1]} layers={NOINK} />
          </group>

          {/* Soft Golden Spotlight Beam Cone radiating down to floor */}
          <mesh geometry={UNIT_CONE} material={getLightPoolMat()} position={[0, 2.3, 7.3]} rotation={[0, 0, 0]} scale={[2.6, 4.4, 2.6]} layers={NOINK} />

          {/* Bright Feathered Circular Spotlight Pool on Floor */}
          <mesh geometry={UNIT_PLANE} material={getLightPoolMat()} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 7.3]} scale={[2.2, 2.2, 1]} layers={NOINK} />

          {/* Vintage Carved Wooden Artist Armchair under Spotlight */}
          <group position={[0.0, 0, 7.3]}>
            {[[-0.22, -0.18], [0.22, -0.18], [-0.22, 0.18], [0.22, 0.18]].map(([x, z], idx) => (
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
            <OutlinedBox p={[0, 0.74, -0.20]} s={[0.46, 0.05, 0.03]} mat={WOOD_CHAIR_MAT} />
            <mesh geometry={UNIT_PLANE} material={getContactShadowMat()} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]} scale={[0.9, 0.9, 1]} />
          </group>

          {/* Mystery Artist Side Table flanking the chair */}
          <group position={[0.46, 0, 7.3]}>
            <OutlinedCyl p={[0, 0.02, 0]} s={[0.28, 0.04, 0.28]} mat={WOOD_DARK_MAT} />
            <OutlinedCyl p={[0, 0.22, 0]} s={[0.04, 0.44, 0.04]} mat={WOOD_DARK_MAT} />
            <OutlinedCyl p={[0, 0.44, 0]} s={[0.34, 0.03, 0.34]} mat={WOOD_OAK_MAT} />

            {/* Wooden painter palette with colorful oil paint dabs */}
            <group position={[0.02, 0.46, 0]} rotation={[0, 0.25, 0]}>
              <OutlinedBox p={[0, 0, 0]} s={[0.22, 0.015, 0.16]} mat={WOOD_OAK_MAT} />
              <mesh geometry={UNIT_SPHERE} material={RED_BEACON_MAT} position={[-0.06, 0.012, -0.04]} scale={[0.025, 0.01, 0.025]} />
              <mesh geometry={UNIT_SPHERE} material={ICE_STREAM_MAT} position={[-0.02, 0.012, -0.05]} scale={[0.025, 0.01, 0.025]} />
              <mesh geometry={UNIT_SPHERE} material={SUN_GOLD_MAT} position={[0.03, 0.012, -0.04]} scale={[0.025, 0.01, 0.025]} />
              <mesh geometry={UNIT_SPHERE} material={FLAG_WHITE_MAT} position={[0.07, 0.012, -0.02]} scale={[0.025, 0.01, 0.025]} />
            </group>

            {/* Paintbrush jar with brushes */}
            <group position={[-0.06, 0.46, 0.05]}>
              <OutlinedCyl p={[0, 0.07, 0]} s={[0.08, 0.14, 0.08]} mat={METAL_GREY_MAT} />
              <mesh geometry={UNIT_CYL} material={WOOD_CHAIR_MAT} position={[-0.01, 0.18, 0]} rotation={[0, 0, 0.15]} scale={[0.012, 0.24, 0.012]} />
              <mesh geometry={UNIT_CYL} material={WOOD_CHAIR_MAT} position={[0.01, 0.18, 0]} rotation={[0, 0, -0.18]} scale={[0.012, 0.24, 0.012]} />
            </group>

            <mesh geometry={UNIT_PLANE} material={getContactShadowMat()} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]} scale={[0.45, 0.45, 1]} />
          </group>
        </group>
      )}
      
      `;

if (scene1OldPattern.test(code)) {
  code = code.replace(scene1OldPattern, scene1New);
  console.log('Replaced Scene 1');
} else {
  console.error('Could not find Scene 1 pattern!');
}

// 4. Update Scene 2-4 (Barracks Drill Ground) in SetBefore
const scene2OldPattern = /\{\/\* -+ \*\/\}\s*\{\/\* SCENE 2-4: MILITARY DRILL GROUND[\s\S]*?\{f >= S\.twenty_years && f < S\.hated_it && \([\s\S]*?\)\s*\}\s*(?=\{\/\* -+ \*\/\}\s*\{\/\* SCENE 5)/m;

const scene2New = `{/* ------------------------------------------------------------- */}
      {/* SCENE 2-4: MILITARY DRILL GROUND & BARRACKS (38..270) */}
      {/* ------------------------------------------------------------- */}
      {f >= S.twenty_years && f < S.hated_it && (
        <group>
          {/* Waxed Pine Barracks Floor with Yellow Formation Line */}
          <mesh geometry={UNIT_PLANE} material={getBarracksFloorMat()} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 7.5]} scale={[18, 18, 1]} />
          <mesh geometry={UNIT_PLANE} material={RUNWAY_LINE_MAT} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, 7.2]} scale={[12.0, 0.12, 1]} />

          {/* Authentic Barracks Wall lowered to Y=1.8 at Z=5.0 so windows are visible in 9:16 */}
          <mesh geometry={UNIT_PLANE} material={getBarracksWallMat()} position={[0, 1.8, 5.0]} scale={[6.4, 3.6, 1]} />

          {/* Heavy Timber Rafters along ceiling */}
          <OutlinedBox p={[0, 3.2, 5.5]} s={[8.0, 0.25, 0.3]} mat={TIMBER_WALL_MAT} />

          {/* Industrial Green Enamel Pendant Lamps hanging from rafters */}
          {[-0.8, 0.8].map((lx, i) => (
            <group key={i} position={[lx, 2.6, 5.8]}>
              <OutlinedCyl p={[0, 0.3, 0]} s={[0.015, 0.6, 0.015]} mat={STUDIO_BLACK_MAT} />
              <mesh geometry={UNIT_CONE} material={BARRACKS_WALL_MAT} scale={[0.38, 0.18, 0.38]} />
              <mesh geometry={UNIT_SPHERE} material={SUN_GOLD_MAT} position={[0, -0.05, 0]} scale={[0.10, 0.10, 0.10]} />
            </group>
          ))}

          {/* Military Double Bunk Bed along left wall */}
          <group position={[-1.25, 0, 6.8]}>
            {[[-0.28, -0.65], [0.28, -0.65], [-0.28, 0.65], [0.28, 0.65]].map(([bx, bz], bi) => (
              <OutlinedCyl key={bi} p={[bx, 1.0, bz]} s={[0.038, 2.0, 0.038]} mat={METAL_GREY_MAT} />
            ))}
            <OutlinedBox p={[0, 0.42, 0]} s={[0.58, 0.10, 1.32]} mat={BARRACKS_WALL_MAT} />
            <OutlinedBox p={[0, 0.49, 0.45]} s={[0.46, 0.08, 0.28]} mat={FLAG_WHITE_MAT} />
            <OutlinedBox p={[0, 1.45, 0]} s={[0.58, 0.10, 1.32]} mat={BARRACKS_WALL_MAT} />
            <OutlinedBox p={[0, 1.52, 0.45]} s={[0.46, 0.08, 0.28]} mat={FLAG_WHITE_MAT} />
            <OutlinedBox p={[0, 0.16, 0.85]} s={[0.52, 0.30, 0.35]} mat={BARRACKS_TRIM_MAT} />
            <mesh geometry={UNIT_PLANE} material={getContactShadowMat()} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]} scale={[0.8, 1.6, 1]} />
          </group>

          {/* Duty Roster Board on wall */}
          <group position={[-0.85, 1.85, 5.05]}>
            <OutlinedBox p={[0, 0, 0]} s={[0.9, 0.65, 0.04]} mat={BARRACKS_TRIM_MAT} />
            <mesh geometry={UNIT_BOX} material={WALL_CREAM_MAT} position={[-0.2, 0.05, 0.025]} scale={[0.35, 0.45, 0.01]} />
            <mesh geometry={UNIT_BOX} material={WALL_CREAM_MAT} position={[0.2, 0.05, 0.025]} scale={[0.35, 0.45, 0.01]} />
          </group>

          {/* Alarm beacon on wall */}
          {f >= S.went_wrong && (
            <group position={[0.95, 2.2, 5.05]}>
              <OutlinedCyl p={[0, 0, 0]} s={[0.10, 0.14, 0.10]} mat={METAL_GREY_MAT} />
              <mesh geometry={UNIT_SPHERE} material={RED_BEACON_MAT} position={[0, 0.11, 0]} scale={[0.09, 0.11, 0.09]} />
            </group>
          )}

          {/* US Flag on stanchion */}
          <group position={[1.35, 0, 6.4]}>
            <OutlinedCyl p={[0, 2.4, 0]} s={[0.04, 4.8, 0.04]} mat={BRASS_SHINE_MAT} />
            <mesh geometry={UNIT_SPHERE} material={FRAME_GOLD_MAT} position={[0, 4.82, 0]} scale={[0.08, 0.08, 0.08]} />
            <mesh geometry={UNIT_BOX} material={FLAG_RED_MAT} position={[-0.42, 4.2, 0]} scale={[0.80, 0.50, 0.02]} />
            <mesh geometry={UNIT_BOX} material={FLAG_BLUE_MAT} position={[-0.58, 4.32, 0.015]} scale={[0.40, 0.26, 0.02]} />
            <mesh geometry={UNIT_PLANE} material={getContactShadowMat()} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]} scale={[0.4, 0.4, 1]} />
          </group>
        </group>
      )}
      
      `;

if (scene2OldPattern.test(code)) {
  code = code.replace(scene2OldPattern, scene2New);
  console.log('Replaced Scene 2-4');
} else {
  console.error('Could not find Scene 2-4 pattern!');
}

// 5. Update Scene 5 (Hated It) in SetBefore
const scene5OldPattern = /\{\/\* -+ \*\/\}\s*\{\/\* SCENE 5: HATED IT[\s\S]*?\{f >= S\.hated_it && f < S\.born_florida && \([\s\S]*?\)\s*\}\s*(?=\{\/\* -+ \*\/\}\s*\{\/\* SCENE 6)/m;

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

          {/* Horizontal Bunk Bed oriented across room at Z = 7.18 (Bob sits at [0.05, 0.0, 7.38]) */}
          <group position={[0.10, 0, 7.18]}>
            {/* 4 Corner Posts */}
            {[[-0.62, -0.30], [0.62, -0.30], [-0.62, 0.30], [0.62, 0.30]].map(([bx, bz], bi) => (
              <OutlinedCyl key={bi} p={[bx, 0.45, bz]} s={[0.038, 0.90, 0.038]} mat={METAL_GREY_MAT} />
            ))}
            {/* Mattress Frame */}
            <OutlinedBox p={[0, 0.38, 0]} s={[1.25, 0.08, 0.62]} mat={BARRACKS_TRIM_MAT} />
            {/* Olive Green Military Blanket Mattress Top at Y = 0.48 */}
            <OutlinedBox p={[-0.04, 0.46, 0]} s={[1.18, 0.10, 0.58]} mat={BARRACKS_WALL_MAT} />
            {/* White Pillow on left side */}
            <OutlinedBox p={[-0.44, 0.53, 0]} s={[0.28, 0.06, 0.46]} mat={FLAG_WHITE_MAT} />
            {/* Contact shadow under bed */}
            <mesh geometry={UNIT_PLANE} material={getContactShadowMat()} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]} scale={[1.5, 0.85, 1]} />
          </group>

          {/* Footlocker trunk beside bed */}
          <group position={[0.88, 0, 7.25]}>
            <OutlinedBox p={[0, 0.16, 0]} s={[0.34, 0.30, 0.52]} mat={BARRACKS_TRIM_MAT} />
            <mesh geometry={UNIT_BOX} material={BRASS_SHINE_MAT} position={[-0.17, 0.18, 0]} scale={[0.02, 0.06, 0.06]} />
            <mesh geometry={UNIT_PLANE} material={getContactShadowMat()} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]} scale={[0.5, 0.65, 1]} />
          </group>
        </group>
      )}
      
      `;

if (scene5OldPattern.test(code)) {
  code = code.replace(scene5OldPattern, scene5New);
  console.log('Replaced Scene 5');
} else {
  console.error('Could not find Scene 5 pattern!');
}

// 6. Update Scene 6 (Born in Florida) in SetBefore
const scene6OldPattern = /\{\/\* -+ \*\/\}\s*\{\/\* SCENE 6: BORN IN FLORIDA[\s\S]*?\{f >= S\.born_florida && f < S\.enlisted_airforce && \([\s\S]*?\)\s*\}\s*(?=\{\/\* -+ \*\/\}\s*\{\/\* SCENE 7)/m;

const scene6New = `{/* ------------------------------------------------------------- */}
      {/* SCENE 6: BORN IN FLORIDA / DAYTONA BEACH & CARPENTER (336..486) */}
      {/* ------------------------------------------------------------- */}
      {f >= S.born_florida && f < S.enlisted_airforce && (
        <>
          {f < 433 ? (
            <DaytonaBeachSet f={f} />
          ) : (
            <OrlandoWoodshopSet f={f} />
          )}
        </>
      )}
      
      `;

if (scene6OldPattern.test(code)) {
  code = code.replace(scene6OldPattern, scene6New);
  console.log('Replaced Scene 6');
} else {
  console.error('Could not find Scene 6 pattern!');
}

fs.writeFileSync(filePath, code, 'utf8');
console.log('Successfully updated set.tsx!');
