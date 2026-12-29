// Cast Staging, Billboards, and Canvas Pool for Speedy (From 10 Viewers to 50 Million) 🎮⚡
// High-resolution 2D cartoon characters on the NOINK layer,
// billboard orientation facing camera, expressive shot animations,
// 4-frame natural blinks, breathing micro-motion, and ground contact shadows.

import * as THREE from "three";
import {
  Pen,
  bodyFront,
  SPEEDY_TEEN,
  SPEEDY_KID,
  UNCLE_SLEEPY,
  DAD_DETROIT,
  drawDog,
  drawAthleteSilhouette,
  drawCounterCard,
  drawPlayButtonCard,
  drawGameIconsCard,
  drawTumbleweed,
  drawClipCard,
  drawMegaphoneScreen,
  drawAngryBubbles,
  drawRoadMapCard,
  drawFilmStripCard,
  drawBirthdayCakeCard,
  drawSplitFinale,
  fxContact,
  Expr,
} from "./toon";
import { NOINK } from "./ink";
import { cardShade, blobMaterial, CARD_K } from "./cardshade";
import { FPS, shotFor, clamp01, smooth } from "./story";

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

const CARD_GEO = new THREE.PlaneGeometry(1.6, 1.6);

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

// ---------------- Natural Blinking & Breathing ----------------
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
  const period = Math.round(FPS * (1.1 + hh(seed, 1) * 1.4)); // ~33 to ~75 frames
  const ph = (f + Math.round(hh(seed, 2) * period)) % period;
  if (ph >= 0 && ph < 4) return LID[ph];
  return 0;
};

export class Cast {
  private pool = new Pool();
  private root: THREE.Group;

  // Actors
  private speedy: Actor;
  private uncle: Actor;
  private dog1: Actor;
  private dog2: Actor;
  private dad: Actor;
  private ronaldo: Actor;

  // Prop / Effect Actors
  private card1: Actor;
  private card2: Actor;
  private card3: Actor;

  // Shadow Blobs
  private speedyBlob: BlobActor;
  private uncleBlob: BlobActor;
  private dog1Blob: BlobActor;
  private dog2Blob: BlobActor;
  private propBlob: BlobActor;

  constructor(root: THREE.Group) {
    this.root = root;

    this.speedy = new Actor(this.root);
    this.uncle = new Actor(this.root);
    this.dog1 = new Actor(this.root, CARD_GEO);
    this.dog2 = new Actor(this.root, CARD_GEO);
    this.dad = new Actor(this.root);
    this.ronaldo = new Actor(this.root, CARD_GEO);

    this.card1 = new Actor(this.root, CARD_GEO);
    this.card2 = new Actor(this.root, CARD_GEO);
    this.card3 = new Actor(this.root, CARD_GEO);

    this.speedyBlob = new BlobActor(this.root);
    this.uncleBlob = new BlobActor(this.root);
    this.dog1Blob = new BlobActor(this.root);
    this.dog2Blob = new BlobActor(this.root);
    this.propBlob = new BlobActor(this.root);
  }

  animate(f: number, cam: { pos: THREE.Vector3 }) {
    const shot = shotFor(f);
    const p = this.pool;

    // Reset visibility
    this.speedy.hide();
    this.uncle.hide();
    this.dog1.hide();
    this.dog2.hide();
    this.dad.hide();
    this.ronaldo.hide();
    this.card1.hide();
    this.card2.hide();
    this.card3.hide();
    this.speedyBlob.hide();
    this.uncleBlob.hide();
    this.dog1Blob.hide();
    this.dog2Blob.hide();
    this.propBlob.hide();

    // Breathing micro-motion
    const breath = 0.015 * Math.sin(f * 0.12);

    // Common contact shadow blob
    const reqBlob = p.req("blob_std", 128, 128, 1, (pen) =>
      fxContact(pen, "#281834")
    );

    switch (shot.id) {
      // -------------------------------------------------------------
      // S1: Cincinnati bedroom hook (desk, counter 10, Uncle asleep)
      // -------------------------------------------------------------
      case 1: {
        const lid = lidAt(f, 101, [30, 70]);
        const reqSpeedy = p.req(
          `speedy_s1_${Math.round(lid * 10)}_${f % 4}`,
          600,
          1000,
          1,
          (pen) => {
            bodyFront(pen, SPEEDY_TEEN, {
              expr: "grin",
              facing: 0,
              look: 0.12 * Math.sin(f * 0.16),
              mode: "sit",
              prop: "stream_desk",
              phase: f * 0.08,
              blink: lid,
            });
          }
        );
        // Speedy sits behind desk looking forward with micro-motion
        this.speedy.show([-0.05, 0.48 + breath, -0.28], reqSpeedy, 1.25, cam);
        this.speedyBlob.show([-0.05, 0.0, -0.28], reqBlob, 0.65, 0.45);

        // Uncle asleep in bed in left background with breathing bob
        const uncleBreath = 0.012 * Math.sin(f * 0.1);
        const reqUncle = p.req(`uncle_sleepy_${f % 4}`, 600, 1000, 1, (pen) => {
          bodyFront(pen, UNCLE_SLEEPY, {
            expr: "neutral",
            facing: -1,
            blink: 1,
            mode: "sit",
            phase: f * 0.05,
          });
        });
        this.uncle.show([-0.85, 0.42 + uncleBreath, -0.9], reqUncle, 1.0, cam);

        // Counter card "10" on desk with subtle hover motion - placed on left next to books
        const counterHover = 0.012 * Math.sin(f * 0.2);
        const reqCounter = p.req("counter_10", 600, 600, 1, (pen) =>
          drawCounterCard(pen, "10", true)
        );
        this.card1.show([-0.28, 1.0 + counterHover, 0.15], reqCounter, 0.58, cam);
        break;
      }

      // -------------------------------------------------------------
      // S2: Young Speedy sprinting down street, silly dogs chasing
      // -------------------------------------------------------------
      case 2: {
        const sm = smooth((f - shot.a) / (shot.b - shot.a));
        const runX = -3.5 + 7.0 * sm;
        const bob = Math.abs(Math.sin(f * 0.45)) * 0.08;
        // Natural quick blinks at explicit beats only during intense chase
        const lid = (f >= 150 && f < 154) || (f >= 230 && f < 234) ? 1 : 0;

        // Kid Speedy sprinting, looking back with grin and head micro-tilt
        const reqKid = p.req(
          `kid_sprint_${Math.round(lid * 10)}_${f % 4}`,
          600,
          1000,
          1,
          (pen) => {
            bodyFront(pen, SPEEDY_KID, {
              expr: "grin",
              facing: -1,
              look: -0.35 + 0.1 * Math.sin(f * 0.2),
              mode: "sprint",
              prop: "sprint",
              phase: f * 0.18,
              blink: lid,
            });
          }
        );
        this.speedy.show([runX + 0.12, 0.22 + bob, 0.2], reqKid, 0.85, cam);
        this.speedyBlob.show([runX + 0.12, 0.0, 0.2], reqBlob, 0.5, 0.35);

        // Dog 1 chasing (goofy golden hound with flapping ears & bouncing tongue)
        const dog1X = runX - 0.5;
        const dog1Bob = Math.abs(Math.sin(f * 0.55)) * 0.06;
        const reqDog1 = p.req(`dog1_${f % 6}`, 600, 600, 1, (pen) =>
          drawDog(pen, f * 0.35, true, "golden")
        );
        this.dog1.show([dog1X, 0.38 + dog1Bob, 0.1], reqDog1, 0.76, cam);
        this.dog1Blob.show([dog1X, 0.0, 0.1], reqBlob, 0.48, 0.32);

        // Dog 2 chasing slightly further back (silly shiba pup)
        const dog2X = runX - 0.98;
        const dog2Bob = Math.abs(Math.sin((f + 2) * 0.55)) * 0.06;
        const reqDog2 = p.req(`dog2_${f % 6}`, 600, 600, 1, (pen) =>
          drawDog(pen, (f + 3) * 0.35, true, "shiba")
        );
        this.dog2.show([dog2X, 0.4 + dog2Bob, -0.2], reqDog2, 0.72, cam);
        this.dog2Blob.show([dog2X, 0.0, -0.2], reqBlob, 0.44, 0.28);
        break;
      }

      // -------------------------------------------------------------
      // S3: At laptop, clicks play button, sparkles, game icons
      // -------------------------------------------------------------
      case 3: {
        const lid = lidAt(f, 103, [340, 390]);
        const reqKid = p.req(`kid_laptop_${Math.round(lid * 10)}_${f % 4}`, 600, 1000, 1, (pen) => {
          bodyFront(pen, SPEEDY_KID, {
            expr: "stern",
            facing: 0,
            look: 0.14 * Math.sin(f * 0.22),
            mode: "sit",
            prop: "laptop_click",
            phase: f * 0.16,
            blink: lid,
          });
        });
        this.speedy.show([0.0, 0.42 + breath, -0.28], reqKid, 1.1, cam);
        this.speedyBlob.show([0.0, 0.0, -0.28], reqBlob, 0.55, 0.4);

        // Play button pops with sparkles and subtle pulse
        const playPulse = 0.5 + 0.04 * Math.sin(f * 0.35);
        const reqPlay = p.req(`play_button_${f % 12}`, 600, 600, 1, (pen) =>
          drawPlayButtonCard(pen, true)
        );
        this.card1.show([-0.24, 1.15 + 0.015 * Math.sin(f * 0.3), 0.08], reqPlay, playPulse, cam);

        // Flickering game icons (basketball + battle game)
        const reqGames = p.req(`game_icons_${Math.floor(f / 6)}`, 600, 600, 1, (pen) =>
          drawGameIconsCard(pen, f * 0.15)
        );
        this.card2.show([0.24, 1.15 + 0.015 * Math.cos(f * 0.3), 0.08], reqGames, 0.5, cam);
        break;
      }

      // -------------------------------------------------------------
      // S4: Empty chat, counter 1, tumbleweed rolls past keyboard
      // -------------------------------------------------------------
      case 4: {
        const lid = lidAt(f, 104, [440]);
        const reqSpeedy = p.req(`speedy_s4_${Math.round(lid * 10)}_${f % 4}`, 600, 1000, 1, (pen) => {
          bodyFront(pen, SPEEDY_TEEN, {
            expr: "neutral",
            facing: 0,
            look: 0.1 * Math.sin(f * 0.18),
            mode: "sit",
            prop: "desk_play",
            phase: f * 0.12,
            blink: lid,
          });
        });
        this.speedy.show([0.0, 0.45 + breath, -0.28], reqSpeedy, 1.25, cam);
        this.speedyBlob.show([0.0, 0.0, -0.28], reqBlob, 0.65, 0.45);

        // Counter reading "1"
        const reqCounter1 = p.req("counter_1", 600, 600, 1, (pen) =>
          drawCounterCard(pen, "1", false)
        );
        this.card1.show([0.38, 1.0 + 0.01 * Math.sin(f * 0.2), 0.15], reqCounter1, 0.58, cam);

        // Tumbleweed rolling and hopping across desk from left to right
        const twProg = (f - shot.a) / (shot.b - shot.a);
        const twX = -0.55 + 1.1 * twProg;
        const twRot = twProg * Math.PI * 4;
        const twHop = Math.abs(Math.sin(twProg * Math.PI * 6)) * 0.06;
        const reqTw = p.req(`tumbleweed_${Math.floor(twProg * 20)}`, 600, 600, 1, (pen) =>
          drawTumbleweed(pen, twRot)
        );
        this.card2.show([twX, 0.88 + twHop, 0.15], reqTw, 0.38, cam);
        break;
      }

      // -------------------------------------------------------------
      // S5: Rage clip in giant megaphone screen, angry red bubbles
      // -------------------------------------------------------------
      case 5: {
        const lid = lidAt(f, 105, [520, 580]);
        // Speedy losing it over a game: shouting / screaming with rage tremor
        const rageVibe = 0.012 * Math.sin(f * 1.8);
        const reqSpeedy = p.req(`speedy_rage_${Math.round(lid * 10)}_${f % 4}`, 600, 1000, 1, (pen) => {
          bodyFront(pen, SPEEDY_TEEN, {
            expr: "shout",
            facing: 0,
            look: 0.1 * Math.sin(f * 0.3),
            mode: "sit",
            prop: "yell_rage",
            phase: f * 0.2,
            blink: lid,
          });
        });
        this.speedy.show([rageVibe, 0.45 + breath, -0.28], reqSpeedy, 1.25, cam);
        this.speedyBlob.show([0.0, 0.0, -0.28], reqBlob, 0.65, 0.45);

        // Floating clip card rising into megaphone
        const clipProg = clamp01((f - shot.a) / (shot.b - shot.a));
        const reqClip = p.req("clip_card", 600, 600, 1, (pen) =>
          drawClipCard(pen)
        );
        this.card1.show([-0.42, 1.25 + 0.35 * clipProg, 0.1], reqClip, 0.52, cam);

        // Megaphone screen structure
        const reqMega = p.req("megaphone_screen", 600, 600, 1, (pen) =>
          drawMegaphoneScreen(pen)
        );
        this.card2.show([0.38, 1.5, 0.0], reqMega, 0.65, cam);

        // Red angry speech bubbles pulsing around Speedy
        const bScale = 0.65 + 0.05 * Math.sin(f * 0.4);
        const reqBubbles = p.req(`bubbles_${f % 8}`, 600, 600, 1, (pen) =>
          drawAngryBubbles(pen, 4)
        );
        this.card3.show([0.15, 1.62, 0.15], reqBubbles, bScale, cam);
        break;
      }

      // -------------------------------------------------------------
      // S6: Packed bag, road map glide Cincinnati -> Detroit, Dad waves
      // -------------------------------------------------------------
      case 6: {
        const mapProg = smooth((f - shot.a) / (shot.b - shot.a));
        const lid = lidAt(f, 106, [660]);

        // Speedy with packed bag
        const reqSpeedy = p.req(`speedy_travel_${Math.round(lid * 10)}_${f % 4}`, 600, 1000, 1, (pen) => {
          bodyFront(pen, SPEEDY_TEEN, {
            expr: "smile",
            facing: 0,
            look: 0.15 * Math.sin(f * 0.18),
            mode: "stand",
            prop: "packed_bag",
            phase: f * 0.14,
            blink: lid,
          });
        });
        const curX = -1.0 + 2.0 * mapProg;

        // Cincinnati -> Detroit road map card centered with camera glide
        const reqMap = p.req(`roadmap_${Math.round(mapProg * 30)}`, 600, 600, 1, (pen) =>
          drawRoadMapCard(pen, mapProg)
        );
        this.card1.show([curX, 1.15, -0.2], reqMap, 0.82, cam);

        // Speedy with packed bag walking beside the map
        this.speedy.show([curX + 0.32, 0.2 + breath, 0.2], reqSpeedy, 0.75, cam);
        this.speedyBlob.show([curX + 0.32, 0.0, 0.2], reqBlob, 0.48, 0.32);

        // Taller adult (Dad) waving at new Detroit door at end
        if (mapProg > 0.4) {
          const dadLid = lidAt(f, 107);
          const reqDad = p.req(`dad_wave_${Math.round(dadLid * 10)}_${f % 4}`, 600, 1000, 1, (pen) => {
            bodyFront(pen, DAD_DETROIT, {
              expr: "smile",
              facing: 0,
              look: -0.15 * Math.sin(f * 0.2),
              mode: "stand",
              phase: f * 0.25,
              blink: dadLid,
            });
          });
          this.dad.show([0.38, 0.2 + 0.01 * Math.sin(f * 0.15), 0.1], reqDad, 0.82, cam);
          this.propBlob.show([0.38, 0.0, 0.1], reqBlob, 0.52, 0.34);
        }
        break;
      }

      // -------------------------------------------------------------
      // S7: Detroit bedroom, PS camera, uncle asleep, counter 10.
      // Lines 10-12: Line 12 "Ten." freezes at frame 954 for 1.45s!
      // -------------------------------------------------------------
      case 7: {
        const isTenBeat = f >= 954;
        const lid = isTenBeat ? 0 : lidAt(f, 108, [780, 860]);

        // During "Ten." hold: freeze counter and Speedy stares right at camera
        const expr: Expr = isTenBeat ? "neutral" : "stern";
        const reqSpeedy = p.req(`speedy_detroit_${expr}_${Math.round(lid * 10)}_${isTenBeat ? 0 : f % 4}`, 600, 1000, 1, (pen) => {
          bodyFront(pen, SPEEDY_TEEN, {
            expr,
            facing: 0,
            look: isTenBeat ? 0 : 0.12 * Math.sin(f * 0.18),
            mode: "sit",
            prop: "setup_camera",
            phase: isTenBeat ? 0 : f * 0.14,
            blink: lid,
          });
        });
        const breatheSpeedy = isTenBeat ? 0 : breath;
        this.speedy.show([-0.05, 0.45 + breatheSpeedy, -0.28], reqSpeedy, 1.25, cam);
        this.speedyBlob.show([-0.05, 0.0, -0.28], reqBlob, 0.65, 0.45);

        // Uncle asleep in his bed in Detroit bedroom with breathing bob
        const uncleBreath7 = 0.012 * Math.sin(f * 0.1);
        const reqUncle = p.req(`uncle_sleepy2_${f % 4}`, 600, 1000, 1, (pen) => {
          bodyFront(pen, UNCLE_SLEEPY, {
            expr: "neutral",
            facing: -1,
            blink: 1,
            mode: "sit",
            phase: f * 0.05,
          });
        });
        this.uncle.show([-1.05, 0.40 + uncleBreath7, -0.95], reqUncle, 0.95, cam);

        // Counter locked at "10"
        const reqCounter10 = p.req("counter_10_freeze", 600, 600, 1, (pen) =>
          drawCounterCard(pen, "10", true)
        );
        this.card1.show([0.38, 1.0, 0.15], reqCounter10, 0.58, cam);
        break;
      }

      // -------------------------------------------------------------
      // S8: Long film strip, scissors snip glowing 15-second slice
      // -------------------------------------------------------------
      case 8: {
        const snipProg = clamp01((f - shot.a) / (shot.b - shot.a));
        const lid = lidAt(f, 109, [1070, 1150]);

        const reqSpeedy = p.req(`speedy_snip_${Math.round(lid * 10)}_${f % 4}`, 600, 1000, 1, (pen) => {
          bodyFront(pen, SPEEDY_TEEN, {
            expr: "smirk",
            facing: 0,
            look: 0.15 * Math.sin(f * 0.2),
            mode: "stand",
            phase: f * 0.1,
            blink: lid,
          });
        });
        this.speedy.show([-0.28, 0.2 + breath, 0.2], reqSpeedy, 0.75, cam);
        this.speedyBlob.show([-0.28, 0.0, 0.2], reqBlob, 0.48, 0.32);

        // Film strip card with glowing 15s slice cut out
        const slicePulse = 0.75 + 0.03 * Math.sin(f * 0.35);
        const reqFilm = p.req(`film_strip_${Math.round(snipProg * 25)}`, 600, 600, 1, (pen) =>
          drawFilmStripCard(pen, snipProg)
        );
        this.card1.show([0.26, 1.12, 0.1], reqFilm, slicePulse, cam);
        break;
      }

      // -------------------------------------------------------------
      // S9: Wave of phones rippling across countries, movie poster
      // -------------------------------------------------------------
      case 9: {
        const lid = lidAt(f, 110, [1250, 1310]);
        const reqSpeedy = p.req(`speedy_ripple_${Math.round(lid * 10)}_${f % 4}`, 600, 1000, 1, (pen) => {
          bodyFront(pen, SPEEDY_TEEN, {
            expr: "grin",
            facing: 0,
            look: 0.25 * Math.sin(f * 0.25),
            mode: "stand",
            prop: "ride_bar",
            phase: f * 0.12,
            blink: lid,
          });
        });
        this.speedy.show([0.0, 0.2 + breath, 0.2], reqSpeedy, 0.78, cam);
        this.speedyBlob.show([0.0, 0.0, 0.2], reqBlob, 0.52, 0.35);

        // Cascading glowing phone clips
        const reqClip = p.req("clip_card_s9", 600, 600, 1, (pen) =>
          drawClipCard(pen)
        );
        for (let i = -2; i <= 2; i++) {
          const phY = 1.15 + 0.18 * Math.sin((f + i * 15) * 0.15);
          if (i === -1) this.card1.show([-0.36, phY, 0.1], reqClip, 0.45, cam);
          if (i === 1) this.card2.show([0.36, phY, 0.1], reqClip, 0.45, cam);
        }
        break;
      }

      // -------------------------------------------------------------
      // S10: Giant bar chart (100K -> 1M -> 10M), Speedy surfing tops
      // -------------------------------------------------------------
      case 10: {
        const prog10 = clamp01((f - shot.a) / (shot.b - shot.a));
        const lid = lidAt(f, 111, [1420, 1490]);
        const s1 = Math.min(1.0, prog10 * 1.5);
        const s2 = Math.min(1.0, Math.max(0, (prog10 - 0.25) * 1.5));
        const s3 = Math.min(1.0, Math.max(0, (prog10 - 0.5) * 1.6));

        // Speedy surfing on top of rising tower (aligned with build.ts bar coords)
        let targetX = -0.45;
        let targetY = 0.65 * s1;
        let countText = "100K";
        if (prog10 > 0.35 && prog10 <= 0.7) {
          targetX = 0.0;
          targetY = 1.25 * s2;
          countText = "1M";
        } else if (prog10 > 0.7) {
          targetX = 0.45;
          targetY = 1.95 * s3;
          countText = "10M";
        }

        const reqSpeedy = p.req(`speedy_chart_${Math.round(lid * 10)}_${f % 4}`, 600, 1000, 1, (pen) => {
          bodyFront(pen, SPEEDY_TEEN, {
            expr: "shout",
            facing: 0,
            look: 0.15 * Math.sin(f * 0.3),
            mode: "stand",
            prop: "ride_bar",
            phase: f * 0.2,
            blink: lid,
          });
        });
        this.speedy.show([targetX, targetY + breath, 0.0], reqSpeedy, 0.72, cam);
        this.speedyBlob.show([targetX, targetY, 0.0], reqBlob, 0.45, 0.32);

        // Counter billboard plaque floating above Speedy like an achievement unlock
        const plaquePulse = 0.45 + 0.03 * Math.sin(f * 0.4);
        const reqPlaque = p.req(`counter_${countText}`, 600, 600, 1, (pen) =>
          drawCounterCard(pen, countText, true)
        );
        this.card1.show([targetX, targetY + 1.62, 0.1], reqPlaque, plaquePulse, cam);
        break;
      }

      // -------------------------------------------------------------
      // S11: Stadium tunnel, Cristiano Ronaldo silhouette, jaw drops
      // -------------------------------------------------------------
      case 11: {
        const lid = lidAt(f, 112);
        const jumpY = Math.abs(Math.sin((f - shot.a) * 0.4)) * 0.14;

        // Speedy shocked, jaw drops, jumps up and down
        const reqSpeedy = p.req(`speedy_cr7_${Math.round(lid * 10)}_${f % 4}`, 600, 1000, 1, (pen) => {
          bodyFront(pen, SPEEDY_TEEN, {
            expr: "shock",
            facing: 0,
            look: -0.3 + 0.08 * Math.sin(f * 0.3),
            mode: "stand",
            prop: "gasps_frozen",
            phase: f * 0.22,
            blink: lid,
          });
        });
        this.speedy.show([0.22, 0.2 + jumpY, 0.2], reqSpeedy, 0.75, cam);
        this.speedyBlob.show([0.22, 0.0, 0.2], reqBlob, 0.48, 0.32);

        // Cristiano Ronaldo tall glowing silhouette with #7 pulsing
        const rPulse = 1.05 + 0.03 * Math.sin(f * 0.25);
        const reqRonaldo = p.req("ronaldo_silhouette", 600, 600, 1, (pen) =>
          drawAthleteSilhouette(pen)
        );
        this.ronaldo.show([-0.25, 0.35, -0.2], reqRonaldo, rPulse, cam);
        this.propBlob.show([-0.25, 0.0, -0.2], reqBlob, 0.55, 0.38);
        break;
      }

      // -------------------------------------------------------------
      // S12: World tour, Indonesia 1M stream, viewer avatar sky
      // -------------------------------------------------------------
      case 12: {
        const lid = lidAt(f, 113, [1660, 1740]);
        const leap = Math.abs(Math.sin(f * 0.28)) * 0.18;

        // Speedy leaping from place to place on globe
        const reqSpeedy = p.req(`speedy_tour_${Math.round(lid * 10)}_${f % 4}`, 600, 1000, 1, (pen) => {
          bodyFront(pen, SPEEDY_TEEN, {
            expr: "smile",
            facing: 0,
            look: 0.15 * Math.sin(f * 0.2),
            mode: "jump",
            prop: "jump_joy",
            phase: f * 0.18,
            blink: lid,
          });
        });
        this.speedy.show([0.0, 0.35 + leap, 0.35], reqSpeedy, 0.72, cam);
        this.speedyBlob.show([0.0, 0.35, 0.35], reqBlob, 0.45, 0.3);

        // Counter ticks to 1M in the sky with pulse
        const c1MPulse = 0.44 + 0.03 * Math.sin(f * 0.35);
        const reqCounter1M = p.req("counter_1M_indo", 600, 600, 1, (pen) =>
          drawCounterCard(pen, "1M", true)
        );
        this.card1.show([0.0, 2.1, 0.35], reqCounter1M, c1MPulse, cam);
        break;
      }

      // -------------------------------------------------------------
      // S13: Nigeria 21st birthday cake, blow candles, 50M counter
      // -------------------------------------------------------------
      case 13: {
        const prog13 = (f - shot.a) / (shot.b - shot.a);
        const blown = prog13 > 0.4;
        const lid = lidAt(f, 114, [1890]);

        // Speedy blows candles, smiles with pride
        const expr: Expr = blown ? "grin" : "smile";
        const reqSpeedy = p.req(`speedy_bday_${expr}_${Math.round(lid * 10)}_${f % 4}`, 600, 1000, 1, (pen) => {
          bodyFront(pen, SPEEDY_TEEN, {
            expr,
            facing: 0,
            look: -0.1 + 0.1 * Math.sin(f * 0.18),
            mode: "stand",
            prop: "blow_candles",
            phase: f * 0.14,
            blink: lid,
          });
        });
        this.speedy.show([-0.28, 0.2 + breath, 0.2], reqSpeedy, 0.75, cam);
        this.speedyBlob.show([-0.28, 0.0, 0.2], reqBlob, 0.48, 0.32);

        // Birthday cake with 21 candles sitting on table
        const reqCake = p.req(`cake_${blown}_${f % 8}`, 600, 600, 1, (pen) =>
          drawBirthdayCakeCard(pen, blown)
        );
        this.card1.show([0.0, 1.15, 0.1], reqCake, 0.75, cam);

        // Counter rolling to 50M with celebration pulse
        const c50MPulse = 0.52 + 0.04 * Math.sin(f * 0.4);
        const reqCounter50M = p.req("counter_50M", 600, 600, 1, (pen) =>
          drawCounterCard(pen, "50M", true)
        );
        this.card2.show([0.34, 1.45, 0.1], reqCounter50M, c50MPulse, cam);
        break;
      }

      // -------------------------------------------------------------
      // S14: Finale split frame: 10 viewers bedroom vs 50M stadium!
      // -------------------------------------------------------------
      case 14: {
        const prog14 = clamp01((f - shot.a) / (shot.b - shot.a));
        const lid = lidAt(f, 115);
        const joyJump = Math.abs(Math.sin((f - shot.a) * 0.35)) * 0.2;

        // Speedy bursts out of tiny room into crowd side, jumping with joy!
        const reqSpeedy = p.req(`speedy_finale_${Math.round(lid * 10)}_${f % 4}`, 600, 1000, 1, (pen) => {
          bodyFront(pen, SPEEDY_TEEN, {
            expr: "shout",
            facing: 0,
            look: 0.15 * Math.sin(f * 0.3),
            mode: "jump",
            prop: "jump_joy",
            phase: f * 0.25,
            blink: lid,
          });
        });
        this.speedy.show([0.0, 0.15 + joyJump, 0.2], reqSpeedy, 0.75, cam);
        this.speedyBlob.show([0.0, 0.0, 0.2], reqBlob, 0.48, 0.32);

        // Split finale background graphic & 50M banner
        const reqSplit = p.req(`split_finale_${Math.round(prog14 * 20)}`, 600, 600, 1, (pen) =>
          drawSplitFinale(pen, prog14)
        );
        this.card1.show([0.0, 1.2, -0.2], reqSplit, 1.4, cam);

        // Left bedroom counter "10" - positioned clearly on left side
        const reqCounter10 = p.req("counter_10_finale", 600, 600, 1, (pen) =>
          drawCounterCard(pen, "10", false)
        );
        this.card2.show([-0.46, 1.62, 0.0], reqCounter10, 0.48, cam);

        // Right stadium huge glowing "50M" with pulse - positioned clearly on right side
        const cFinalePulse = 0.54 + 0.04 * Math.sin(f * 0.4);
        const reqCounter50M = p.req("counter_50M_finale", 600, 600, 1, (pen) =>
          drawCounterCard(pen, "50M", true)
        );
        this.card3.show([0.46, 1.62, 0.0], reqCounter50M, cFinalePulse, cam);
        break;
      }
    }

    // Flush pool and update textures
    p.flush();
    this.speedy.bind();
    this.uncle.bind();
    this.dog1.bind();
    this.dog2.bind();
    this.dad.bind();
    this.ronaldo.bind();
    this.card1.bind();
    this.card2.bind();
    this.card3.bind();
    this.speedyBlob.bind();
    this.uncleBlob.bind();
    this.dog1Blob.bind();
    this.dog2Blob.bind();
    this.propBlob.bind();
  }
}
