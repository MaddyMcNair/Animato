// Stickman Cast Staging & Billboarding for "The Great Moon Hoax of 1835" 🌙🦇📰
// Strict Character Continuity: Constant stickmen outfits across all scenes!
// All characters live on NOINK layer (layer 3) with feathered 5-stop radial contact shadows.

import * as THREE from "three";
import {
  getStickmanTexture,
  EDITOR_OUTFIT,
  PUBLISHER_OUTFIT,
  NEWSBOY_OUTFIT,
  ASTRONOMER_OUTFIT,
  SCHOLAR_OUTFIT,
  PRINTER_OUTFIT,
  BAT_PERSON_OUTFIT,
  Pen,
  INK,
} from "./toon";
import { NOINK } from "./ink";
import { cardShade, createContactShadowTexture, contactShadowMaterial } from "./cardshade";
import { getShot } from "./story";

export class CastStage {
  root = new THREE.Group();
  private shadowTex: THREE.CanvasTexture;
  private shadowMat: THREE.MeshBasicMaterial;

  // Reusable plane geometries
  private charGeo = new THREE.PlaneGeometry(2.3, 3.8);
  private kidGeo = new THREE.PlaneGeometry(1.9, 3.1);
  private cardGeo = new THREE.PlaneGeometry(3.6, 2.4);
  private propGeo = new THREE.PlaneGeometry(1.6, 1.6);
  private shadowGeo = new THREE.PlaneGeometry(2.6, 2.6);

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

    // Billboard facing camera on Y axis
    const dx = camPos[0] - pos[0];
    const dz = camPos[2] - pos[2];
    mesh.rotation.y = Math.atan2(dx, dz);

    mesh.layers.set(NOINK);
    this.root.add(mesh);
    this.meshes.push(mesh);

    if (hasShadow) {
      const h = geo.parameters?.height ?? 3.8;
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

    // Natural 4-frame blinks every ~75 frames
    const blinkCycle = frame % 75;
    const lidAt = blinkCycle < 4 ? Math.sin((blinkCycle / 4) * Math.PI) : 0;

    // Subtle living breathing micro-motion
    const breath = Math.sin(frame * 0.12) * 0.035;

    switch (shot.id) {
      // -------------------------------------------------------------
      // S1: The Hook (Line 1, 0.0s - 3.42s)
      // -------------------------------------------------------------
      case "S1": {
        // Newsboy on crate waving newspaper
        const nbTex = getStickmanTexture(NEWSBOY_OUTFIT, {
          expr: "shout",
          prop: "wave_paper",
          blink: lidAt,
          phase: frame * 0.05,
        });
        this.addActor(nbTex, this.kidGeo, [-0.85, 1.8 + breath, -5.5], camPos, true, 0.85);

        // Gasping reader (Publisher outfit) with jaw dropping
        const readerTex = getStickmanTexture(PUBLISHER_OUTFIT, {
          expr: "shock",
          blink: lidAt,
        });
        this.addActor(readerTex, this.charGeo, [0.85, 2.0 + breath, -5.5], camPos, true, 0.95);

        // Falling top hat flying off in shock
        const hatFallY = 3.6 - rel * 1.5;
        const hatCanvas = document.createElement("canvas");
        hatCanvas.width = 128;
        hatCanvas.height = 128;
        const hCtx = hatCanvas.getContext("2d")!;
        hCtx.fillStyle = INK;
        hCtx.fillRect(20, 40, 88, 60);
        hCtx.beginPath();
        hCtx.ellipse(64, 100, 56, 12, 0, 0, Math.PI * 2);
        hCtx.fill();
        const hatTex = new THREE.CanvasTexture(hatCanvas);
        hatTex.colorSpace = THREE.SRGBColorSpace;
        const hatMesh = this.addActor(hatTex, this.propGeo, [0.85, hatFallY, -5.2], camPos, false);
        hatMesh.rotation.z = rel * 1.8;
        break;
      }

      // -------------------------------------------------------------
      // S2: Print Shop - Needs Readers (Line 2, 3.43s - 7.44s)
      // -------------------------------------------------------------
      case "S2": {
        // Publisher counting 3 pennies dejectedly
        const pubTex = getStickmanTexture(PUBLISHER_OUTFIT, {
          expr: "pained",
          prop: "coin_count",
          blink: lidAt,
        });
        this.addActor(pubTex, this.charGeo, [0.0, 1.9 + breath, -5.0], camPos, true, 0.95);

        // 1835 Calendar on wall
        const calCanvas = document.createElement("canvas");
        calCanvas.width = 256;
        calCanvas.height = 320;
        const cCtx = calCanvas.getContext("2d")!;
        cCtx.fillStyle = "#fff8e8";
        cCtx.fillRect(10, 10, 236, 300);
        cCtx.strokeStyle = INK;
        cCtx.lineWidth = 12;
        cCtx.strokeRect(10, 10, 236, 300);
        cCtx.fillStyle = "#c22b38";
        cCtx.fillRect(10, 10, 236, 70);
        cCtx.fillStyle = "#ffffff";
        cCtx.font = "bold 34px sans-serif";
        cCtx.fillText("AUGUST", 45, 55);
        cCtx.fillStyle = INK;
        cCtx.font = "bold 78px sans-serif";
        cCtx.fillText("1835", 35, 190);
        const calTex = new THREE.CanvasTexture(calCanvas);
        calTex.colorSpace = THREE.SRGBColorSpace;
        const calMesh = this.addActor(calTex, this.cardGeo, [-1.5, 2.6, -5.8], camPos, false);
        calMesh.scale.set(0.65, 0.65, 0.65);
        break;
      }

      // -------------------------------------------------------------
      // S3: Candlelit Desk & Telescope (Lines 3-4, 7.45s - 13.59s)
      // -------------------------------------------------------------
      case "S3": {
        // The Editor smirking and writing with quill
        const edTex = getStickmanTexture(EDITOR_OUTFIT, {
          expr: "smirk",
          prop: "quill_write",
          blink: lidAt,
        });
        this.addActor(edTex, this.charGeo, [-0.5, 1.9 + breath, -5.0], camPos, true, 0.9);

        // Visionary window showing colossal telescope pointed at moon
        const teleCanvas = document.createElement("canvas");
        teleCanvas.width = 512;
        teleCanvas.height = 512;
        const tCtx = teleCanvas.getContext("2d")!;
        tCtx.fillStyle = "#121b36";
        tCtx.beginPath();
        tCtx.arc(256, 256, 240, 0, Math.PI * 2);
        tCtx.fill();
        tCtx.strokeStyle = "#d4af37";
        tCtx.lineWidth = 14;
        tCtx.stroke();
        // Luminous full moon
        tCtx.fillStyle = "#fff8e0";
        tCtx.beginPath();
        tCtx.arc(380, 160, 75, 0, Math.PI * 2);
        tCtx.fill();
        // Giant telescope cylinder
        tCtx.strokeStyle = "#8b7355";
        tCtx.lineWidth = 28;
        tCtx.beginPath();
        tCtx.moveTo(80, 420);
        tCtx.lineTo(340, 200);
        tCtx.stroke();
        const teleTex = new THREE.CanvasTexture(teleCanvas);
        teleTex.colorSpace = THREE.SRGBColorSpace;
        const teleMesh = this.addActor(teleTex, this.cardGeo, [1.1, 2.7, -5.6], camPos, false);
        teleMesh.scale.set(0.75, 0.75, 0.75);
        break;
      }

      // -------------------------------------------------------------
      // S4: The Moon World (Line 5, 13.60s - 19.39s)
      // -------------------------------------------------------------
      case "S4": {
        // Main Lunar Bat-Person fluttering and waving
        const batTex = getStickmanTexture(BAT_PERSON_OUTFIT, {
          expr: "grin",
          prop: "bat_wave",
          blink: lidAt,
          phase: frame * 0.08,
        });
        const batFloatY = 2.0 + Math.sin(frame * 0.1) * 0.22;
        this.addActor(batTex, this.kidGeo, [0.0, batFloatY, -5.5], camPos, true, 0.85);

        // Grazing blue goat-unicorn
        const uniCanvas = document.createElement("canvas");
        uniCanvas.width = 384;
        uniCanvas.height = 384;
        const uCtx = uniCanvas.getContext("2d")!;
        uCtx.fillStyle = "#7db8e8"; // Pastel blue body
        uCtx.beginPath();
        uCtx.ellipse(190, 220, 90, 60, 0, 0, Math.PI * 2);
        uCtx.fill();
        uCtx.strokeStyle = INK;
        uCtx.lineWidth = 10;
        uCtx.stroke();
        // Golden horn
        uCtx.fillStyle = "#ffd700";
        uCtx.beginPath();
        uCtx.moveTo(100, 140);
        uCtx.lineTo(135, 175);
        uCtx.lineTo(90, 175);
        uCtx.closePath();
        uCtx.fill();
        uCtx.stroke();
        const uniTex = new THREE.CanvasTexture(uniCanvas);
        uniTex.colorSpace = THREE.SRGBColorSpace;
        this.addActor(uniTex, this.cardGeo, [1.3, 1.8 + breath, -5.8], camPos, true, 0.9);
        break;
      }

      // -------------------------------------------------------------
      // S5: The Queue & 8,000 to 15,000 Counter Jump (Lines 6-7, 19.40s - 26.29s)
      // -------------------------------------------------------------
      case "S5": {
        // Newsboy on crate shouting
        const nbTex = getStickmanTexture(NEWSBOY_OUTFIT, {
          expr: "shout",
          prop: "wave_paper",
          blink: lidAt,
          phase: frame * 0.06,
        });
        this.addActor(nbTex, this.kidGeo, [-0.9, 1.8 + breath, -5.5], camPos, true, 0.85);

        // Grinning Publisher holding coin sacks
        const pubTex = getStickmanTexture(PUBLISHER_OUTFIT, {
          expr: "grin",
          blink: lidAt,
        });
        this.addActor(pubTex, this.charGeo, [0.9, 2.0 + breath, -5.5], camPos, true, 0.95);

        // Mechanical flip-counter: jumps from 8,000 to 15,000
        const counterVal = rel < 0.4 ? "8,000" : "15,000";
        const cCanvas = document.createElement("canvas");
        cCanvas.width = 384;
        cCanvas.height = 180;
        const cc = cCanvas.getContext("2d")!;
        cc.fillStyle = "#2c221c";
        cc.fillRect(10, 10, 364, 160);
        cc.strokeStyle = "#d4af37";
        cc.lineWidth = 12;
        cc.strokeRect(10, 10, 364, 160);
        cc.fillStyle = "#ffd700";
        cc.font = "bold 72px monospace";
        cc.textAlign = "center";
        cc.fillText(counterVal, 192, 115);
        const countTex = new THREE.CanvasTexture(cCanvas);
        countTex.colorSpace = THREE.SRGBColorSpace;
        const countMesh = this.addActor(countTex, this.cardGeo, [0.0, 3.2 + breath, -5.2], camPos, false);
        countMesh.scale.set(0.75, 0.75, 0.75);
        break;
      }

      // -------------------------------------------------------------
      // S6: The Explanation - 3 Props (Line 8, 26.29s - 30.76s)
      // -------------------------------------------------------------
      case "S6": {
        // The Editor with deadpan smirk and steepled fingers
        const edTex = getStickmanTexture(EDITOR_OUTFIT, {
          expr: "smirk",
          prop: "steepled_fingers",
          blink: lidAt,
        });
        this.addActor(edTex, this.charGeo, [0.0, 1.9 + breath, -5.0], camPos, true, 0.9);

        // Prop 1: Gilded portrait of Herschel (appears at rel > 0.1)
        if (rel > 0.1) {
          const p1Canvas = document.createElement("canvas");
          p1Canvas.width = 256;
          p1Canvas.height = 320;
          const p1Ctx = p1Canvas.getContext("2d")!;
          p1Ctx.fillStyle = "#1e2840";
          p1Ctx.fillRect(10, 10, 236, 300);
          p1Ctx.strokeStyle = "#ffd700";
          p1Ctx.lineWidth = 14;
          p1Ctx.strokeRect(10, 10, 236, 300);
          p1Ctx.fillStyle = "#ffffff";
          p1Ctx.beginPath();
          p1Ctx.arc(128, 120, 50, 0, Math.PI * 2);
          p1Ctx.fill();
          p1Ctx.fillStyle = "#e4e2de";
          p1Ctx.beginPath();
          p1Ctx.arc(128, 90, 40, 0, Math.PI * 2);
          p1Ctx.fill();
          const p1Tex = new THREE.CanvasTexture(p1Canvas);
          p1Tex.colorSpace = THREE.SRGBColorSpace;
          const m1 = this.addActor(p1Tex, this.propGeo, [-1.2, 2.7 + breath, -5.2], camPos, false);
          m1.scale.set(0.85, 0.85, 0.85);
        }

        // Prop 2: Cobwebbed journal with padlock (appears at rel > 0.4)
        if (rel > 0.4) {
          const p2Canvas = document.createElement("canvas");
          p2Canvas.width = 256;
          p2Canvas.height = 320;
          const p2Ctx = p2Canvas.getContext("2d")!;
          p2Ctx.fillStyle = "#5a4232";
          p2Ctx.fillRect(20, 30, 216, 260);
          p2Ctx.strokeStyle = "#241726";
          p2Ctx.lineWidth = 10;
          p2Ctx.strokeRect(20, 30, 216, 260);
          // Padlock
          p2Ctx.fillStyle = "#ffd700";
          p2Ctx.fillRect(105, 140, 46, 50);
          const p2Tex = new THREE.CanvasTexture(p2Canvas);
          p2Tex.colorSpace = THREE.SRGBColorSpace;
          const m2 = this.addActor(p2Tex, this.propGeo, [0.0, 2.9 + breath, -5.2], camPos, false);
          m2.scale.set(0.85, 0.85, 0.85);
        }

        // Prop 3: Dissolving ink silhouette (appears at rel > 0.7)
        if (rel > 0.7) {
          const p3Canvas = document.createElement("canvas");
          p3Canvas.width = 256;
          p3Canvas.height = 320;
          const p3Ctx = p3Canvas.getContext("2d")!;
          p3Ctx.fillStyle = "rgba(36, 23, 38, 0.85)";
          p3Ctx.beginPath();
          p3Ctx.arc(128, 110, 45, 0, Math.PI * 2);
          p3Ctx.fill();
          p3Ctx.fillRect(80, 160, 96, 120);
          const p3Tex = new THREE.CanvasTexture(p3Canvas);
          p3Tex.colorSpace = THREE.SRGBColorSpace;
          const m3 = this.addActor(p3Tex, this.propGeo, [1.2, 2.7 + breath, -5.2], camPos, false);
          m3.scale.set(0.85, 0.85, 0.85);
        }
        break;
      }

      // -------------------------------------------------------------
      // S7: An Ocean Away - Split View (Line 9, 30.77s - 35.16s)
      // -------------------------------------------------------------
      case "S7": {
        // Left side: Newsboy in New York waving paper
        const nbTex = getStickmanTexture(NEWSBOY_OUTFIT, {
          expr: "shout",
          prop: "wave_paper",
          blink: lidAt,
        });
        this.addActor(nbTex, this.kidGeo, [-1.2, 1.8 + breath, -5.2], camPos, true, 0.85);

        // Right side: Sir John Herschel in South Africa sipping tea peacefully
        const astroTex = getStickmanTexture(ASTRONOMER_OUTFIT, {
          expr: "neutral",
          prop: "sip_tea",
          blink: lidAt,
        });
        this.addActor(astroTex, this.charGeo, [1.2, 1.9 + breath, -5.2], camPos, true, 0.9);
        break;
      }

      // -------------------------------------------------------------
      // S8: The Original - Empty Cupboard (Lines 10-11, 35.17s - 40.72s)
      // -------------------------------------------------------------
      case "S8": {
        // Three bearded scholars in matching black frock coats
        const schTex = getStickmanTexture(SCHOLAR_OUTFIT, {
          expr: "deadpan",
          prop: "holding_umbrella",
          blink: lidAt,
        });
        this.addActor(schTex, this.charGeo, [-1.1, 1.9 + breath, -5.0], camPos, true, 0.9);
        this.addActor(schTex, this.charGeo, [-0.5, 1.9 + breath, -5.2], camPos, true, 0.9);

        // Empty cupboard in center with fluttering moth
        const cupCanvas = document.createElement("canvas");
        cupCanvas.width = 384;
        cupCanvas.height = 480;
        const cCtx = cupCanvas.getContext("2d")!;
        cCtx.fillStyle = "#3e2c1e";
        cCtx.fillRect(20, 20, 344, 440);
        cCtx.fillStyle = "#1e140e"; // Empty dark interior
        cCtx.fillRect(40, 40, 304, 400);
        cCtx.strokeStyle = "#241726";
        cCtx.lineWidth = 12;
        cCtx.strokeRect(20, 20, 344, 440);
        // Little white moth
        const mothX = 192 + Math.sin(frame * 0.25) * 45;
        const mothY = 220 + Math.cos(frame * 0.2) * 35;
        cCtx.fillStyle = "#ffffff";
        cCtx.beginPath();
        cCtx.arc(mothX, mothY, 10, 0, Math.PI * 2);
        cCtx.fill();
        const cupTex = new THREE.CanvasTexture(cupCanvas);
        cupTex.colorSpace = THREE.SRGBColorSpace;
        this.addActor(cupTex, this.cardGeo, [0.8, 2.1, -5.5], camPos, false);
        break;
      }

      // -------------------------------------------------------------
      // S9: The Admission - Laughing Crowd (Lines 12-13, 40.72s - 46.57s)
      // -------------------------------------------------------------
      case "S9": {
        // Laughing Publisher slapping his knee
        const pubTex = getStickmanTexture(PUBLISHER_OUTFIT, {
          expr: "laugh",
          prop: "laugh_slap",
          blink: lidAt,
        });
        this.addActor(pubTex, this.charGeo, [-0.65, 1.9 + breath, -5.0], camPos, true, 0.95);

        // Laughing stickman reader
        const readerTex = getStickmanTexture(EDITOR_OUTFIT, {
          expr: "laugh",
          blink: lidAt,
        });
        this.addActor(readerTex, this.charGeo, [0.65, 1.9 + breath, -5.0], camPos, true, 0.9);
        break;
      }

      // -------------------------------------------------------------
      // S10: Finale - Bat-Person Steps off Stone & Sleeping Printer (Line 14, 46.57s - 50.41s)
      // -------------------------------------------------------------
      case "S10": {
        // The Bat-Person waving and winking on press bed
        const batTex = getStickmanTexture(BAT_PERSON_OUTFIT, {
          expr: "smirk",
          prop: "bat_wave",
          blink: lidAt,
        });
        this.addActor(batTex, this.kidGeo, [-0.45, 1.8 + breath, -4.8], camPos, true, 0.85);

        // Sleeping Printer snoring on wooden stool
        const prTex = getStickmanTexture(PRINTER_OUTFIT, {
          expr: "sleeping",
          prop: "snore_stool",
        });
        this.addActor(prTex, this.charGeo, [0.75, 1.7, -5.0], camPos, true, 0.9);

        // Floating "Zzz"
        const zCanvas = document.createElement("canvas");
        zCanvas.width = 256;
        zCanvas.height = 256;
        const zCtx = zCanvas.getContext("2d")!;
        zCtx.fillStyle = "#8a7e94";
        zCtx.font = "bold 56px sans-serif";
        const zFloat = (frame * 0.8) % 60;
        zCtx.fillText("Z", 100, 180 - zFloat);
        zCtx.font = "bold 42px sans-serif";
        zCtx.fillText("z", 140, 140 - zFloat);
        zCtx.font = "bold 30px sans-serif";
        zCtx.fillText("z", 170, 110 - zFloat);
        const zTex = new THREE.CanvasTexture(zCanvas);
        zTex.colorSpace = THREE.SRGBColorSpace;
        const zMesh = this.addActor(zTex, this.propGeo, [0.85, 2.7, -4.9], camPos, false);
        zMesh.scale.set(0.7, 0.7, 0.7);
        break;
      }
    }
  }
}
