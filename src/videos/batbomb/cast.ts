// Cast Staging, Billboards, and Canvas Pool for Project X-Ray: The Bat Bomb 🦇💥
// Manages high-resolution 2D cartoon characters on the NOINK layer,
// billboard orientation facing camera, expressive shot animations,
// 4-frame natural blinks, breathing micro-motion, and ground contact shadows.

import * as THREE from "three";
import {
  Pen,
  bodyFront,
  bodySide,
  DENTIST_LAB,
  DENTIST_TOURIST,
  PRESIDENT_FDR,
  COLONEL,
  GENERAL,
  drawBat,
  drawCat,
  drawCartoonFlames,
  drawDustPuff,
  drawWarHeadlineCard,
  drawCoinsCard,
  drawStampCard,
  drawLetterCandleCard,
  fxContact,
  BatPose,
  Expr,
  PropAction,
} from "./toon";
import { NOINK } from "./ink";
import { cardShade, blobMaterial, CARD_K } from "./cardshade";
import { FPS } from "./story";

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

export const SU = 0.0022; // Scale unit: 1000 design units = 2.2m tall
const BODY_GEO = (() => {
  const g = new THREE.PlaneGeometry(600 * SU, 1000 * SU);
  g.translate(0, (975 - 500) * SU, 0);
  return g;
})();

const SQUARE_GEO = new THREE.PlaneGeometry(1.6, 1.6);

const BLOB_GEO = (() => {
  const g = new THREE.PlaneGeometry(1, 1);
  g.rotateX(-Math.PI / 2);
  return g;
})();

export class Actor {
  mesh: THREE.Mesh;
  mat: THREE.MeshLambertMaterial;
  dmat: THREE.MeshDepthMaterial;
  r: Req | null = null;

  constructor(parent: THREE.Object3D, geo: THREE.BufferGeometry = BODY_GEO) {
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
  }

  bind() {
    if (this.r?.tex) {
      this.mat.map = this.r.tex;
      this.dmat.map = this.r.tex;
      this.mat.needsUpdate = true;
    }
  }

  show(
    pos: [number, number, number],
    req: Req,
    scale: number = 1.0,
    faceCam: { pos: THREE.Vector3 } | null = null
  ) {
    this.mesh.visible = true;
    this.mesh.position.set(...pos);
    this.mesh.scale.set(scale, scale, scale);
    this.r = req;
    if (faceCam) {
      this.mesh.lookAt(faceCam.pos.x, this.mesh.position.y, faceCam.pos.z);
    }
  }

  hide() {
    this.mesh.visible = false;
    this.r = null;
  }
}

export class BlobActor {
  mesh: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
  r: Req | null = null;

  constructor(parent: THREE.Object3D) {
    this.mat = blobMaterial(blank);
    this.mesh = new THREE.Mesh(BLOB_GEO, this.mat);
    this.mesh.visible = false;
    this.mesh.renderOrder = 0.5;
    this.mesh.layers.set(NOINK);
    parent.add(this.mesh);
  }

  show(pos: [number, number, number], req: Req, sx = 0.55, sz = 0.38) {
    this.mesh.visible = true;
    this.mesh.position.set(pos[0], pos[1] + 0.015, pos[2]);
    this.mesh.scale.set(sx, 1, sz);
    this.r = req;
  }

  hide() {
    this.mesh.visible = false;
    this.r = null;
  }

  bind() {
    if (this.r?.tex) {
      if (this.r.tex.generateMipmaps) {
        this.r.tex.generateMipmaps = false;
        this.r.tex.minFilter = THREE.LinearFilter;
        this.r.tex.needsUpdate = true;
      }
      this.mat.map = this.r.tex;
      this.mat.needsUpdate = true;
    }
  }
}

// ---------------- Blinking & Micro-motion Helpers ----------------
const LID = [0.5, 1, 1, 0.5];
const hh = (seed: number, k: number) => {
  const v = Math.sin(seed * 127.1 + k * 311.7) * 43758.5453;
  return v - Math.floor(v);
};

export const lidAt = (f: number, seed: number, swaps: number[] = []) => {
  for (const sf of swaps) {
    const k = f - sf;
    if (k >= 0 && k < 4) return LID[k];
  }
  const period = Math.round(FPS * (0.8 + hh(seed, 1) * 1.5)); // ~24 to ~69 frames
  const ph = (f + Math.round(hh(seed, 2) * period)) % period;
  if (ph >= 0 && ph < 4) return LID[ph];
  return 0;
};

export class Cast {
  private pool = new Pool();
  private root: THREE.Group;

  // Main Characters
  private dentist: Actor;
  private president: Actor;
  private colonel: Actor;
  private general: Actor;

  // Contact shadow blobs under characters
  private dentistBlob: BlobActor;
  private presidentBlob: BlobActor;
  private colonelBlob: BlobActor;
  private generalBlob: BlobActor;

  // Props & Cards
  private propCard: Actor;
  private warCard: Actor;
  private catActor: Actor;

  // Bats Swarm (40 bat billboard actors for true swarms in S2 and S11!)
  private bats: Actor[] = [];

  // Cartoon Flames (10 flame billboard actors)
  private flames: Actor[] = [];

  // Cartoon Dust Puffs (6 dust puff actors for truck in S6)
  private dustPuffs: Actor[] = [];

  constructor(parent: THREE.Group) {
    this.root = new THREE.Group();
    parent.add(this.root);

    this.dentist = new Actor(this.root, BODY_GEO);
    this.president = new Actor(this.root, BODY_GEO);
    this.colonel = new Actor(this.root, BODY_GEO);
    this.general = new Actor(this.root, BODY_GEO);

    this.dentistBlob = new BlobActor(this.root);
    this.presidentBlob = new BlobActor(this.root);
    this.colonelBlob = new BlobActor(this.root);
    this.generalBlob = new BlobActor(this.root);

    this.propCard = new Actor(this.root, SQUARE_GEO);
    this.warCard = new Actor(this.root, SQUARE_GEO);
    this.catActor = new Actor(this.root, SQUARE_GEO);

    for (let i = 0; i < 40; i++) {
      this.bats.push(new Actor(this.root, SQUARE_GEO));
    }
    for (let i = 0; i < 10; i++) {
      this.flames.push(new Actor(this.root, SQUARE_GEO));
    }
    for (let i = 0; i < 6; i++) {
      this.dustPuffs.push(new Actor(this.root, SQUARE_GEO));
    }
  }

  update(
    shotId: number,
    f: number,
    cam: { pos: THREE.Vector3; right: THREE.Vector3; sun: THREE.Vector3 }
  ) {
    // Hide all initially
    this.dentist.hide();
    this.president.hide();
    this.colonel.hide();
    this.general.hide();
    this.dentistBlob.hide();
    this.presidentBlob.hide();
    this.colonelBlob.hide();
    this.generalBlob.hide();
    this.propCard.hide();
    this.warCard.hide();
    this.catActor.hide();
    this.bats.forEach((b) => b.hide());
    this.flames.forEach((fl) => fl.hide());
    this.dustPuffs.forEach((dp) => dp.hide());

    const flap = Math.sin(f * 0.8) > 0 ? "fly" : "fly";
    const breathY = Math.sin(f * 0.2) * 0.025; // Subtle breathing bob
    const swayX = Math.sin(f * 0.1) * 0.015;   // Gentle weight sway

    // Reusable contact shadow request (plum multiply shadow)
    const contactReq = this.pool.req("fx_contact_ground", 128, 128, 1, (p) =>
      fxContact(p, "#403548")
    );

    switch (shotId) {
      case 1: {
        // S1 (f0-129): Oval Office - Dentist stands foreground-left raising bat & bomb; President sits behind desk on right
        // Both characters 100% visible, Dentist fills >35% frame height
        const dentistExpr: Expr = f < 60 ? "neutral" : "smile";
        const dentistBlink = lidAt(f, 1, [60]);
        const dentistReq = this.pool.req(
          `dentist_s1_${dentistExpr}_b${dentistBlink}_${Math.floor((f % 30) / 4)}`,
          600,
          1000,
          1,
          (p) =>
            bodyFront(p, DENTIST_LAB, {
              expr: dentistExpr,
              mode: "stand",
              prop: "hold_bat",
              look: 1, // looking toward FDR
              facing: 1,
              blink: dentistBlink,
              seed: 1,
            })
        );
        const dX = -0.22 + swayX;
        const dZ = 1.2;
        this.dentist.show([dX, 0.0 + breathY, dZ], dentistReq, 0.95, cam);
        this.dentistBlob.show([dX, 0.0, dZ], contactReq, 0.55, 0.38);

        // President seated behind desk
        const presBlink = lidAt(f, 2);
        const presReq = this.pool.req(
          `pres_s1_stern_b${presBlink}_${Math.floor((f % 45) / 5)}`,
          600,
          1000,
          1,
          (p) =>
            bodyFront(p, PRESIDENT_FDR, {
              expr: "stern",
              mode: "sit",
              look: -1, // looking left at dentist
              facing: -1,
              blink: presBlink,
              seed: 2,
            })
        );
        this.president.show([0.22, 0.15 + breathY * 0.5, -0.6], presReq, 1.15, cam);
        this.presidentBlob.show([0.22, 0.0, -0.6], contactReq, 0.65, 0.45);
        break;
      }

      case 2: {
        // S2 (f129-380): Carlsbad Caverns sunset - Dentist in safari tourist outfit strolling along path
        // Swarm of 36+ bats pouring out of cave mouth across the twilight purple sky
        const walkProg = (f - 129) / 251;
        const walkZ = 3.6 - walkProg * 1.6;
        const walkPhase = (f - 129) * 0.06;
        const touristBlink = lidAt(f, 1);
        const touristReq = this.pool.req(
          `dentist_tourist_${Math.floor((f % 24) / 2)}_b${touristBlink}`,
          600,
          1000,
          1,
          (p) =>
            bodyFront(p, DENTIST_TOURIST, {
              mode: "stroll",
              phase: walkPhase,
              expr: "smile",
              headTilt: -0.15, // looking up at twilight sky
              blink: touristBlink,
              seed: 1,
            })
        );
        this.dentist.show([59.6, 0.0 + breathY, walkZ], touristReq, 0.95, cam);
        this.dentistBlob.show([59.6, 0.0, walkZ], contactReq, 0.52, 0.36);

        // L2 (f129-250): "WAR! AMERICA ATTACKED" newspaper headline card
        if (f < 250) {
          const warReq = this.pool.req("war_headline_card", 600, 600, 1, (p) =>
            drawWarHeadlineCard(p)
          );
          this.warCard.show([59.28, 1.05, walkZ + 0.2], warReq, 0.54, cam);
        }

        // Swarm of 36+ bats emerging from cave at [60, 4, -8] into twilight sky
        for (let i = 0; i < 36; i++) {
          const phase = ((f - 129) * 0.12 + i * 1.3) % 12;
          const spread = Math.sin(i * 1.7);
          const bx = 60 + spread * (1.1 + phase * 0.45);
          const by = 3.6 + phase * 0.8 + Math.cos(i) * 0.5;
          const bz = -8.0 + phase * 1.8;
          const batReq = this.pool.req(`bat_${flap}_${i % 4}`, 600, 600, 1, (p) =>
            drawBat(p, flap as BatPose, f + i * 3)
          );
          this.bats[i].show([bx, by, bz], batReq, 0.55 + (i % 3) * 0.08, cam);
        }
        break;
      }

      case 3: {
        // S3: Part A (f380-458): Attic rafters sleeping bats; Part B (458-568): 15g Coins card & bat on palm;
        // Part C (568-698): Bat in firepack with bouncing ?
        if (f < 458) {
          // L4: Bats sleeping in cozy attic corner rafters
          for (let i = 0; i < 6; i++) {
            const sleepReq = this.pool.req(`bat_sleep_${i}`, 600, 600, 1, (p) =>
              drawBat(p, "sleep", f)
            );
            const bx = -0.35 + (i % 3) * 0.35;
            const by = 1.35 + Math.floor(i / 3) * 0.42 + Math.sin(f * 0.15 + i) * 0.015;
            this.bats[i].show([bx, by, -59.0], sleepReq, 0.65, cam);
          }
        } else if (f < 568) {
          // L5: Close-up coins card (15 grams) beside bat on palm
          const coinsReq = this.pool.req("coins_card", 600, 600, 1, (p) =>
            drawCoinsCard(p)
          );
          this.propCard.show([0.14, 1.25 + breathY, -58.8], coinsReq, 0.62, cam);

          const batReq = this.pool.req(`bat_${flap}`, 600, 600, 1, (p) =>
            drawBat(p, flap as BatPose, f)
          );
          this.bats[0].show([-0.34, 1.25 + breathY, -58.8], batReq, 0.75, cam);
        } else {
          // L6: Bat wearing tiny red fire pack with bright question mark "?" elastic bouncing!
          const firepackReq = this.pool.req(
            `bat_firepack_q_${Math.floor((f % 30) / 3)}`,
            600,
            600,
            1,
            (p) => drawBat(p, "perch_firepack", f)
          );
          this.bats[0].show([0.0, 1.25 + breathY, -58.6], firepackReq, 1.2, cam);
        }
        break;
      }

      case 4: {
        // S4: Part A (f698-772): Dentist writes letter by candlelight; Part B (f772-851): Colonel belly-laughs with squirt tears, Dentist deadpan
        if (f < 772) {
          const writeBlink = lidAt(f, 1);
          const writeReq = this.pool.req(
            `dentist_write_letter_${Math.floor((f % 20) / 2)}_b${writeBlink}`,
            600,
            1000,
            1,
            (p) =>
              bodyFront(p, DENTIST_LAB, {
                prop: "write_letter",
                expr: "neutral",
                blink: writeBlink,
                seed: 1,
              })
          );
          this.dentist.show([-0.18, 0.0 + breathY, 61.2], writeReq, 0.95, cam);
          this.dentistBlob.show([-0.18, 0.0, 61.2], contactReq, 0.52, 0.36);

          const candleReq = this.pool.req("letter_candle_card", 600, 600, 1, (p) =>
            drawLetterCandleCard(p)
          );
          this.propCard.show([0.22, 1.05 + breathY * 0.5, 61.0], candleReq, 0.85, cam);
        } else {
          // Colonel howling with bouncing belly and squirt tears!
          const colonelBlink = lidAt(f, 3);
          const colonelReq = this.pool.req(
            `colonel_howl_${Math.floor((f % 20) / 2)}_b${colonelBlink}`,
            600,
            1000,
            1,
            (p) =>
              bodyFront(p, COLONEL, {
                prop: "howl_belly",
                expr: "laugh",
                blink: colonelBlink,
                seed: 3,
              })
          );
          this.colonel.show([0.26, 0.0 + breathY, 61.4], colonelReq, 1.05, cam);
          this.colonelBlob.show([0.26, 0.0, 61.4], contactReq, 0.6, 0.42);

          // Dentist standing stoic and deadpan beside him
          const stoicBlink = lidAt(f, 1);
          const stoicReq = this.pool.req(
            `dentist_stoic_s4_b${stoicBlink}_${Math.floor((f % 30) / 5)}`,
            600,
            1000,
            1,
            (p) =>
              bodyFront(p, DENTIST_LAB, {
                mode: "stand",
                expr: "neutral",
                look: 1, // glancing at Colonel
                blink: stoicBlink,
                seed: 1,
              })
          );
          this.dentist.show([-0.26, 0.0 + breathY, 61.4], stoicReq, 0.95, cam);
          this.dentistBlob.show([-0.26, 0.0, 61.4], contactReq, 0.52, 0.36);
        }
        break;
      }

      case 5: {
        // S5 (f851-1006): President slams stamp "WORTH A LOOK", Dentist cracks knuckles with comic sparks
        const stamped = f >= 920;
        const presBlink = lidAt(f, 2, [920]);
        const presReq = this.pool.req(
          `pres_stamp_${stamped}_b${presBlink}_${Math.floor((f % 20) / 2)}`,
          600,
          1000,
          1,
          (p) =>
            bodyFront(p, PRESIDENT_FDR, {
              mode: "sit",
              prop: "stamp",
              expr: "grin",
              look: -1,
              blink: presBlink,
              seed: 2,
            })
        );
        this.president.show([0.22, 0.15 + breathY * 0.5, -0.6], presReq, 1.15, cam);
        this.presidentBlob.show([0.22, 0.0, -0.6], contactReq, 0.65, 0.45);

        const stampDocReq = this.pool.req(`stamp_doc_${stamped}`, 600, 600, 1, (p) =>
          drawStampCard(p, stamped)
        );
        this.propCard.show([0.28, 0.96, 0.1], stampDocReq, 0.62, cam);

        const knuckleBlink = lidAt(f, 1);
        const knuckleReq = this.pool.req(
          `dentist_knuckles_${Math.floor((f % 12) / 2)}_b${knuckleBlink}`,
          600,
          1000,
          1,
          (p) =>
            bodyFront(p, DENTIST_LAB, {
              prop: "knuckles",
              expr: "smile",
              blink: knuckleBlink,
              seed: 1,
            })
        );
        this.dentist.show([-0.22, 0.0 + breathY, 0.8], knuckleReq, 0.95, cam);
        this.dentistBlob.show([-0.22, 0.0, 0.8], contactReq, 0.52, 0.36);
        break;
      }

      case 6: {
        // S6 (f1006-1118): Moving vintage truck with sleeping bats & cartoon dust trail!
        const truckZ = 8.0 - ((f - 1006) / 112) * 16.0;
        const bumpY = Math.sin(f * 0.6) * 0.035;

        // 6 sleeping bats on truck bed
        for (let i = 0; i < 6; i++) {
          const sleepReq = this.pool.req(`bat_sleep_truck_${i}`, 600, 600, 1, (p) =>
            drawBat(p, "sleep", f)
          );
          const bx = -60.0 + (i % 2) * 0.45 - 0.22;
          const by = 1.5 + Math.floor(i / 2) * 0.25 + bumpY;
          const bz = truckZ + 2.1 + (i % 3) * 0.25 - 0.25;
          this.bats[i].show([bx, by, bz], sleepReq, 0.6, cam);
        }

        // Cartoon dust puffs trailing behind the rear wheels!
        for (let i = 0; i < 4; i++) {
          const dpPhase = ((f * 0.15 + i * 0.25) % 1);
          const dpReq = this.pool.req(
            `dust_puff_${Math.floor(dpPhase * 8)}_${i}`,
            600,
            600,
            1,
            (p) => drawDustPuff(p, dpPhase)
          );
          const dz = truckZ + 2.8 + dpPhase * 2.2 + i * 0.7;
          const dx = -60.0 + (i % 2 === 0 ? -0.8 : 0.8);
          this.dustPuffs[i].show([dx, 0.45 + dpPhase * 0.3, dz], dpReq, 0.85 + dpPhase * 0.5, cam);
        }
        break;
      }

      case 7: {
        // S7: Part A (f1118-1210): Bat shakes off bomb like wet dog!
        // Part B (f1210-1318): Dentist slides sleeping bat trays into frosty fridge
        // Part C (f1318-1427): Colonel howls with hands on belly
        // Lab bench is at [-60.65, 0.26, 61.4], Dentist at [-60.05, 0.0, 61.4], Colonel at [-59.50, 0.0, 61.4]
        if (f < 1210) {
          // Cute bat shaking off tiny bomb on top of the lab bench
          const shakeReq = this.pool.req(
            `bat_shake_${Math.floor((f % 16) / 2)}`,
            600,
            600,
            1,
            (p) => drawBat(p, "shake_off", f)
          );
          this.bats[0].show([-60.65, 0.82 + breathY, 61.4], shakeReq, 0.75, cam);

          // Dentist standing stoic watching bat
          const d7Blink = lidAt(f, 1);
          const stoicReq = this.pool.req(
            `dentist_stand_s7_b${d7Blink}_${Math.floor((f % 30) / 4)}`,
            600,
            1000,
            1,
            (p) =>
              bodyFront(p, DENTIST_LAB, {
                mode: "stand",
                expr: "neutral",
                look: -1, // looking left at bat
                blink: d7Blink,
                seed: 1,
              })
          );
          this.dentist.show([-60.05, 0.0 + breathY, 61.4], stoicReq, 0.95, cam);
          this.dentistBlob.show([-60.05, 0.0, 61.4], contactReq, 0.52, 0.36);

          // Colonel watching with broad smirk
          const c7Blink = lidAt(f, 3);
          const smirkReq = this.pool.req(
            `colonel_smirk_s7_b${c7Blink}_${Math.floor((f % 30) / 4)}`,
            600,
            1000,
            1,
            (p) =>
              bodyFront(p, COLONEL, {
                mode: "stand",
                expr: "grin",
                blink: c7Blink,
                seed: 3,
              })
          );
          this.colonel.show([-59.50, 0.0 + breathY, 61.4], smirkReq, 1.05, cam);
          this.colonelBlob.show([-59.50, 0.0, 61.4], contactReq, 0.6, 0.42);
        } else if (f < 1318) {
          // Dentist sliding trays into open fridge
          const trayBlink = lidAt(f, 1);
          const trayReq = this.pool.req(
            `dentist_ice_tray_${Math.floor((f % 16) / 2)}_b${trayBlink}`,
            600,
            1000,
            1,
            (p) =>
              bodyFront(p, DENTIST_LAB, {
                prop: "ice_tray",
                expr: "neutral",
                blink: trayBlink,
                seed: 1,
              })
          );
          this.dentist.show([-60.05, 0.0 + breathY, 61.4], trayReq, 0.95, cam);
          this.dentistBlob.show([-60.05, 0.0, 61.4], contactReq, 0.52, 0.36);

          // Sleeping bats in frosty tray
          for (let i = 0; i < 3; i++) {
            const sleepReq = this.pool.req(`bat_sleep_tray_${i}`, 600, 600, 1, (p) =>
              drawBat(p, "sleep", f)
            );
            this.bats[i].show([-60.1 + i * 0.25, 1.1 + breathY, 61.2], sleepReq, 0.45, cam);
          }

          // Colonel laughing in background
          const cLaughBlink = lidAt(f, 3);
          const laughReq = this.pool.req(
            `colonel_howl_b${cLaughBlink}_${Math.floor((f % 20) / 2)}`,
            600,
            1000,
            1,
            (p) =>
              bodyFront(p, COLONEL, {
                prop: "howl_belly",
                expr: "laugh",
                blink: cLaughBlink,
                seed: 3,
              })
          );
          this.colonel.show([-59.55, 0.0 + breathY, 61.4], laughReq, 1.05, cam);
          this.colonelBlob.show([-59.55, 0.0, 61.4], contactReq, 0.6, 0.42);
        } else {
          // Colonel howling with laughter clutching bouncing belly!
          const cHowlBlink = lidAt(f, 3);
          const howlReq = this.pool.req(
            `colonel_howl_c_${Math.floor((f % 20) / 2)}_b${cHowlBlink}`,
            600,
            1000,
            1,
            (p) =>
              bodyFront(p, COLONEL, {
                prop: "howl_belly",
                expr: "laugh",
                blink: cHowlBlink,
                seed: 3,
              })
          );
          this.colonel.show([-59.55, 0.0 + breathY, 61.4], howlReq, 1.05, cam);
          this.colonelBlob.show([-59.55, 0.0, 61.4], contactReq, 0.6, 0.42);

          // Dentist standing calm and deadpan
          const dStoicBlink = lidAt(f, 1);
          const stoicReq = this.pool.req(
            `dentist_stoic_c_b${dStoicBlink}_${Math.floor((f % 30) / 4)}`,
            600,
            1000,
            1,
            (p) =>
              bodyFront(p, DENTIST_LAB, {
                mode: "stand",
                expr: "neutral",
                blink: dStoicBlink,
                seed: 1,
              })
          );
          this.dentist.show([-60.05, 0.0 + breathY, 61.4], stoicReq, 0.95, cam);
          this.dentistBlob.show([-60.05, 0.0, 61.4], contactReq, 0.52, 0.36);
        }
        break;
      }

      case 8: {
        // S8 (f1427-1531): Bomb casing dropping on white swaying parachute, 4 sleeping bats in trays
        for (let i = 0; i < 4; i++) {
          const sleepReq = this.pool.req(`bat_sleep_bomb_${i}`, 600, 600, 1, (p) =>
            drawBat(p, "sleep", f)
          );
          const dropY = 61.5 - ((f - 1427) / 104) * 4.0;
          this.bats[i].show([0.0, dropY + (i - 1.5) * 0.5, 0.3], sleepReq, 0.55, cam);
        }
        break;
      }

      case 9: {
        // S9: Part A (f1531-1660): Bomb opens, bat flock swoops over roofs; Part B (1660-1860): Rooftop fires;
        // Part C (1860-1950): Orange cartoon cat frantically dives under wooden bed during lightning flashes!
        // Part D (1950-2048): Bat roosting under wooden eave with fire pack
        if (f >= 1860 && f < 1950) {
          // Cat frantic dive under bed during thunder & lightning!
          const catProg = (f - 1860) / 90;
          const catReq = this.pool.req(`cat_dive_${Math.floor(catProg * 10)}`, 600, 600, 1, (p) =>
            drawCat(p, catProg)
          );
          this.catActor.show([0.0, 24.8, 0.0], catReq, 1.45, cam);
        } else if (f >= 1950) {
          // Bat wearing red fire pack roosting under wooden roof eave right up front!
          const firepackReq = this.pool.req("bat_firepack_front", 600, 600, 1, (p) =>
            drawBat(p, "perch_firepack", f)
          );
          this.bats[0].show([0.0, 25.2 + breathY, 2.0], firepackReq, 1.2, cam);

          for (let i = 1; i < 5; i++) {
            const batReq = this.pool.req(`bat_${flap}_${i}`, 600, 600, 1, (p) =>
              drawBat(p, flap as BatPose, f + i * 2)
            );
            this.bats[i].show([-0.8 + i * 0.5, 26.0 - i * 0.25, 0.3], batReq, 0.6, cam);
          }
        } else {
          // Part A & B: Flock swooping down toward village roofs
          for (let i = 0; i < 16; i++) {
            const phase = ((f - 1531) * 0.04 + i * 0.5) % 6;
            const bx = Math.sin(i * 1.8) * (0.8 + phase * 0.2);
            const by = 28.5 - phase * 1.1 + Math.sin(f * 0.2 + i) * 0.3;
            const bz = 2.0 + phase * 0.6;
            const batReq = this.pool.req(`bat_${flap}_s9_${i}`, 600, 600, 1, (p) =>
              drawBat(p, flap as BatPose, f + i * 2)
            );
            this.bats[i].show([bx, by, bz], batReq, 0.65, cam);
          }
          if (f >= 1660) {
            // Glowing fire glints in roofs
            const flamePhase = ((f - 1660) % 20) / 20;
            const glintReq = this.pool.req(`glint_${Math.floor(flamePhase * 4)}`, 600, 600, 1, (p) =>
              drawCartoonFlames(p, flamePhase)
            );
            this.flames[0].show([-0.6, 25.4, 0.8], glintReq, 0.75, cam);
            this.flames[1].show([0.6, 25.4, 0.8], glintReq, 0.75, cam);
          }
        }
        break;
      }

      case 10: {
        // S10 (f2048-2278): Dusty base - General stands proudly beside shiny car (>35% frame height), tapping foot
        // Car is parked proudly to right at [100.65, 0, 0.8], General is at [99.7, 0, 4.0] (unoccluded foreground)
        const genBlink = lidAt(f, 4);
        const proudReq = this.pool.req(
          `general_proud_${Math.floor((f % 30) / 3)}_b${genBlink}`,
          600,
          1000,
          1,
          (p) =>
            bodyFront(p, GENERAL, {
              prop: "arms_folded",
              expr: "grin",
              blink: genBlink,
              seed: 4,
            })
        );
        this.general.show([99.7, 0.0 + breathY, 4.0], proudReq, 1.2, cam);
        this.generalBlob.show([99.7, 0.0, 4.0], contactReq, 0.65, 0.45);
        break;
      }

      case 11: {
        // S11 (f2278-2558): Bunker door bursts wide, swarm of 35+ bats floods out in explosive wave!
        // General's smile fades to panic! Bats fly past without occluding General's face!
        const smileFades = f >= 2320;
        const genBlink = lidAt(f, 4, [2320]);
        const fadeReq = this.pool.req(
          `general_fades_${smileFades}_b${genBlink}_${Math.floor((f % 30) / 4)}`,
          600,
          1000,
          1,
          (p) =>
            bodyFront(p, GENERAL, {
              mode: "stand",
              expr: smileFades ? "nervous" : "grin",
              look: 1, // looking in panic at swarming bats
              headTilt: -0.12,
              blink: genBlink,
              seed: 4,
            })
        );
        this.general.show([99.7, 0.0 + breathY, 4.0], fadeReq, 1.2, cam);
        this.generalBlob.show([99.7, 0.0, 4.0], contactReq, 0.65, 0.45);

        // Swarm of 36+ bats pouring out of bunker door at [100.2, 1.1, -4.6] in explosive wave
        for (let i = 0; i < 36; i++) {
          const prog = ((f - 2278) * 0.1 + i * 0.6) % 9;
          const bz = -4.5 + prog * 1.3;
          const by = 1.3 + Math.sin(prog * 1.8 + i) * 0.45;
          // Direct bats away from General's face (x=99.7, y=1.7): fly to left or right!
          let bx = 99.7;
          if (i % 2 === 0) {
            bx = 98.9 - prog * 0.45 - (i % 3) * 0.2; // to left toward hangar
          } else {
            bx = 100.5 + prog * 0.45 + (i % 3) * 0.2; // to right toward car & fuel tank
          }
          const batReq = this.pool.req(`bat_${flap}_s11_${i}`, 600, 600, 1, (p) =>
            drawBat(p, flap as BatPose, f + i * 2)
          );
          this.bats[i].show([bx, by, bz], batReq, 0.65 + (i % 3) * 0.08, cam);
        }
        break;
      }

      case 12: {
        // S12 (f2558-2798): Multi-stage comic explosions! Cartoon flames on hangar, fuel tank & car!
        // General in pure shock with hands on head, jaw dropped down to chest!
        const genShockBlink = lidAt(f, 4, [2570]);
        const jawDropReq = this.pool.req(
          `general_jaw_drop_${Math.floor((f % 20) / 2)}_b${genShockBlink}`,
          600,
          1000,
          1,
          (p) =>
            bodyFront(p, GENERAL, {
              prop: "hands_head",
              expr: "shock",
              blink: genShockBlink,
              seed: 4,
            })
        );
        this.general.show([99.7, 0.0 + breathY, 4.0], jawDropReq, 1.25, cam);
        this.generalBlob.show([99.7, 0.0, 4.0], contactReq, 0.65, 0.45);

        // Cartoon flame billboards with flickering tongues & popping sparks placed PROMINENTLY in camera view
        const flamePhase = (f % 20) / 20;
        const flReq1 = this.pool.req(`flame_${Math.floor(flamePhase * 6)}`, 600, 600, 1, (p) =>
          drawCartoonFlames(p, flamePhase)
        );
        // Hangar flames on left (x ~ 98.2)
        this.flames[0].show([98.2, 2.4, 0.5], flReq1, 2.2, cam);
        this.flames[1].show([98.5, 3.0, -0.5], flReq1, 2.0, cam);

        // Staff car flames on right (x ~ 100.65)
        this.flames[2].show([100.65, 1.4, 0.8], flReq1, 1.6, cam);
        this.flames[3].show([100.65, 2.0, 0.4], flReq1, 1.4, cam);

        // Fuel tank flames in background
        this.flames[4].show([102.8, 2.2, 0.5], flReq1, 2.0, cam);

        // Rubble / ground flames around General
        this.flames[5].show([99.0, 0.6, 2.8], flReq1, 1.4, cam);
        this.flames[6].show([100.4, 0.6, 2.8], flReq1, 1.4, cam);

        // Harmless bats fluttering safely away into purple sunset sky!
        for (let i = 0; i < 6; i++) {
          const prog = (f - 2558) * 0.05 + i * 1.4;
          const bx = 99.8 + (i - 2.5) * 0.6 + prog * 0.15;
          const by = 3.6 + prog * 0.75 + Math.sin(i + f * 0.2) * 0.3;
          const bz = 2.0 - prog * 0.35;
          const batReq = this.pool.req(`bat_${flap}_s12_${i}`, 600, 600, 1, (p) =>
            drawBat(p, flap as BatPose, f + i * 2)
          );
          this.bats[i].show([bx, by, bz], batReq, 0.65, cam);
        }
        break;
      }
    }

    // Flush canvas pool and bind all textures
    this.pool.flush();
    this.dentist.bind();
    this.president.bind();
    this.colonel.bind();
    this.general.bind();
    this.dentistBlob.bind();
    this.presidentBlob.bind();
    this.colonelBlob.bind();
    this.generalBlob.bind();
    this.propCard.bind();
    this.warCard.bind();
    this.catActor.bind();
    this.bats.forEach((b) => b.bind());
    this.flames.forEach((fl) => fl.bind());
    this.dustPuffs.forEach((dp) => dp.bind());
  }
}
