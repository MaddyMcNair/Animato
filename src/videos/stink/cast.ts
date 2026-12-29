// Cast Staging and Character Billboarding for "The Great Stink of 1858"
// All characters live on the NOINK layer (layer 3) so ink outlines do not stroke billboard quad edges.
// Ground contact shadows use smooth 5-stop feathered radial gradients on transparent basic materials.

import * as THREE from "three";
import {
  drawStink,
  drawMP,
  drawEngineer,
  drawChancellor,
  drawDoctor,
  drawMicrobe,
  drawLondoner,
  drawNumberCard,
  StinkPose,
  MPPose,
} from "./toon";
import { NOINK } from "./ink";
import { cardShade, createContactShadowTexture, contactShadowMaterial } from "./cardshade";
import { getShot } from "./story";

export class CastStage {
  root = new THREE.Group();
  private shadowTex: THREE.CanvasTexture;
  private shadowMat: THREE.MeshBasicMaterial;

  // Reusable plane geometries
  private charGeo = new THREE.PlaneGeometry(2.4, 4.0);
  private cloudGeo = new THREE.PlaneGeometry(3.6, 3.6);
  private microbeGeo = new THREE.PlaneGeometry(1.6, 1.6);
  private cardGeo = new THREE.PlaneGeometry(3.8, 2.3);
  private shadowGeo = new THREE.PlaneGeometry(2.8, 2.8);

  // Active meshes in scene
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
    tex: THREE.CanvasTexture,
    geo: THREE.PlaneGeometry,
    pos: [number, number, number],
    camPos: [number, number, number],
    hasShadow = true,
    shadowScale = 1.0
  ) {
    const mat = cardShade(
      new THREE.MeshLambertMaterial({
        map: tex,
        transparent: true,
        alphaTest: 0.1,
        side: THREE.DoubleSide,
      })
    );
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(pos[0], pos[1], pos[2]);

    // Billboard look at camera on Y axis
    const dx = camPos[0] - pos[0];
    const dz = camPos[2] - pos[2];
    mesh.rotation.y = Math.atan2(dx, dz);

    mesh.layers.set(NOINK);
    this.root.add(mesh);
    this.meshes.push(mesh);

    if (hasShadow) {
      const h = geo.parameters?.height ?? 4.0;
      this.addShadow(pos[0], pos[1] - h / 2, pos[2], shadowScale);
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
    const lidAt = blinkCycle < 4 ? Math.sin((blinkCycle / 4) * Math.PI) : 0;

    // Subtle living breathing micro-motion
    const breath = Math.sin(frame * 0.12) * 0.04;
    const puffPhase = frame * 0.06;

    switch (shot.id) {
      // -------------------------------------------------------------
      // S1: Parliament Chamber Hook (Line 1)
      // -------------------------------------------------------------
      case "S1": {
        // MP on left holding lime handkerchief
        const mpTex = drawMP("handkerchief", lidAt);
        this.addActor(mpTex, this.charGeo, [-0.85, 2.0 + breath, -7.5], camPos, true, 0.9);

        // Gagging MP on right
        const mpFanTex = drawMP("fan", lidAt);
        this.addActor(mpFanTex, this.charGeo, [0.85, 2.0 + breath, -7.5], camPos, true, 0.9);

        // The Stink peeking through the Gothic window in center
        const stinkTex = drawStink("smug", lidAt, puffPhase);
        const floatY = 4.3 + Math.sin(frame * 0.08) * 0.15;
        this.addActor(stinkTex, this.cloudGeo, [0.0, floatY, -13.5], camPos, false);
        break;
      }

      // -------------------------------------------------------------
      // S2: London Sewage straight into Thames & Heatwave (Lines 2-3)
      // -------------------------------------------------------------
      case "S2": {
        // Floating "1858" card (calibrated scale)
        const cardTex = drawNumberCard("1858", "SUMMER HEATWAVE");
        const cMesh = this.addActor(cardTex, this.cardGeo, [0.0, 4.4 + breath, -46.0], camPos, false);
        cMesh.scale.set(0.72, 0.72, 0.72);

        // Londoner holding nose with clothespin on riverbank
        const lonTex = drawLondoner(lidAt);
        this.addActor(lonTex, this.charGeo, [-1.2, 1.8 + breath, -46.0], camPos, true, 0.85);

        // The Stink beginning to rise from mud
        const stinkTex = drawStink("smug", lidAt, puffPhase);
        const riseY = 2.0 + rel * 2.2;
        this.addActor(stinkTex, this.cloudGeo, [1.1, riseY, -47.5], camPos, true, 1.0);
        break;
      }

      // -------------------------------------------------------------
      // S3: Filth Bakes & Stink Floods Parliament (Line 4)
      // -------------------------------------------------------------
      case "S3": {
        // The Stink billowing off the baking mud flats
        const stinkTex = drawStink("smug", lidAt, puffPhase);
        const stinkX = -0.5 + rel * 1.5;
        const stinkY = 2.4 + rel * 2.2;
        this.addActor(stinkTex, this.cloudGeo, [stinkX, stinkY, -48.0], camPos, true, 1.1);

        const lonTex = drawLondoner(lidAt);
        this.addActor(lonTex, this.charGeo, [-1.4, 1.8 + breath, -47.0], camPos, true, 0.85);
        break;
      }

      // -------------------------------------------------------------
      // S4: Curtains vs River, Boxer Glove Punch (Lines 5-6)
      // -------------------------------------------------------------
      case "S4": {
        // Deadpan MP looking through curtain hole
        const deadpanTex = drawMP("deadpan", lidAt);
        this.addActor(deadpanTex, this.charGeo, [0.85, 2.0 + breath, -10.0], camPos, true, 0.9);

        // The Stink with Boxer Gloves punching forward
        const punchX = -0.75 + Math.sin(rel * Math.PI) * 0.35;
        const stinkBoxerTex = drawStink("boxer", lidAt, puffPhase);
        this.addActor(stinkBoxerTex, this.cloudGeo, [punchX, 2.7 + breath, -10.5], camPos, false);
        break;
      }

      // -------------------------------------------------------------
      // S5: Shut Windows & Pour Lime into River (Lines 7-8)
      // -------------------------------------------------------------
      case "S5": {
        if (rel < 0.45) {
          const stinkSquishTex = drawStink("squished", lidAt, puffPhase);
          this.addActor(stinkSquishTex, this.cloudGeo, [0.0, 3.2 + breath, -47.0], camPos, false);
        } else {
          const stinkTex = drawStink("smug", lidAt, puffPhase);
          this.addActor(stinkTex, this.cloudGeo, [-0.6, 2.6 + breath, -47.5], camPos, false);
          const lonTex = drawLondoner(lidAt);
          this.addActor(lonTex, this.charGeo, [1.0, 1.8 + breath, -47.0], camPos, true, 0.85);
        }
        break;
      }

      // -------------------------------------------------------------
      // S6: Debating with Handkerchiefs & Courts Close (Line 9)
      // -------------------------------------------------------------
      case "S6": {
        const mpTex = drawMP("handkerchief", lidAt);
        this.addActor(mpTex, this.charGeo, [0.0, 2.0 + breath, -4.2], camPos, true, 0.9);

        const mpBenchTex = drawMP("fan", lidAt);
        this.addActor(mpBenchTex, this.charGeo, [-1.2, 1.8 + breath, -7.0], camPos, true, 0.85);
        break;
      }

      // -------------------------------------------------------------
      // S7: Bazalgette's Sewer Plan on Shelf & Empty Safe (Line 10)
      // -------------------------------------------------------------
      case "S7": {
        const engTex = drawEngineer(lidAt, false);
        this.addActor(engTex, this.charGeo, [50.0, 2.0 + breath, -3.8], camPos, true, 0.9);
        break;
      }

      // -------------------------------------------------------------
      // S8: Bad Air Belief & Lawmakers Faint (Lines 11-12)
      // -------------------------------------------------------------
      case "S8": {
        if (rel < 0.5) {
          const skullTex = drawStink("skull", lidAt, puffPhase);
          const floatZ = 49.0 - rel * 4.0;
          this.addActor(skullTex, this.cloudGeo, [0.0, 3.2 + breath, floatZ], camPos, false);

          const lonTex = drawLondoner(lidAt);
          this.addActor(lonTex, this.charGeo, [-1.2, 1.8 + breath, 47.0], camPos, true, 0.85);
        } else {
          const faintTex = drawMP("faint", lidAt);
          this.addActor(faintTex, this.charGeo, [0.0, 1.8 + breath, 47.0], camPos, true, 0.9);

          const mpTex = drawMP("handkerchief", lidAt);
          this.addActor(mpTex, this.charGeo, [1.2, 1.8 + breath, 46.5], camPos, true, 0.85);
        }
        break;
      }

      // -------------------------------------------------------------
      // S9: Chancellor's Underworld Speech & 18 Days Bill (Lines 13-14)
      // -------------------------------------------------------------
      case "S9": {
        const chanTex = drawChancellor(lidAt);
        this.addActor(chanTex, this.charGeo, [0.0, 2.1 + breath, -4.2], camPos, true, 0.9);

        const voteTex1 = drawMP("vote", lidAt);
        this.addActor(voteTex1, this.charGeo, [-1.1, 1.9 + breath, -6.5], camPos, true, 0.85);
        const voteTex2 = drawMP("vote", lidAt);
        this.addActor(voteTex2, this.charGeo, [1.1, 1.9 + breath, -6.5], camPos, true, 0.85);

        if (rel > 0.45) {
          const card18Tex = drawNumberCard("18 DAYS", "BILL APPROVED");
          const cardScale = Math.min(0.75, (rel - 0.45) * 4.0);
          const cMesh = this.addActor(card18Tex, this.cardGeo, [0.0, 4.0, -4.0], camPos, false);
          cMesh.scale.set(cardScale, cardScale, cardScale);
        }
        break;
      }

      // -------------------------------------------------------------
      // S10: 1,100 Miles of Sewers, 318M Bricks Eastward (Lines 15-16)
      // -------------------------------------------------------------
      case "S10": {
        const engPointTex = drawEngineer(lidAt, true);
        this.addActor(engPointTex, this.charGeo, [-50.0, 2.2 + breath, -2.0], camPos, true, 0.9);

        // Centered sequentially timed cards
        if (rel < 0.5) {
          const card1100 = drawNumberCard("1,100", "MILES OF SEWERS");
          const c1 = this.addActor(card1100, this.cardGeo, [-50.0, 4.3 + breath, 0.5], camPos, false);
          c1.scale.set(0.72, 0.72, 0.72);
        } else {
          const card318M = drawNumberCard("318M", "BRICKS");
          const c2 = this.addActor(card318M, this.cardGeo, [-50.0, 4.3 + breath, 0.5], camPos, false);
          c2.scale.set(0.72, 0.72, 0.72);
        }
        break;
      }

      // -------------------------------------------------------------
      // S11: Doctor John Snow Points at Water (Line 17)
      // -------------------------------------------------------------
      case "S11": {
        // Doctor John Snow holding up glass tumbler and pointing
        const docTex = drawDoctor(lidAt);
        this.addActor(docTex, this.charGeo, [49.4, 2.0 + breath, 48.5], camPos, true, 0.9);

        // Cheeky Microbe waving cheerfully beside glass
        const micTex = drawMicrobe(false);
        const micY = 2.6 + Math.sin(frame * 0.15) * 0.08;
        this.addActor(micTex, this.microbeGeo, [50.2, micY, 48.2], camPos, false);

        // Londoner walking past with clothespin ignoring the doctor
        const lonWalkX = 48.0 - rel * 1.5;
        const lonTex = drawLondoner(lidAt);
        this.addActor(lonTex, this.charGeo, [lonWalkX, 1.8 + breath, 50.5], camPos, true, 0.85);
        break;
      }

      // -------------------------------------------------------------
      // S12: Cholera Outbreak in Unreached Zone (Line 18 Finale)
      // -------------------------------------------------------------
      case "S12": {
        // The cheeky Microbe perched atop the iron pump, waving red flag!
        const micFlagTex = drawMicrobe(true);
        const micY = 2.45 + Math.sin(frame * 0.1) * 0.05;
        this.addActor(micFlagTex, this.microbeGeo, [50.6, micY, 49.8], camPos, false);
        break;
      }
    }
  }
}
