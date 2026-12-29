// Cast Manager for The Pig War of 1859 🥔🐖⚔️
// Instantiates and animates 2.5D billboard characters with contact shadows,
// deterministic breathing, natural 4-frame blinks, talking lip-sync mouth flaps, and head gestures.

import * as THREE from "three";
import {
  getCharacterTexture,
  CharacterType,
  CharacterExpression,
  CharacterProp,
  CharacterGesture,
} from "./toon";
import { cardShade } from "./cardshade";
import { shotFor } from "./story";
import { NOINK } from "../../post";
import wordsData from "../../../public/audio/pigwar_words.json";

export type ActorDef = {
  id: string;
  type: CharacterType;
  pos: [number, number, number];
  rotY?: number;
  scale?: number;
  expression?: CharacterExpression;
  prop?: CharacterProp;
  gesture?: CharacterGesture;
  speaking?: boolean;
  chewing?: boolean;
  seasick?: boolean;
  marching?: boolean;
};

// Procedural ground contact shadow texture (soft feathered radial gradient)
let contactShadowTex: THREE.CanvasTexture | null = null;
export const getContactShadowTexture = (): THREE.CanvasTexture => {
  if (!contactShadowTex) {
    const cv = document.createElement("canvas");
    cv.width = 128;
    cv.height = 128;
    const g = cv.getContext("2d")!;
    const rad = g.createRadialGradient(64, 64, 0, 64, 64, 60);
    rad.addColorStop(0, "rgba(24, 16, 32, 0.55)");
    rad.addColorStop(0.5, "rgba(24, 16, 32, 0.25)");
    rad.addColorStop(1, "rgba(24, 16, 32, 0.0)");
    g.fillStyle = rad;
    g.fillRect(0, 0, 128, 128);
    contactShadowTex = new THREE.CanvasTexture(cv);
    contactShadowTex.colorSpace = THREE.SRGBColorSpace;
  }
  return contactShadowTex;
};

export class Cast {
  public group = new THREE.Group();
  private actorMeshes = new Map<
    string,
    {
      root: THREE.Group;
      card: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshLambertMaterial>;
      shadow: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
    }
  >();

  constructor() {
    this.group.name = "CastGroup";
    this.group.layers.set(NOINK);
  }

  /** Update character billboard meshes for the given frame */
  public update(frame: number, camera: THREE.Camera) {
    const shot = shotFor(frame);
    const actors = this.getActorsForShot(shot.id, frame);

    // Track active actor IDs
    const activeIds = new Set<string>();

    for (const act of actors) {
      activeIds.add(act.id);
      let entry = this.actorMeshes.get(act.id);

      if (!entry) {
        const root = new THREE.Group();
        root.name = `Actor_${act.id}`;
        root.layers.set(NOINK);

        // Contact shadow on ground plane
        const shadowGeo = new THREE.PlaneGeometry(1.2, 0.65);
        shadowGeo.rotateX(-Math.PI / 2);
        const shadowMat = new THREE.MeshBasicMaterial({
          map: getContactShadowTexture(),
          transparent: true,
          depthWrite: false,
        });
        const shadow = new THREE.Mesh(shadowGeo, shadowMat);
        shadow.position.y = 0.005;
        shadow.layers.set(NOINK);
        root.add(shadow);

        // Character billboard card
        const cardGeo = new THREE.PlaneGeometry(1.4, 2.1);
        cardGeo.translate(0, 1.05, 0); // pivot at feet
        const cardMat = cardShade(
          new THREE.MeshLambertMaterial({
            transparent: true,
            alphaTest: 0.05,
            side: THREE.DoubleSide,
          })
        );
        const card = new THREE.Mesh(cardGeo, cardMat);
        // Universal Visual Rule 5: Offset card vertically so feet/hooves (Y=680 in 768px texture) touch Y=0 ground exactly
        card.position.y = -0.2406;
        card.castShadow = false; // feathered ground oval handles contact shadow cleanly
        card.layers.set(NOINK);
        card.customDepthMaterial = new THREE.MeshDepthMaterial({
          depthPacking: THREE.RGBADepthPacking,
          alphaTest: 0.5,
          side: THREE.DoubleSide,
        });
        root.add(card);

        this.group.add(root);
        entry = { root, card, shadow };
        this.actorMeshes.set(act.id, entry);
      }

      entry.root.visible = true;

      // Contact shadow and grounding control
      if (act.type === "pig") {
        // Firmly grounded pig with soft feathered radial shadow
        entry.shadow.scale.set(1.45, 1.25, 1.0);
        entry.shadow.visible = true;
      } else if (act.type === "angel_pig") {
        // Angel pig floats gracefully in the heavens
        entry.shadow.visible = false;
      } else {
        entry.shadow.scale.set(1.0, 1.0, 1.0);
        entry.shadow.visible = true;
      }

      // Marching bobbing & position
      const idHash = (act.id.charCodeAt(0) * 17 + act.id.length * 11) % 37;
      const marchBob = act.marching ? Math.abs(Math.sin((frame + idHash * 5) * 0.28)) * 0.05 : 0;
      entry.root.position.set(act.pos[0], act.pos[1] + marchBob, act.pos[2]);

      const sc = act.scale ?? 1.0;
      entry.root.scale.set(sc, sc, sc);

      // Deterministic breathing micro-motion (~2s cycle) with organic squash & stretch
      const breath = Math.sin((frame / 30) * Math.PI * 1.5) * 0.012;
      entry.card.scale.set(1.0 - breath * 0.3, 1.0 + breath, 1.0);

      // Natural 4-frame blink cycle
      const blink = (frame + (act.id.charCodeAt(0) * 17) % 60) % 95 >= 42 &&
                    (frame + (act.id.charCodeAt(0) * 17) % 60) % 95 <= 45;

      // Dynamic talking mouth flap, eyebrow accents, head tilt, and hand gestures
      let mouthOpen = 0;
      let browLift = 0;
      let talkNod = 0;
      let talkTilt = 0;
      let gesture: CharacterGesture = act.gesture ?? "none";

      if (act.speaking) {
        // Find if any word is active at the current timestamp
        const timeSec = frame / 30;
        const activeWord = wordsData.find((w: any) => timeSec >= w.start && timeSec <= w.end);
        if (activeWord) {
          // Dynamic syllable flap at 8-10 Hz
          const flap = Math.abs(Math.sin(frame * 0.85));
          mouthOpen = 0.25 + flap * 0.75;
          browLift = Math.sin(frame * 0.4) * 0.35;
          talkNod = Math.sin(frame * 0.85) * 0.025;
          talkTilt = Math.sin(frame * 0.42) * 0.02;

          // Living conversational hand gestures when speaking without locked props
          if (!act.prop || act.prop === "none") {
            if (act.expression === "rage") {
              gesture = ((frame + idHash) % 40 < 20) ? "point" : "palm";
            } else if (act.expression === "scheming" || act.expression === "focused") {
              gesture = "chin";
            } else if (act.expression === "shocked" || act.expression === "scared") {
              gesture = "shrug";
            } else {
              const cycle = Math.floor(((frame + idHash) / 45) % 2);
              gesture = cycle === 0 ? "palm" : "point";
            }
          }
        } else {
          // Clean shut during word pauses
          mouthOpen = 0;
          browLift = 0;
          if (!act.prop || act.prop === "none") {
            gesture = act.gesture ?? "none";
          }
        }
      }

      // Idle micro-sway and marching tilt
      const marchTilt = act.marching ? Math.sin((frame + idHash * 5) * 0.28) * 0.035 : 0;
      const idleTilt = Math.sin((frame * 0.04) + idHash) * 0.015;

      // Chewing animation for pig
      let chewing = 0;
      if (act.chewing) {
        chewing = (frame % 14) / 14;
      }

      // Billboard rotation (yaw towards camera, living tilts & nods)
      entry.card.rotation.y = act.rotY ?? 0;
      entry.card.rotation.x = talkNod;
      entry.card.rotation.z = idleTilt + talkTilt + marchTilt;

      // Update texture with quantized expressions and gestures
      const tex = getCharacterTexture({
        character: act.type,
        expression: act.expression ?? "neutral",
        facing: 0.15,
        look: 0.0,
        blink,
        mouthOpen,
        browLift,
        prop: act.prop ?? "none",
        gesture,
        chewing,
        seasick: act.seasick ? 1.0 : 0.0,
        marching: act.marching,
        marchPhase: act.marching ? Math.floor(((frame + idHash * 3) % 16) / 4) : 0,
      });

      entry.card.material.map = tex;
      entry.card.material.needsUpdate = true;
      if (entry.card.customDepthMaterial) {
        (entry.card.customDepthMaterial as THREE.MeshDepthMaterial).map = tex;
        entry.card.customDepthMaterial.needsUpdate = true;
      }
    }

    // Hide inactive actors
    for (const [id, entry] of this.actorMeshes.entries()) {
      if (!activeIds.has(id)) {
        entry.root.visible = false;
      }
    }
  }

  /** Define active actors and character states per scene */
  private getActorsForShot(shotId: number, frame: number): ActorDef[] {
    switch (shotId) {
      case 1: // S1 Hook: Pig eating potato + distant marching armies
        return [
          {
            id: "pig_s1",
            type: "pig",
            pos: [0.05, 0.0, 0.0],
            scale: 0.9,
            chewing: true,
            prop: "potato",
          },
          {
            id: "s1_us_1",
            type: "us_soldier",
            pos: [-0.95, 0.40, -3.5],
            scale: 0.45,
            prop: "rifle",
            expression: "focused",
            marching: true,
          },
          {
            id: "s1_us_2",
            type: "us_soldier",
            pos: [-0.65, 0.40, -3.5],
            scale: 0.45,
            prop: "rifle",
            expression: "focused",
            marching: true,
          },
          {
            id: "s1_uk_1",
            type: "british_soldier",
            pos: [0.65, 0.40, -3.5],
            scale: 0.45,
            prop: "rifle",
            expression: "focused",
            marching: true,
          },
          {
            id: "s1_uk_2",
            type: "british_soldier",
            pos: [0.95, 0.40, -3.5],
            scale: 0.45,
            prop: "rifle",
            expression: "focused",
            marching: true,
          },
        ];

      case 2: // S2 Map room diorama: No character cards, 3D flags and ships
        return [];

      case 3: // S3 Neighbors: American farmer planting, British manager on fence, pig squeezing under
        return [
          {
            id: "farmer_s3",
            type: "farmer",
            pos: [-1.2, 0.0, 0.0],
            expression: "confident",
            prop: "hoe",
          },
          {
            id: "manager_s3",
            type: "manager",
            pos: [0.8, 0.0, 0.0],
            expression: "sleepy",
            prop: "pipe",
          },
          {
            id: "pig_s3",
            type: "pig",
            pos: [0.1, 0.0, 0.1],
            scale: 0.7,
            chewing: true,
          },
        ];

      case 4: { // S4 Again & Again: Comedic cycle of farmer getting furious
        const shot = shotFor(frame);
        const prog = Math.max(0, Math.min(1, (frame - shot.a) / Math.max(1, shot.b - shot.a)));
        const expr: CharacterExpression = prog < 0.35 ? "neutral" : prog < 0.7 ? "suspicious" : "rage";
        return [
          {
            id: "farmer_s4",
            type: "farmer",
            pos: [-0.75, 0.0, 0.0],
            expression: expr,
            prop: "hoe",
          },
          {
            id: "pig_s4",
            type: "pig",
            pos: [0.2, 0.0, 0.0],
            scale: 0.75,
            chewing: true,
          },
        ];
      }

      case 5: // S5 The Shot: Farmer aims rifle on cabin porch
        return [
          {
            id: "farmer_s5",
            type: "farmer",
            pos: [-0.15, 0.0, 0.0],
            expression: "focused",
            prop: "rifle",
          },
        ];

      case 6: // S6 British Manager Furious: Waving fist and warrant paper next to grave
        return [
          {
            id: "manager_s6",
            type: "manager",
            pos: [0.45, 0.0, 0.0],
            expression: "rage",
            prop: "warrant",
            gesture: "point",
            speaking: true,
          },
        ];

      case 7: // S7 American Soldiers Land: Captain and marching troops with rifles
        return [
          {
            id: "us_captain_s7",
            type: "us_captain",
            pos: [0.0, 0.0, 0.0],
            expression: "confident",
            gesture: "point",
            speaking: true,
          },
          {
            id: "us_soldier_1",
            type: "us_soldier",
            pos: [-0.65, 0.0, -0.3],
            scale: 0.85,
            expression: "focused",
            prop: "rifle",
            marching: true,
          },
          {
            id: "us_soldier_2",
            type: "us_soldier",
            pos: [0.65, 0.0, -0.3],
            scale: 0.85,
            expression: "focused",
            prop: "rifle",
            marching: true,
          },
          {
            id: "us_soldier_3",
            type: "us_soldier",
            pos: [-1.25, 0.0, -0.6],
            scale: 0.78,
            expression: "focused",
            prop: "rifle",
            marching: true,
          },
          {
            id: "us_soldier_4",
            type: "us_soldier",
            pos: [1.25, 0.0, -0.6],
            scale: 0.78,
            expression: "focused",
            prop: "rifle",
            marching: true,
          },
        ];

      case 8: // S8 British Governor & Redcoat Guards on Bluff
        return [
          {
            id: "governor_s8",
            type: "governor",
            pos: [0.35, 0.0, 0.0],
            expression: "rage",
            gesture: "point",
            speaking: true,
          },
          {
            id: "uk_soldier_s8a",
            type: "british_soldier",
            pos: [-0.5, 0.0, -0.4],
            scale: 0.85,
            expression: "focused",
            prop: "rifle",
            marching: true,
          },
          {
            id: "uk_soldier_s8b",
            type: "british_soldier",
            pos: [1.1, 0.0, -0.4],
            scale: 0.85,
            expression: "focused",
            prop: "rifle",
            marching: true,
          },
        ];

      case 9: // S9 American Captain Defiant in Redoubt + Soldiers
        return [
          {
            id: "us_captain_s9",
            type: "us_captain",
            pos: [0.0, 0.0, 0.0],
            expression: "deadpan",
            gesture: "palm",
            speaking: true,
          },
          {
            id: "us_soldier_s9a",
            type: "us_soldier",
            pos: [-0.34, 0.0, -0.22],
            scale: 0.85,
            expression: "focused",
            prop: "rifle",
            marching: true,
          },
          {
            id: "us_soldier_s9b",
            type: "us_soldier",
            pos: [0.34, 0.0, -0.22],
            scale: 0.85,
            expression: "focused",
            prop: "rifle",
            marching: true,
          },
        ];

      case 10: // S10 Escalation: Troops and ships arriving
        return [
          {
            id: "us_soldier_10a",
            type: "us_soldier",
            pos: [-0.32, 0.0, 0.0],
            scale: 0.85,
            expression: "focused",
            prop: "rifle",
            marching: true,
          },
          {
            id: "us_soldier_10c",
            type: "us_soldier",
            pos: [-0.58, 0.0, -0.32],
            scale: 0.80,
            expression: "focused",
            prop: "rifle",
            marching: true,
          },
          {
            id: "uk_soldier_10b",
            type: "british_soldier",
            pos: [0.32, 0.0, 0.0],
            scale: 0.85,
            expression: "focused",
            prop: "rifle",
            marching: true,
          },
          {
            id: "uk_soldier_10d",
            type: "british_soldier",
            pos: [0.58, 0.0, -0.32],
            scale: 0.80,
            expression: "focused",
            prop: "rifle",
            marching: true,
          },
        ];

      case 11: // S11 The Numbers: American rank vs British rank
        return [
          {
            id: "us_captain_s11",
            type: "us_captain",
            pos: [-0.42, 0.0, 0.0],
            expression: "confident",
            gesture: "point",
            speaking: true,
          },
          {
            id: "us_s11_1",
            type: "us_soldier",
            pos: [-0.70, 0.0, -0.25],
            scale: 0.80,
            expression: "focused",
            prop: "rifle",
            marching: true,
          },
          {
            id: "us_s11_2",
            type: "us_soldier",
            pos: [-0.98, 0.0, -0.50],
            scale: 0.74,
            expression: "focused",
            prop: "rifle",
            marching: true,
          },
          {
            id: "uk_governor_s11",
            type: "governor",
            pos: [0.42, 0.0, 0.0],
            expression: "rage",
            gesture: "point",
            speaking: true,
          },
          {
            id: "uk_s11_1",
            type: "british_soldier",
            pos: [0.70, 0.0, -0.25],
            scale: 0.80,
            expression: "focused",
            prop: "rifle",
            marching: true,
          },
          {
            id: "uk_s11_2",
            type: "british_soldier",
            pos: [0.98, 0.0, -0.50],
            scale: 0.74,
            expression: "focused",
            prop: "rifle",
            marching: true,
          },
        ];

      case 12: // S12 Deadpan: Floating angel pig chewing potato above quiet battlefield
        return [
          {
            id: "angel_pig_s12",
            type: "angel_pig",
            pos: [0.0, 0.75 + Math.sin(frame * 0.05) * 0.12, 0.0],
            scale: 0.85,
            chewing: true,
            prop: "potato",
            expression: "deadpan",
          },
        ];

      case 13: // S13 Flagship Deck: Shouting Governor & Stoic British Captain
        return [
          {
            id: "governor_s13",
            type: "governor",
            pos: [0.5, 0.0, 0.0],
            expression: "rage",
            gesture: "point",
            speaking: true,
          },
          {
            id: "british_capt_s13",
            type: "british_captain",
            pos: [-0.3, 0.0, 0.0],
            expression: "deadpan",
            gesture: "palm",
            speaking: true,
          },
        ];

      case 14: // S14 Admiral's Cabin: Tall Admiral sipping teacup
        return [
          {
            id: "admiral_s14",
            type: "admiral",
            pos: [0.0, 0.0, 0.0],
            expression: "confident",
            prop: "teacup",
            speaking: true,
          },
        ];

      case 15: // S15 Shock in Washington & London
        return [
          {
            id: "diplomat_us",
            type: "us_soldier",
            pos: [-0.6, 0.0, 0.0],
            expression: "shocked",
            gesture: "shrug",
            speaking: true,
          },
          {
            id: "diplomat_uk",
            type: "british_soldier",
            pos: [0.6, 0.0, 0.0],
            expression: "shocked",
            gesture: "shrug",
          },
        ];

      case 16: // S16 Seasick Old General pitching on stormy ship deck
        return [
          {
            id: "old_general_s16",
            type: "old_general",
            pos: [0.0, 0.0, 0.0],
            scale: 1.15,
            expression: "scared",
            gesture: "shrug",
            seasick: true,
          },
        ];

      case 17: // S17 Share Island (12 Years Peace)
        return [
          {
            id: "us_soldier_s17",
            type: "us_soldier",
            pos: [-0.65, 0.0, 0.0],
            expression: "laughing",
            gesture: "palm",
          },
          {
            id: "uk_soldier_s17",
            type: "british_soldier",
            pos: [0.65, 0.0, 0.0],
            expression: "grin",
            prop: "teacup",
          },
        ];

      case 18: // S18 German Kaiser Wilhelm
        return [
          {
            id: "kaiser_s18",
            type: "emperor",
            pos: [0.0, 0.0, 0.0],
            expression: "focused",
            prop: "quill",
            gesture: "point",
            speaking: true,
          },
        ];

      case 19: // S19 Three Experts
        return [
          {
            id: "expert_1",
            type: "manager",
            pos: [-0.6, 0.0, 0.0],
            scale: 0.9,
            expression: "focused",
            prop: "calipers",
          },
          {
            id: "expert_2",
            type: "manager",
            pos: [0.0, 0.0, -0.2],
            scale: 0.9,
            expression: "scheming",
            prop: "warrant",
            gesture: "chin",
            speaking: true,
          },
          {
            id: "expert_3",
            type: "manager",
            pos: [0.6, 0.0, 0.0],
            scale: 0.9,
            expression: "confident",
            gesture: "palm",
          },
        ];

      case 20: // S20 Sunset Finale: Angel Pig with halo and wings
        return [
          {
            id: "angel_pig_s20",
            type: "angel_pig",
            pos: [0.0, 0.8 + Math.sin(frame * 0.05) * 0.15, 0.0],
            scale: 0.85,
            chewing: true,
            prop: "potato",
          },
        ];

      default:
        return [];
    }
  }
}
