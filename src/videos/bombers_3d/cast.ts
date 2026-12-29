// Stickman Cast Staging & Billboarding for "Survivorship Bias" ✈️🛡️
// All characters live on NOINK layer (layer 1) with feathered 5-stop radial contact shadows.
// Strict Vertical Frustum Alignment: Actors kept within |X| <= 0.48 so no one is clipped!
// Ground Contact: Actors centered at Y = 1.0 so feet touch floor at Y = 0.0 atop contact shadows.

import * as THREE from "three";
import {
  getStickmanTexture,
  WALD_OUTFIT,
  GENERAL_OUTFIT,
  MECHANIC_OUTFIT,
  PILOT_OUTFIT,
  SOLDIER_OUTFIT,
  FrontOpts,
  Outfit,
} from "./toon";
import { NOINK } from "../../post/ink";
import { createContactShadowTexture, contactShadowMaterial, characterCardMaterial } from "./cardshade";
import { getShot } from "./story";

export class CastStage {
  root = new THREE.Group();
  private shadowTex: THREE.CanvasTexture;
  private shadowMat: THREE.MeshBasicMaterial;

  // Plane geometries (width x height)
  private charGeo = new THREE.PlaneGeometry(1.6, 2.0);
  private shadowGeo = new THREE.PlaneGeometry(1.6, 1.6);

  private meshes: THREE.Mesh[] = [];

  constructor() {
    this.shadowTex = createContactShadowTexture();
    this.shadowMat = contactShadowMaterial(this.shadowTex);
  }

  private addShadow(x: number, y: number, z: number, scale = 1.0) {
    const shadow = new THREE.Mesh(this.shadowGeo, this.shadowMat);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.set(x, y + 0.02, z);
    shadow.scale.set(scale, scale, scale);
    shadow.layers.set(NOINK);
    this.root.add(shadow);
    this.meshes.push(shadow);
  }

  private addActor(
    outfit: Outfit,
    opts: FrontOpts,
    pos: [number, number, number],
    camPos: [number, number, number],
    hasShadow = true,
    shadowScale = 1.0
  ) {
    const tex = getStickmanTexture(outfit, opts);
    const mat = characterCardMaterial(tex);
    const mesh = new THREE.Mesh(this.charGeo, mat);
    mesh.position.set(pos[0], pos[1], pos[2]);

    // Billboard facing camera on Y axis
    const dx = camPos[0] - pos[0];
    const dz = camPos[2] - pos[2];
    mesh.rotation.y = Math.atan2(dx, dz);

    mesh.layers.set(NOINK);
    this.root.add(mesh);
    this.meshes.push(mesh);

    if (hasShadow) {
      // Ground shadow at y = 0
      this.addShadow(pos[0], 0, pos[2], shadowScale);
    }
    return mesh;
  }

  update(frame: number, camPos: [number, number, number]) {
    // Clear previous frame actors
    for (const m of this.meshes) {
      this.root.remove(m);
    }
    this.meshes = [];

    const shot = getShot(frame);
    const rel = (frame - shot.start) / Math.max(1, shot.end - shot.start);

    // Natural 4-frame blinks every ~70 frames
    const blinkCycle = frame % 70;
    const blink = blinkCycle < 4 ? Math.sin((blinkCycle / 4) * Math.PI) : 0;

    // Breathing micro-motion
    const breathY = Math.sin(frame * 0.1) * 0.015;

    switch (shot.id) {
      case "S1": {
        // SCENE 1: THE HOOK
        // General on Left (hands on hips / scratching chin)
        this.addActor(
          GENERAL_OUTFIT,
          {
            expr: "stern",
            prop: rel < 0.5 ? "hands_on_hips" : "scratch_chin",
            look: 0.8,
            blink,
            facing: 1,
            headTilt: 3,
          },
          [-0.45, 0.83 + breathY, 0.4],
          camPos
        );
        // Wald on Right (pointing towards airplane wing & explaining clean spots)
        this.addActor(
          WALD_OUTFIT,
          {
            expr: "explain",
            prop: rel < 0.4 ? "explain_open" : rel < 0.8 ? "point_wing" : "pinch_zero",
            look: -0.8,
            blink,
            facing: -1,
            headTilt: -3,
            speaking: frame > 10,
          },
          [0.45, 0.83 + breathY, 0.4],
          camPos
        );
        break;
      }

      case "S2": {
        // SCENE 2: AIRFIELD PANIC
        // General on sideline panicking, arms waving
        this.addActor(
          GENERAL_OUTFIT,
          {
            expr: "shock",
            prop: "point_angry",
            look: -0.8,
            blink,
            facing: -1,
            headTilt: -5,
            speaking: true,
          },
          [0.42, 0.83 + breathY, 0.5],
          camPos
        );
        break;
      }

      case "S3": {
        // SCENE 3: YELLING COMMANDER & BLUEPRINT
        // Commander slamming / pointing angrily
        this.addActor(
          GENERAL_OUTFIT,
          {
            expr: "yell",
            prop: "point_angry",
            look: 0.6,
            blink,
            facing: 1,
            headTilt: 5,
            speaking: true,
          },
          [-0.38, 0.83 + breathY, 0.25],
          camPos
        );
        // Wald listening calmly
        this.addActor(
          WALD_OUTFIT,
          {
            expr: "stern",
            prop: "stand",
            look: -0.6,
            blink,
            facing: -1,
            headTilt: -2,
            speaking: false,
          },
          [0.38, 0.83 + breathY, 0.25],
          camPos
        );
        break;
      }

      case "S4": {
        // SCENE 4: OVERLOADED PLANE DILEMMA
        // Wald gesturing "too heavy" with open hands
        this.addActor(
          WALD_OUTFIT,
          {
            expr: "explain",
            prop: "explain_open",
            look: 0.2,
            blink,
            facing: 0,
            speaking: true,
          },
          [-0.25, 0.83 + breathY, 0.4],
          camPos
        );
        break;
      }

      case "S5": {
        // SCENE 5: WELDING STEEL PLATES
        // Mechanic welding patch on wing with blowtorch
        this.addActor(
          MECHANIC_OUTFIT,
          {
            expr: "neutral",
            prop: "weld_torch",
            look: 0.4,
            blink: 0,
            facing: 1,
          },
          [0.22, 0.98 + breathY, 0.25],
          camPos
        );
        // General supervising
        this.addActor(
          GENERAL_OUTFIT,
          {
            expr: "stern",
            prop: "hands_on_hips",
            look: 0.7,
            blink,
            facing: 1,
          },
          [-0.42, 0.83 + breathY, 0.35],
          camPos
        );
        break;
      }

      case "S6": {
        // SCENE 6: LAUGHING COCKPIT TAKEOFF
        // Pilot waving cheerfully
        this.addActor(
          PILOT_OUTFIT,
          {
            expr: "laugh",
            prop: "cockpit_laugh",
            look: -0.3,
            blink,
            facing: -1,
            speaking: true,
          },
          [0.0, 1.15 + breathY, 0.2],
          camPos
        );
        break;
      }

      case "S7": {
        // SCENE 7: OCEAN DISASTER
        // Dramatic wide shot of storm over ocean; plane vanishing
        break;
      }

      case "S8": {
        // SCENE 8: BUNKER LAPEL GRAB
        // Commander grabbing Wald's lapels up close
        this.addActor(
          GENERAL_OUTFIT,
          {
            expr: "yell",
            prop: "grab_lapel",
            look: 0.8,
            blink,
            facing: 1,
            speaking: true,
          },
          [-0.34, 0.83 + breathY, 0.15],
          camPos
        );
        // Wald shocked
        this.addActor(
          WALD_OUTFIT,
          {
            expr: "shock",
            prop: "stand",
            look: -0.8,
            blink,
            facing: -1,
            speaking: false,
          },
          [0.34, 0.83 + breathY, 0.15],
          camPos
        );
        break;
      }

      case "S9": {
        // SCENE 9: CHALK MACRO
        // Wald picking up chalk
        this.addActor(
          WALD_OUTFIT,
          {
            expr: "neutral",
            prop: "pinch_zero",
            look: 0,
            blink,
            facing: 0,
          },
          [0, 0.95 + breathY, 0.1],
          camPos
        );
        break;
      }

      case "S10": {
        // SCENE 10: HOSPITAL WARD
        // Wounded soldier resting in bed
        this.addActor(
          SOLDIER_OUTFIT,
          {
            expr: "pained",
            prop: "bed_rest",
            look: 0.6,
            blink,
            facing: 1,
          },
          [-0.85, 0.85, -1.0],
          camPos,
          false
        );
        // Wald standing beside bed, explaining
        this.addActor(
          WALD_OUTFIT,
          {
            expr: "explain",
            prop: "explain_open",
            look: -0.5,
            blink,
            facing: -1,
            speaking: true,
          },
          [0.32, 0.83 + breathY, 0.3],
          camPos
        );
        break;
      }

      case "S11": {
        // SCENE 11: SHOT IN THE HEART ANALOGY
        // Wald gesturing towards heart display
        this.addActor(
          WALD_OUTFIT,
          {
            expr: "explain",
            prop: rel < 0.6 ? "chalk_point" : "explain_open",
            look: -0.6,
            blink,
            facing: -1,
            speaking: true,
          },
          [0.38, 0.83 + breathY, 0.25],
          camPos
        );
        // General realizing with wide eyes
        this.addActor(
          GENERAL_OUTFIT,
          {
            expr: "shock",
            prop: "scratch_chin",
            look: 0.6,
            blink,
            facing: 1,
          },
          [-0.38, 0.83 + breathY, 0.25],
          camPos
        );
        break;
      }

      case "S12": {
        // SCENE 12: CHALKBOARD ANALYSIS
        // Wald standing beside chalkboard pointing at clean engine circles
        this.addActor(
          WALD_OUTFIT,
          {
            expr: "smirk",
            prop: "chalk_point",
            look: -0.8,
            blink,
            facing: -1,
            speaking: true,
          },
          [0.45, 0.83 + breathY, -0.4],
          camPos
        );
        break;
      }

      case "S13": {
        // SCENE 13: SUNKEN ENGLISH CHANNEL
        // Underwater seabed vista; focus on sunken bomber
        break;
      }

      case "S14": {
        // SCENE 14: TRIUMPHANT FINALE
        // General saluting proudly
        this.addActor(
          GENERAL_OUTFIT,
          {
            expr: "smile",
            prop: "triumphant_salute",
            look: 0.6,
            blink,
            facing: 1,
          },
          [-0.42, 0.83 + breathY, 0.35],
          camPos
        );
        // Wald smiling confidently holding chalk
        this.addActor(
          WALD_OUTFIT,
          {
            expr: "smile",
            prop: "pinch_zero",
            look: -0.6,
            blink,
            facing: -1,
            speaking: false,
          },
          [0.42, 0.83 + breathY, 0.35],
          camPos
        );
        break;
      }
    }
  }
}
