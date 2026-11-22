// Cast staging and actor rigging for the Vienna Art Academy / Adolf Hitler origin short v2:
// Billboards on the NOINK layer, Canvas2D drawing pool, per-shot staging.

import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, townsfolk,
  ADOLF_1907, ADOLF_DESTITUTE, ADOLF_1914,
  SOLDIER_WWI, PATIENT_BLINDED, OFFICER_REICH, INFORMANT_1919, DAP_MEMBER, HITLER_CLIMAX,
  EXAMINER, DIRECTOR, VIENNESE_GENT, VIENNESE_LADY,
  fxLetterCard, fxEaselCard, fxPostcardCard, fxLockCard,
  fxHospitalBedCard, fxGasSmokeCard, fxBeerHallBannerCard,
  fxSpyNotebookCard, fxSwastikaFlagCard, fxLoopEndingCard,
  fxContact,
  Outfit, FrontOpts, SideOpts,
} from "./toon";
import { SHOTS } from "./story";
import { NOINK } from "./ink";
import { cardShade, blobMaterial, CARD_K } from "./cardshade";

// ---------------- Canvas Pool ----------------
type Entry = { cv: HTMLCanvasElement; tex: THREE.CanvasTexture; w: number; h: number };
export type Req = { key: string; w: number; h: number; k: number; draw: (p: Pen) => void; tex?: THREE.CanvasTexture };

const makeEntry = (w: number, h: number): Entry => {
  const cv = document.createElement("canvas");
  cv.width = w; cv.height = h;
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
      if (l) l.push(r); else want.set(r.key, [r]);
    }
    for (const [key, e] of this.live) {
      if (!want.has(key)) { this.live.delete(key); this.free.push(e); }
    }
    for (const [key, rs] of want) {
      let e = this.live.get(key);
      if (!e) {
        const r = rs[0], i = this.free.findIndex((x) => x.w === r.w && x.h === r.h);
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
  mesh: THREE.Mesh; mat: THREE.MeshLambertMaterial; dmat: THREE.MeshDepthMaterial; r: Req | null = null;
  constructor(parent: THREE.Object3D, geo: THREE.BufferGeometry = BODY) {
    this.mat = cardShade(new THREE.MeshLambertMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide }));
    this.mat.alphaToCoverage = false;
    this.dmat = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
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
  mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; softMat: THREE.MeshBasicMaterial; r: Req | null = null;
  constructor(parent: THREE.Object3D) {
    this.mat = new THREE.MeshBasicMaterial({ map: blank, transparent: true, alphaTest: 0.5, side: THREE.DoubleSide });
    this.softMat = blobMaterial(blank);
    this.mesh = new THREE.Mesh(CARD, this.mat);
    this.mesh.visible = false;
    this.mesh.layers.set(NOINK);
    parent.add(this.mesh);
  }
  use(soft: boolean) { this.mesh.material = soft ? this.softMat : this.mat; }
  bind() {
    if (this.r?.tex) {
      (this.mesh.material as THREE.MeshBasicMaterial).map = this.r.tex;
      (this.mesh.material as THREE.MeshBasicMaterial).needsUpdate = true;
    }
  }
}

// ---------------- Rigging Helpers ----------------
export type Place = {
  key: string; x: number; y: number; z: number; draw: (p: Pen) => void;
  size?: [number, number, number]; yaw?: number; roll?: number; mirror?: boolean; scale?: number;
};
export type FxPlace = {
  key: string; x: number; y: number; z: number; w: number; h: number; cw: number; ch: number;
  draw: (p: Pen) => void; soft?: boolean; flat?: boolean; rot?: number;
};
export type Stage = { places: Place[]; fx: FxPlace[] };
export type CamInfo = { pos: THREE.Vector3; right: THREE.Vector3; sun: THREE.Vector3 };
type Who = { i: number; o: Outfit; okey: string };

const facingSide = (cam: CamInfo, x: number, z: number): -1 | 0 | 1 => {
  const to = new THREE.Vector3(cam.pos.x - x, 0, cam.pos.z - z).normalize();
  const d = cam.right.x * to.x + cam.right.z * to.z;
  return d > 0.2 ? 1 : d < -0.2 ? -1 : 0;
};

const sunLightAngle = (cam: CamInfo): number => {
  const dx = cam.sun.x, dz = cam.sun.z;
  const cx = cam.right.x, cz = cam.right.z;
  const dotR = dx * cx + dz * cz;
  return dotR >= 0 ? 0 : Math.PI;
};

const person = (cam: CamInfo, who: Who, x: number, y: number, z: number,
  pose: { side: boolean; mirror: boolean }, front: FrontOpts, side: SideOpts, scale = 1.0): Place => {
  const f = facingSide(cam, x, z);
  const light = sunLightAngle(cam);
  const yaw = Math.atan2(cam.pos.x - x, cam.pos.z - z);
  return {
    key: `who_${who.okey}_${who.i}_${pose.side ? "s" : "f"}_${JSON.stringify({ ...front, ...side, f, light })}`,
    x, y, z, yaw, mirror: pose.mirror, scale,
    draw: (p: Pen) => {
      if (pose.side) bodySide(p, who.o, { light, ...side });
      else bodyFront(p, who.o, { light, facing: f, ...front });
    },
  };
};

const blob = (stageOut: Stage, x: number, y: number, z: number, rad = 0.9, col = "#2a2228") => {
  stageOut.fx.push({
    key: `blob_${col}_${rad}`,
    cw: 128, ch: 128,
    draw: (p) => fxContact(p, col),
    x, y: y + 0.015, z,
    w: rad, h: rad,
    soft: true, flat: true,
  });
};

// ---------------- Stage Setup Per Shot ----------------
export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1];

  switch (s.crowd) {
    // ---------------- Shot 1: 1907 Vienna Arrival
    case "academy_arrival": {
      // 18-year-old kid strutting up the Academy steps with portfolio
      const u = (t - 0.0) / 7.0;
      const az = 10.5 - 6.5 * u;
      const ay = u * 0.8;
      const ph = (t * 1.8) % 1;
      const who: Who = { i: 1, o: ADOLF_1907, okey: "adolf1907" };
      out.places.push(person(cam, who, 0.0, ay, az, { side: false, mirror: false }, {
        expr: "grin", mode: "stroll", phase: ph, prop: "portfolio",
      }, { expr: "grin", mode: "march", phase: ph }));
      blob(out, 0.0, ay, az, 1.0);

      // Viennese Townsfolk in square
      const whoGent: Who = { i: 2, o: VIENNESE_GENT, okey: "gent" };
      out.places.push(person(cam, whoGent, -3.2, 0.0, 5.5 + 1.2 * Math.sin(t * 0.4), { side: false, mirror: false }, {
        expr: "neutral", mode: "stroll", phase: (t * 1.2) % 1,
      }, { expr: "neutral" }));
      blob(out, -3.2, 0.0, 5.5 + 1.2 * Math.sin(t * 0.4), 1.0);

      const whoLady: Who = { i: 3, o: VIENNESE_LADY, okey: "lady" };
      out.places.push(person(cam, whoLady, 2.8, 0.0, 6.5 - 1.2 * Math.cos(t * 0.4), { side: false, mirror: false }, {
        expr: "smile_closed", mode: "stroll", phase: (t * 1.3) % 1,
      }, { expr: "smile_closed" }));
      blob(out, 2.8, 0.0, 6.5 - 1.2 * Math.cos(t * 0.4), 1.0);
      break;
    }

    // ---------------- Shot 2: Rejection Letter & Walk Out
    case "rejection_letter": {
      // Macro rejection letter on mahogany table
      out.fx.push({
        key: "fxLetterMacro",
        cw: 600, ch: 840,
        draw: (p) => fxLetterCard(p),
        x: 0.0, y: 1.85, z: -20.6,
        w: 0.65, h: 0.91,
      });

      // Kid standing at side of table in shock
      const who: Who = { i: 1, o: ADOLF_1907, okey: "adolf1907" };
      out.places.push(person(cam, who, 0.72, 1.1, -20.8, { side: false, mirror: false }, {
        expr: "shock", mode: "stand",
      }, { expr: "shock" }));
      blob(out, 0.72, 1.1, -20.8, 0.95);
      break;
    }

    // ---------------- Shot 3: Brutal Verdict at Easel
    case "exam_verdict": {
      // Kid standing next to easel
      const who: Who = { i: 1, o: ADOLF_1907, okey: "adolf1907" };
      out.places.push(person(cam, who, -0.36, 1.1, -20.4, { side: false, mirror: false }, {
        expr: "shock", mode: "stand",
      }, { expr: "shock" }));
      blob(out, -0.36, 1.1, -20.4, 1.0);

      // Easel card
      out.fx.push({
        key: "fxEaselExam",
        cw: 500, ch: 800,
        draw: (p) => fxEaselCard(p),
        x: 0.04, y: 1.15, z: -20.4,
        w: 0.80, h: 1.28,
      });

      // Senior Examiner gesturing dismissively
      const whoEx: Who = { i: 6, o: EXAMINER, okey: "examiner" };
      out.places.push(person(cam, whoEx, 0.44, 1.1, -20.4, { side: false, mirror: false }, {
        expr: "stern", mode: "stand", prop: "letter",
      }, { expr: "stern" }));
      blob(out, 0.44, 1.1, -20.4, 1.05);

      // Director standing beside examiner
      const whoDir: Who = { i: 7, o: DIRECTOR, okey: "director" };
      out.places.push(person(cam, whoDir, 0.70, 1.1, -20.7, { side: false, mirror: false }, {
        expr: "stern", mode: "stand",
      }, { expr: "stern" }));
      blob(out, 0.70, 1.1, -20.7, 1.05);
      break;
    }

    // ---------------- Shot 4: Colossal Doors Bolted Shut
    case "bolted_doors": {
      // Colossal lock & padlock on portal
      out.fx.push({
        key: "fxDoorsPadlock",
        cw: 500, ch: 500,
        draw: (p) => fxLockCard(p),
        x: 0.15, y: 5.8, z: -21.65,
        w: 1.8, h: 1.8,
      });

      // Kid locked outside on steps clutching paper in dismay
      const who: Who = { i: 1, o: ADOLF_1907, okey: "adolf1907" };
      out.places.push(person(cam, who, -0.42, 2.4, -18.8, { side: false, mirror: false }, {
        expr: "nervous", mode: "stand", prop: "paper",
      }, { expr: "nervous" }));
      blob(out, -0.42, 2.4, -18.8, 1.0);
      break;
    }

    // ---------------- Shot 5: Homeless Shelters & Postcards
    case "homeless_postcards": {
      // Destitute Adolf sitting on bench selling postcards
      const who: Who = { i: 11, o: ADOLF_DESTITUTE, okey: "adolfDestitute" };
      out.places.push(person(cam, who, 32.8, 0.35, 33.5, { side: false, mirror: false }, {
        expr: "neutral", mode: "sit", prop: "postcard",
      }, { expr: "neutral" }));
      blob(out, 32.8, 0.0, 33.5, 0.9);

      // Postcard stand
      out.fx.push({
        key: "fxPostcardBoardStand",
        cw: 500, ch: 700,
        draw: (p) => fxPostcardCard(p),
        x: 32.1, y: 0.0, z: 33.0,
        w: 1.0, h: 1.4,
      });

      // Tourists strolling by
      const u = (t - 22.0) / 8.5;
      const whoGent: Who = { i: 12, o: VIENNESE_GENT, okey: "gent2" };
      out.places.push(person(cam, whoGent, 28.5, 0.0, 29.5 + 4.5 * u, { side: false, mirror: false }, {
        expr: "neutral", mode: "stroll", phase: (t * 1.4) % 1,
      }, { expr: "neutral" }));
      blob(out, 28.5, 0.0, 29.5 + 4.5 * u, 1.0);
      break;
    }

    // ---------------- Shot 6: WWI Trenches & Mustard Gas
    case "wwi_trenches": {
      // Bavarian infantryman in trench with rifle
      const whoSoldier: Who = { i: 14, o: SOLDIER_WWI, okey: "soldierWwi" };
      out.places.push(person(cam, whoSoldier, -90.0, 0.12, 31.0, { side: false, mirror: false }, {
        expr: "stern", mode: "stand",
      }, { expr: "stern" }));
      blob(out, -90.0, 0.12, 31.0, 1.0);

      // Mustard gas fog drifting across the trench
      out.fx.push({
        key: "fxGasSmokeFront",
        cw: 600, ch: 400,
        draw: (p) => fxGasSmokeCard(p, t),
        x: -89.8, y: 1.6, z: 28.5,
        w: 4.5, h: 3.0,
        soft: true,
      });
      break;
    }

    // ---------------- Shot 7: Hospital Bed with Eye Bandage
    case "hospital_bed": {
      // Hospital cot bed card
      out.fx.push({
        key: "fxHospitalBedWard",
        cw: 600, ch: 500,
        draw: (p) => fxHospitalBedCard(p),
        x: -90.0, y: 0.0, z: 70.8,
        w: 2.4, h: 2.0,
      });

      // Blinded soldier with white eye bandage sitting on bed, enraged
      const whoPatient: Who = { i: 15, o: PATIENT_BLINDED, okey: "patientBlinded" };
      out.places.push(person(cam, whoPatient, -90.0, 0.55, 70.8, { side: false, mirror: false }, {
        expr: "shock", mode: "sit", prop: "fist",
      }, { expr: "shock" }));
      blob(out, -90.0, 0.08, 70.8, 0.95);
      break;
    }

    // ---------------- Shot 8: Undercover Military Informant
    case "military_spy": {
      // Military Officer passing cash envelope
      const whoOfficer: Who = { i: 16, o: OFFICER_REICH, okey: "officerReich" };
      out.places.push(person(cam, whoOfficer, -25.5, 0.0, 24.8, { side: false, mirror: false }, {
        expr: "stern", mode: "stand", prop: "cash",
      }, { expr: "stern" }));
      blob(out, -25.5, 0.0, 24.8, 1.05);

      // Undercover informant taking notes
      const whoSpy: Who = { i: 17, o: INFORMANT_1919, okey: "informant1919" };
      out.places.push(person(cam, whoSpy, -24.9, 0.0, 24.8, { side: false, mirror: false }, {
        expr: "stern", mode: "stand", prop: "notebook",
      }, { expr: "stern" }));
      blob(out, -24.9, 0.0, 24.8, 1.0);
      break;
    }

    // ---------------- Shot 9: 1919 Munich Beer Hall (25 Men)
    case "beer_hall_interior": {
      // Munich Beer Hall DAP wooden banner on back wall
      out.fx.push({
        key: "fxBeerHallBannerTavern",
        cw: 600, ch: 300,
        draw: (p) => fxBeerHallBannerCard(p),
        x: 80.0, y: 4.2, z: -35.8,
        w: 4.5, h: 2.25,
      });

      // Spy notebook card in foreground
      out.fx.push({
        key: "fxSpyNotebookCardFg",
        cw: 400, ch: 500,
        draw: (p) => fxSpyNotebookCard(p),
        x: 79.0, y: 1.25, z: -16.5,
        w: 0.9, h: 1.12,
      });

      // Group of DAP men seated around tables drinking and arguing
      const daps: [number, number, number][] = [
        [78.5, -21.0, 20],
        [81.5, -21.0, 21],
        [78.0, -28.0, 22],
        [81.0, -28.0, 23],
        [79.5, -28.0, 24],
      ];
      daps.forEach(([dx, dz, seed], idx) => {
        const whoDap: Who = { i: seed, o: idx % 2 === 0 ? DAP_MEMBER : townsfolk(idx), okey: `dap${idx}` };
        out.places.push(person(cam, whoDap, dx, 0.65, dz, { side: false, mirror: false }, {
          expr: "stern", mode: "sit", prop: "beer", wave: Math.sin(t * 3 + idx),
        }, { expr: "stern" }));
        blob(out, dx, 0.1, dz, 0.9);
      });

      // Undercover informant sitting in back taking notes
      const whoSpy: Who = { i: 17, o: INFORMANT_1919, okey: "informant1919" };
      out.places.push(person(cam, whoSpy, 83.2, 0.65, -28.0, { side: false, mirror: false }, {
        expr: "stern", mode: "sit", prop: "notebook",
      }, { expr: "stern" }));
      blob(out, 83.2, 0.1, -28.0, 0.95);
      break;
    }

    // ---------------- Shot 10: Failed Painter Stands Up / Hypnotic Rage
    case "beer_hall_speech": {
      // Failed painter standing on table/chair in passionate orator pose
      const whoOrator: Who = { i: 18, o: ADOLF_1914, okey: "adolfOrator" };
      out.places.push(person(cam, whoOrator, 75.8, 1.25, -22.2, { side: false, mirror: false }, {
        expr: "stern", mode: "stand", prop: "orator", wave: 0.8,
      }, { expr: "stern" }, 1.1));
      blob(out, 75.8, 1.22, -22.2, 0.95);

      // Beer hall listeners captivated, staring at him
      const audience: [number, number, number][] = [
        [78.5, -22.0, 30],
        [80.5, -22.0, 31],
        [79.0, -20.0, 32],
      ];
      audience.forEach(([ax, az, seed], idx) => {
        const whoDap: Who = { i: seed, o: DAP_MEMBER, okey: `aud${idx}` };
        out.places.push(person(cam, whoDap, ax, 0.65, az, { side: false, mirror: false }, {
          expr: "shock", mode: "sit", prop: "beer",
        }, { expr: "shock" }));
        blob(out, ax, 0.1, az, 0.9);
      });
      break;
    }

    // ---------------- Shot 11: Party Takeover (Identity Concealed until Climax)
    case "party_takeover": {
      // DAP Munich Beer Hall Banner card hanging on timber wall
      out.fx.push({
        key: "fxBeerHallBannerTakeover",
        cw: 600, ch: 300,
        draw: (p) => fxBeerHallBannerCard(p),
        x: 80.0, y: 3.5, z: -24.5,
        w: 4.5, h: 2.25,
      });

      // Party leader standing proudly
      const whoLeader: Who = { i: 18, o: ADOLF_1914, okey: "adolfLeader" };
      out.places.push(person(cam, whoLeader, 80.0, 0.1, -21.0, { side: false, mirror: false }, {
        expr: "grin", mode: "stand", prop: "fist",
      }, { expr: "grin" }, 1.05));
      blob(out, 80.0, 0.1, -21.0, 1.0);

      // Cheering DAP committee members
      const whoDap1: Who = { i: 35, o: DAP_MEMBER, okey: "dapCommit1" };
      out.places.push(person(cam, whoDap1, 79.45, 0.1, -21.0, { side: false, mirror: false }, {
        expr: "grin", mode: "cheer", wave: Math.sin(t * 7),
      }, { expr: "grin" }));
      blob(out, 79.45, 0.1, -21.0, 0.95);

      const whoDap2: Who = { i: 36, o: townsfolk(2), okey: "dapCommit2" };
      out.places.push(person(cam, whoDap2, 80.55, 0.1, -21.0, { side: false, mirror: false }, {
        expr: "grin", mode: "cheer", wave: -Math.sin(t * 7),
      }, { expr: "grin" }));
      blob(out, 80.55, 0.1, -21.0, 0.95);
      break;
    }

    // ---------------- Shot 12: THE CLIMAX REVEAL: Adolf Hitler
    case "hitler_reveal": {
      // Colossal Swastika Flag Banner filling background
      out.fx.push({
        key: "fxSwastikaFlagClimax",
        cw: 600, ch: 900,
        draw: (p) => fxSwastikaFlagCard(p),
        x: 80.0, y: 5.5, z: 45.0,
        w: 6.0, h: 9.0,
      });

      // The revealed Adolf Hitler with iconic hair sweep & toothbrush mustache!
      const whoHitler: Who = { i: 99, o: HITLER_CLIMAX, okey: "hitlerClimax" };
      out.places.push(person(cam, whoHitler, 80.0, 0.9, 38.0, { side: false, mirror: false }, {
        expr: "stern", mode: "stand",
      }, { expr: "stern" }, 1.35));
      blob(out, 80.0, 0.9, 38.0, 1.25);
      break;
    }

    // ---------------- Shot 13: Ironic Loop Ending
    case "ironic_loop": {
      // Split Table Card: Rejected Portfolio vs Beer Hall Paycheck (fits in 9:16)
      out.fx.push({
        key: "fxLoopEndingCardCallback",
        cw: 600, ch: 600,
        draw: (p) => fxLoopEndingCard(p),
        x: 0.0, y: 1.6, z: -1.0,
        w: 1.0, h: 1.0,
      });
      break;
    }
  }

  return out;
};
