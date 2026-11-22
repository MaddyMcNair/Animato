// Cast staging and actor rigging for Video 1:
// "The Only Surgery in History with a 300% Mortality Rate 💀"
// Billboards on NOINK layer, Canvas2D drawing pool, dynamic bold expressions,
// amphitheater crowd, and custom visual foley cards.

import * as THREE from "three";
import {
  Pen,
  bodyFront,
  bodySide,
  DR_LISTON,
  SURGERY_ASSISTANT,
  ELDERLY_DOCTOR,
  SPECTATOR_GENT,
  SPECTATOR_LADY,
  fxPocketWatchCard,
  fxBladeBlurCard,
  fxSeveredFingersCard,
  fxSlashedCoattailsCard,
  fxDoctorCollapseCard,
  fxThreeDeathsTallyCard,
  fxPatientOnTable,
  fxTimeMeBannerCard,
  fxContact,
  Outfit,
  FrontOpts,
  SideOpts,
} from "./toon";
import { NOINK } from "./ink";
import { cardShade, blobMaterial, CARD_K } from "./cardshade";

// ---------------- Canvas Pool ----------------
type Entry = {
  cv: HTMLCanvasElement;
  tex: THREE.CanvasTexture;
  w: number;
  h: number;
};
export type Req = {
  key: string;
  w: number;
  h: number;
  k: number;
  draw: (p: Pen) => void;
  tex?: THREE.CanvasTexture;
};

const makeEntry = (w: number, h: number): Entry => {
  const cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return { cv, tex, w, h };
};

export class Pool {
  private live = new Map<string, Entry>();
  private free: Entry[] = [];
  private reqs: Req[] = [];

  req(key: string, w: number, h: number, k: number, draw: (p: Pen) => void) {
    const r: Req = { key: `${w}x${h}|${key}`, w, h, k, draw };
    this.reqs.push(r);
    return r;
  }

  flush() {
    const want = new Map<string, Req[]>();
    for (const r of this.reqs) {
      const l = want.get(r.key);
      if (l) l.push(r);
      else want.set(r.key, [r]);
    }
    for (const [key, e] of this.live) {
      if (!want.has(key)) {
        this.live.delete(key);
        this.free.push(e);
      }
    }
    for (const [key, rs] of want) {
      let e = this.live.get(key);
      if (!e) {
        const r = rs[0],
          i = this.free.findIndex((x) => x.w === r.w && x.h === r.h);
        e = i >= 0 ? this.free.splice(i, 1)[0] : makeEntry(r.w, r.h);
        const g = e.cv.getContext("2d")!;
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.clearRect(0, 0, e.w, e.h);
        g.setTransform(r.k, 0, 0, r.k, 0, 0);
        r.draw(new Pen(g));
        e.tex.needsUpdate = true;
        this.live.set(key, e);
      }
      for (const r of rs) r.tex = e.tex;
    }
    this.reqs = [];
  }
}

// ---------------- Sprite Meshes ----------------
const blank = (() => {
  const c = document.createElement("canvas");
  c.width = c.height = 2;
  return new THREE.CanvasTexture(c);
})();

export const SU = 0.00216; // 1000 units = 2.16 m
const BODY = (() => {
  const g = new THREE.PlaneGeometry(600 * SU, 1000 * SU);
  g.translate(0, (975 - 500) * SU, 0);
  return g;
})();
const CARD = new THREE.PlaneGeometry(1, 1);
const ROOTS = new Set<THREE.Object3D>();

export class Actor {
  mesh: THREE.Mesh;
  mat: THREE.MeshLambertMaterial;
  dmat: THREE.MeshDepthMaterial;
  r: Req | null = null;
  constructor(parent: THREE.Object3D, geo: THREE.BufferGeometry = BODY) {
    this.mat = cardShade(
      new THREE.MeshLambertMaterial({
        map: blank,
        alphaTest: 0.5,
        side: THREE.DoubleSide,
      })
    );
    this.mat.alphaToCoverage = false;
    this.dmat = new THREE.MeshDepthMaterial({
      depthPacking: THREE.RGBADepthPacking,
      map: blank,
      alphaTest: 0.5,
      side: THREE.DoubleSide,
    });
    this.mesh = new THREE.Mesh(geo, this.mat);
    this.mesh.customDepthMaterial = this.dmat;
    this.mesh.onBeforeRender = (r) => {
      const rt = r.getRenderTarget();
      CARD_K.uPx.value = (rt ? rt.height : r.domElement.height) / 1920;
    };
    this.mesh.castShadow = false;
    this.mesh.receiveShadow = true;
    this.mesh.visible = false;
    this.mesh.rotation.order = "YXZ";
    this.mesh.layers.set(NOINK);
    parent.add(this.mesh);
    ROOTS.add(parent);
  }
  bind() {
    if (this.r?.tex) {
      this.mat.map = this.r.tex;
      this.dmat.map = this.r.tex;
      this.mat.needsUpdate = true;
    }
  }
}

export class Fx {
  mesh: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
  softMat: THREE.MeshBasicMaterial;
  r: Req | null = null;
  constructor(parent: THREE.Object3D) {
    this.mat = new THREE.MeshBasicMaterial({
      map: blank,
      transparent: true,
      alphaTest: 0.5,
      side: THREE.DoubleSide,
    });
    this.softMat = blobMaterial(blank);
    this.mesh = new THREE.Mesh(CARD, this.mat);
    this.mesh.visible = false;
    this.mesh.layers.set(NOINK);
    parent.add(this.mesh);
  }
  use(soft: boolean) {
    this.mesh.material = soft ? this.softMat : this.mat;
  }
  bind() {
    if (this.r?.tex) {
      (this.mesh.material as THREE.MeshBasicMaterial).map = this.r.tex;
      (this.mesh.material as THREE.MeshBasicMaterial).needsUpdate = true;
    }
  }
}

// ---------------- Rigging Helpers ----------------
export type Place = {
  key: string;
  x: number;
  y: number;
  z: number;
  draw: (p: Pen) => void;
  size?: [number, number, number];
  yaw?: number;
  roll?: number;
  mirror?: boolean;
  scale?: number;
};
export type FxPlace = {
  key: string;
  x: number;
  y: number;
  z: number;
  w: number;
  h: number;
  cw: number;
  ch: number;
  draw: (p: Pen) => void;
  soft?: boolean;
  flat?: boolean;
  rot?: number;
};
export type Stage = { places: Place[]; fx: FxPlace[] };
export type CamInfo = {
  pos: THREE.Vector3;
  right: THREE.Vector3;
  sun: THREE.Vector3;
};
type Who = { i: number; o: Outfit; okey: string };

const facingSide = (cam: CamInfo, x: number, z: number): -1 | 0 | 1 => {
  const to = new THREE.Vector3(cam.pos.x - x, 0, cam.pos.z - z).normalize();
  const d = cam.right.x * to.x + cam.right.z * to.z;
  return d > 0.2 ? 1 : d < -0.2 ? -1 : 0;
};

const sunLightAngle = (cam: CamInfo): number => {
  const dx = cam.sun.x,
    dz = cam.sun.z;
  const cx = cam.right.x,
    cz = cam.right.z;
  const dotR = dx * cx + dz * cz;
  return dotR >= 0 ? 0 : Math.PI;
};

const person = (
  cam: CamInfo,
  who: Who,
  x: number,
  y: number,
  z: number,
  pose: { side: boolean; mirror: boolean },
  front: FrontOpts,
  side: SideOpts,
  scale = 1.0
): Place => {
  const f = facingSide(cam, x, z);
  const light = sunLightAngle(cam);
  const yaw = Math.atan2(cam.pos.x - x, cam.pos.z - z);
  return {
    key: `who_${who.okey}_${who.i}_${pose.side ? "s" : "f"}_${JSON.stringify({ ...front, ...side, f, light })}`,
    x,
    y,
    z,
    yaw,
    mirror: pose.mirror,
    scale,
    draw: (p: Pen) => {
      if (pose.side) bodySide(p, who.o, { light, ...side });
      else bodyFront(p, who.o, { light, facing: f, ...front });
    },
  };
};

const blob = (
  stageOut: Stage,
  x: number,
  y: number,
  z: number,
  rad = 0.9,
  col = "#2a1e16"
) => {
  stageOut.fx.push({
    key: `blob_${col}_${rad}`,
    cw: 128,
    ch: 128,
    w: rad,
    h: rad,
    x,
    y: y + 0.02,
    z,
    soft: true,
    flat: true,
    draw: (p: Pen) => fxContact(p, col),
  });
};

/** Staging for the 12 Shots of the Surgery Story */
export const stageSurgeryCrowd = (
  shotId: number,
  f: number,
  cam: CamInfo,
  stageOut: Stage
) => {
  const liston: Who = { i: 1, o: DR_LISTON, okey: "liston" };
  const assistant: Who = { i: 2, o: SURGERY_ASSISTANT, okey: "assistant" };
  const oldDoctor: Who = { i: 4, o: ELDERLY_DOCTOR, okey: "oldDoc" };

  // Helper for patient lying on the operating table
  const addPatientOnTable = (
    phase: "strapped" | "amputating" | "amputated" | "poisoned" = "strapped"
  ) => {
    stageOut.fx.push({
      key: `patient_table_${phase}`,
      cw: 800,
      ch: 400,
      w: 1.70,
      h: 0.85,
      x: 0.0,
      y: 1.02,
      z: 0.05,
      draw: (p) => fxPatientOnTable(p, phase),
    });
  };

  // Helper for tiered spectators in amphitheater
  const addSpectatorTier = () => {
    const spectatorSpecs = [
      { t: 0, a: 1.08, o: SPECTATOR_GENT, ok: "g1", ex: "neutral" as const },
      { t: 0, a: 1.25, o: SPECTATOR_LADY, ok: "l1", ex: "neutral" as const },
      { t: 0, a: 1.45, o: ELDERLY_DOCTOR, ok: "doc", ex: "neutral" as const },
      { t: 0, a: 1.75, o: SPECTATOR_GENT, ok: "g2", ex: "grin" as const },
      { t: 0, a: 1.95, o: SPECTATOR_GENT, ok: "g3", ex: "neutral" as const },
      { t: 1, a: 1.15, o: SPECTATOR_GENT, ok: "g4", ex: "neutral" as const },
      { t: 1, a: 1.40, o: SPECTATOR_LADY, ok: "l2", ex: "grin" as const },
      { t: 1, a: 1.70, o: SPECTATOR_GENT, ok: "g5", ex: "neutral" as const },
      { t: 2, a: 1.20, o: SPECTATOR_GENT, ok: "g6", ex: "neutral" as const },
      { t: 2, a: 1.50, o: SPECTATOR_GENT, ok: "g7", ex: "neutral" as const },
      { t: 2, a: 1.80, o: SPECTATOR_LADY, ok: "l3", ex: "neutral" as const },
    ];

    for (const spec of spectatorSpecs) {
      const r = 3.8 + spec.t * 1.35;
      const y = 0.5 + spec.t * 0.55;
      const angle = spec.a * Math.PI;
      const x = Math.cos(angle) * r;
      const z = Math.sin(angle) * r * 0.9 - 1.0;
      const who: Who = { i: 10 + spec.t, o: spec.o, okey: spec.ok };
      stageOut.places.push(
        person(
          cam,
          who,
          x,
          y,
          z,
          { side: false, mirror: false },
          { expr: spec.ex },
          {},
          0.92
        )
      );
      blob(stageOut, x, y, z, 0.75);
    }
  };

  switch (shotId) {
    case 1: {
      // Shot 1: Wide amphitheater establishment
      // Liston standing beside table with cocky grin & bone saw raised
      stageOut.places.push(
        person(
          cam,
          liston,
          -0.40,
          0.0,
          -0.25,
          { side: false, mirror: false },
          { expr: "cocky_grin", prop: "saw" },
          {},
          1.0
        )
      );
      blob(stageOut, -0.40, 0.0, -0.25);

      // Assistant at head of table
      stageOut.places.push(
        person(
          cam,
          assistant,
          0.50,
          0.0,
          -0.25,
          { side: false, mirror: true },
          { expr: "nervous" },
          {},
          1.0
        )
      );
      blob(stageOut, 0.50, 0.0, -0.25);

      // Patient strapped on operating table
      addPatientOnTable("strapped");

      // Spectators in balconies
      addSpectatorTier();
      break;
    }

    case 2: {
      // Shot 2: Push in toward table & restraints
      stageOut.places.push(
        person(
          cam,
          liston,
          -0.35,
          0.0,
          -0.25,
          { side: false, mirror: false },
          { expr: "cocky_grin", prop: "scalpel" },
          {},
          1.0
        )
      );
      blob(stageOut, -0.35, 0.0, -0.25);

      stageOut.places.push(
        person(
          cam,
          assistant,
          0.45,
          0.0,
          -0.25,
          { side: false, mirror: true },
          { expr: "nervous" },
          {},
          1.0
        )
      );
      blob(stageOut, 0.45, 0.0, -0.25);

      // Patient strapped on table
      addPatientOnTable("strapped");
      break;
    }

    case 3: {
      // Shot 3: Grandfather clock ticking deadline
      // Pocket watch countdown card positioned beside clock
      const secVal = 28 - Math.floor(((f - 370) / 140) * 10);
      stageOut.fx.push({
        key: `pocket_watch_${secVal}`,
        cw: 500,
        ch: 500,
        w: 0.62,
        h: 0.62,
        x: -1.75,
        y: 2.1,
        z: -3.8,
        draw: (p) => fxPocketWatchCard(p, secVal),
      });

      // Liston watching clock with cocky grin
      stageOut.places.push(
        person(
          cam,
          liston,
          -0.9,
          0.0,
          -2.4,
          { side: false, mirror: false },
          { expr: "cocky_grin", prop: "saw" },
          {},
          1.0
        )
      );
      blob(stageOut, -0.9, 0.0, -2.4);
      break;
    }

    case 4: {
      // Shot 4: Dr. Robert Liston Hero introduction - cocky grin & bone saw raised
      stageOut.places.push(
        person(
          cam,
          liston,
          -0.10,
          0.0,
          -0.25,
          { side: false, mirror: false },
          { expr: "cocky_grin", prop: "saw" },
          {},
          1.05
        )
      );
      blob(stageOut, -0.10, 0.0, -0.25);

      // Blade sparkle card in hero frame
      stageOut.fx.push({
        key: "blade_sparkle",
        cw: 600,
        ch: 400,
        w: 0.55,
        h: 0.38,
        x: 0.28,
        y: 1.65,
        z: 0.05,
        draw: (p) => fxBladeBlurCard(p),
      });

      // Patient on table behind him
      addPatientOnTable("strapped");

      addSpectatorTier();
      break;
    }

    case 5: {
      // Shot 5: Spectators checking pocket watches in balcony
      // Front row elderly doctor checking watch
      stageOut.places.push(
        person(
          cam,
          oldDoctor,
          2.6,
          1.05,
          -3.0,
          { side: false, mirror: false },
          { expr: "nervous" },
          {},
          1.05
        )
      );
      blob(stageOut, 2.6, 1.05, -3.0);

      // Pocket watch card held up
      stageOut.fx.push({
        key: "watch_inspect",
        cw: 500,
        ch: 500,
        w: 0.55,
        h: 0.55,
        x: 2.35,
        y: 1.55,
        z: -2.6,
        draw: (p) => fxPocketWatchCard(p, 28),
      });

      addSpectatorTier();
      break;
    }

    case 6: {
      // Shot 6: Liston shouting "Time me, gentlemen!" with arms raised
      stageOut.places.push(
        person(
          cam,
          liston,
          0.0,
          0.0,
          -0.25,
          { side: false, mirror: false },
          { expr: "boast_shout", prop: "time_me" },
          {},
          1.08
        )
      );
      blob(stageOut, 0.0, 0.0, -0.25);

      // Theatrical Banner overhead: "TIME ME, GENTLEMEN!"
      stageOut.fx.push({
        key: "time_me_banner",
        cw: 600,
        ch: 360,
        w: 0.65,
        h: 0.39,
        x: 0.0,
        y: 1.88,
        z: 0.0,
        draw: (p) => fxTimeMeBannerCard(p),
      });

      // Patient on table
      addPatientOnTable("strapped");

      addSpectatorTier();
      break;
    }

    case 7: {
      // Shot 7: Blade becomes a blur - supersonic speed
      stageOut.places.push(
        person(
          cam,
          liston,
          -0.22,
          0.0,
          -0.25,
          { side: false, mirror: false },
          { expr: "intense_blade", prop: "saw" },
          {},
          1.05
        )
      );
      blob(stageOut, -0.22, 0.0, -0.25);

      // Patient on table
      addPatientOnTable("strapped");

      // Motion blur blade card over patient's leg
      stageOut.fx.push({
        key: `blade_blur_${f % 4}`,
        cw: 600,
        ch: 400,
        w: 0.72,
        h: 0.46,
        x: 0.05,
        y: 1.25,
        z: 0.08,
        draw: (p) => fxBladeBlurCard(p),
      });
      break;
    }

    case 8: {
      // Shot 8: The Chaos Trifecta
      // Patient on table: cut happens around f1130
      addPatientOnTable(f < 1130 ? "amputating" : "amputated");

      // Liston furious blade action
      stageOut.places.push(
        person(
          cam,
          liston,
          -0.32,
          0.0,
          -0.25,
          { side: false, mirror: false },
          { expr: f < 1220 ? "intense_blade" : "cocky_grin", prop: "saw" },
          {},
          1.05
        )
      );
      blob(stageOut, -0.32, 0.0, -0.25);

      // Assistant screaming in agony clutching severed wrist!
      stageOut.places.push(
        person(
          cam,
          assistant,
          0.35,
          0.0,
          -0.25,
          { side: false, mirror: true },
          {
            expr: f < 1130 ? "nervous" : "agony",
            prop: f < 1130 ? "scalpel" : "assistant_agony",
          },
          {},
          1.0
        )
      );
      blob(stageOut, 0.35, 0.0, -0.25);

      // Beat 8b: Assistant's severed fingers "SNIP!" (f1130 - f1230)
      if (f >= 1130 && f < 1230) {
        stageOut.fx.push({
          key: "flying_fingers",
          cw: 400,
          ch: 400,
          w: 0.52,
          h: 0.52,
          x: 0.42,
          y: 1.55,
          z: 0.15,
          draw: (p) => fxSeveredFingersCard(p),
        });
      }

      // Beat 8c: Slashed coattails "SLASH!" (f1230 - f1365)
      // Positioned cleanly in upper center between Liston and Assistant!
      if (f >= 1230) {
        stageOut.fx.push({
          key: "slashed_coattails",
          cw: 400,
          ch: 500,
          w: 0.48,
          h: 0.60,
          x: -0.05,
          y: 1.62,
          z: 0.15,
          draw: (p) => fxSlashedCoattailsCard(p),
        });
      }
      break;
    }

    case 9: {
      // Shot 9: Elderly doctor drops dead on floor from sheer fright!
      // Positioned cleanly in front of table at z = 0.52 so banner is 100% visible!
      stageOut.fx.push({
        key: "doctor_collapse",
        cw: 500,
        ch: 660,
        w: 0.72,
        h: 0.95,
        x: 0.22,
        y: 1.35,
        z: 0.52,
        draw: (p) => fxDoctorCollapseCard(p),
      });

      // Liston on left looking over with dropped jaw cartoon horror
      stageOut.places.push(
        person(
          cam,
          liston,
          -0.38,
          0.0,
          -0.25,
          { side: false, mirror: false },
          { expr: "shock_jaw" },
          {},
          1.0
        )
      );
      blob(stageOut, -0.38, 0.0, -0.25);
      break;
    }

    case 10: {
      // Shot 10: Both patient and assistant died of blood poisoning
      // Patient with greenish sepsis tint and X eyes
      addPatientOnTable("poisoned");

      stageOut.places.push(
        person(
          cam,
          assistant,
          0.42,
          0.0,
          -0.25,
          { side: false, mirror: true },
          { expr: "fright_faint", prop: "assistant_agony" },
          {},
          1.0
        )
      );
      blob(stageOut, 0.42, 0.0, -0.25);

      stageOut.places.push(
        person(
          cam,
          liston,
          -0.42,
          0.0,
          -0.25,
          { side: false, mirror: false },
          { expr: "oops_smirk", prop: "saw" },
          {},
          1.0
        )
      );
      blob(stageOut, -0.42, 0.0, -0.25);
      break;
    }

    case 11: {
      // Shot 11: The Climax Tally Card (600 x 960 canvas at 0.95 x 1.52m)
      // Placed in front of table at z: 0.52 so 100% of card and bottom quote are unoccluded!
      stageOut.fx.push({
        key: "three_deaths_tally",
        cw: 600,
        ch: 960,
        w: 0.95,
        h: 1.52,
        x: 0.0,
        y: 1.48,
        z: 0.52,
        draw: (p) => fxThreeDeathsTallyCard(p),
      });
      break;
    }

    case 12:
    default: {
      // Shot 12: Ironic closing panorama
      // Liston with sheepish oops smirk holding his saw downward
      stageOut.places.push(
        person(
          cam,
          liston,
          -0.25,
          0.0,
          -0.25,
          { side: false, mirror: false },
          { expr: "oops_smirk", prop: "saw" },
          {},
          1.05
        )
      );
      blob(stageOut, -0.25, 0.0, -0.25);

      // Patient on table (cleanly amputated)
      addPatientOnTable("amputated");

      addSpectatorTier();
      break;
    }
  }
};

export class Cast {
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];

  constructor(private root: THREE.Object3D) {}

  update(shotId: number, f: number, cam: CamInfo) {
    const stage: Stage = { places: [], fx: [] };
    stageSurgeryCrowd(shotId, f, cam, stage);

    // Bind actors
    while (this.actors.length < stage.places.length) {
      this.actors.push(new Actor(this.root));
    }
    for (let i = 0; i < this.actors.length; i++) {
      const a = this.actors[i];
      if (i < stage.places.length) {
        const p = stage.places[i];
        a.mesh.position.set(p.x, p.y, p.z);
        if (p.yaw !== undefined) a.mesh.rotation.y = p.yaw;
        const s = p.scale ?? 1.0;
        a.mesh.scale.set(p.mirror ? -s : s, s, s);
        a.mesh.visible = true;
        a.r = this.pool.req(p.key, 600, 1000, 1, p.draw);
      } else {
        a.mesh.visible = false;
        a.r = null;
      }
    }

    // Bind FX cards
    while (this.fxs.length < stage.fx.length) {
      this.fxs.push(new Fx(this.root));
    }
    for (let i = 0; i < this.fxs.length; i++) {
      const fx = this.fxs[i];
      if (i < stage.fx.length) {
        const p = stage.fx[i];
        fx.mesh.position.set(p.x, p.y, p.z);
        fx.mesh.scale.set(p.w, p.h, 1);
        if (p.flat) {
          fx.mesh.rotation.set(-Math.PI / 2, 0, 0);
        } else {
          fx.mesh.rotation.set(0, Math.atan2(cam.pos.x - p.x, cam.pos.z - p.z), 0);
        }
        fx.use(!!p.soft);
        fx.mesh.visible = true;
        fx.r = this.pool.req(p.key, p.cw, p.ch, 1, p.draw);
      } else {
        fx.mesh.visible = false;
        fx.r = null;
      }
    }

    this.pool.flush();
    for (const a of this.actors) a.bind();
    for (const fx of this.fxs) fx.bind();
  }
}
