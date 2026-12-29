import os, re

files_charparts = [
    r'.agents/skills/animated-shorts-kit/code/src/engine/chars/charparts.ts',
    r'.agents/skills/animated-shorts-kit/code/src/engine/chars_full/charparts.ts'
]

files_rig = [
    r'.agents/skills/animated-shorts-kit/code/src/engine/chars/rig.tsx',
    r'.agents/skills/animated-shorts-kit/code/src/engine/chars_full/rig.tsx'
]

who_addition = " | 'tunnel_hero' | 'swimmer_hero' | 'driver_hero'"

looks_addition = """  tunnel_hero: {skin: '#f5d6ba', hair: '#362419', hairStyle: 'part', outfit: 'suit', main: '#233854', second: '#f4ead6', accent: '#f59e0b', pants: '#1b2a40', shoe: '#1e1614', wide: 1.05},
  swimmer_hero: {skin: '#f5d6ba', hair: '#362419', hairStyle: 'part', hat: 'cap', hatCol: '#fde047', hatBand: '#0284c7', outfit: 'dress', main: '#06b6d4', second: '#fde047', accent: '#f97316', dots: '#fde047', bigArms: true, shoe: '#f59e0b'},
  driver_hero: {skin: '#f5d6ba', hair: '#362419', hairStyle: 'part', outfit: 'vest', main: '#b45309', second: '#f4ead6', accent: '#2563eb', pants: '#1e293b', shoe: '#1e1614'},"""

shapes_addition = """  tunnel_hero: {w: 1.02, h: 0.99, jaw: 0.08, sq: 2.2, sk: 0.02, lean: 0.012, tilt: 0.1},
  swimmer_hero: {w: 1.02, h: 0.99, jaw: 0.08, sq: 2.2, sk: -0.02, lean: -0.01, tilt: -0.08},
  driver_hero: {w: 1.02, h: 0.99, jaw: 0.08, sq: 2.2, sk: 0.01, lean: 0.015, tilt: 0.05},"""

for cp in files_charparts:
    if not os.path.exists(cp):
        continue
    with open(cp, 'r', encoding='utf-8') as f:
        text = f.read()
        
    if 'tunnel_hero' not in text:
        # Update Who type
        text = text.replace("'student';", f"'student'{who_addition};")
        # Update LOOKS
        text = text.replace(
            "student:    {skin: '#f6dac2', hair: '#3a261c', hairStyle: 'bob', outfit: 'chambray', main: '#e8dcbe', second: '#6d9bc3', accent: '#d49b38', shoe: '#3a261c'},\n};",
            f"student:    {{skin: '#f6dac2', hair: '#3a261c', hairStyle: 'bob', outfit: 'chambray', main: '#e8dcbe', second: '#6d9bc3', accent: '#d49b38', shoe: '#3a261c'}},\n{looks_addition}\n}};"
        )
        # Update SHAPES if present
        if 'student:    {w: 1.0, h: 0.99' in text:
            text = text.replace(
                "student:    {w: 1.0, h: 0.99, jaw: -0.04, sq: 2.1, sk: -0.02, lean: 0.015, tilt: 0.05},\n};",
                f"student:    {{w: 1.0, h: 0.99, jaw: -0.04, sq: 2.1, sk: -0.02, lean: 0.015, tilt: 0.05}},\n{shapes_addition}\n}};"
            )
        with open(cp, 'w', encoding='utf-8') as f:
            f.write(text)
        print(f"Updated {cp} with gravity characters.")

act_addition = " | 'skydive' | 'floatZeroG' | 'grabLedge' | 'drive'"

acts_code = """  skydive: (c) => {
    const p = idle(c);
    const flutter = Math.sin(c.f * 0.8 + c.s) * 0.04;
    p.y = 0.05 + flutter * 0.5;
    p.sq = 1.05 + flutter;
    p.aL = [1.8 + flutter * 2.0, 0.45 + flutter, 0];
    p.aR = [1.8 - flutter * 2.0, 0.45 - flutter, 0];
    p.lL = [0.25 + flutter, -0.35, 0, 0.2];
    p.lR = [0.25 - flutter, -0.35, 0, 0.2];
    p.hL = p.hR = 'open';
    p.tilt = flutter * 0.8;
    p.lookY = 0.03;
    p.hd = -0.06;
    return p;
  },
  floatZeroG: (c) => {
    const p = idle(c);
    const bob = Math.sin(c.f * 0.15 + c.s) * 0.03;
    const sway = Math.cos(c.f * 0.12 + c.s) * 0.02;
    p.y = bob;
    p.aL = [0.35 + bob * 2.0, 0.25 + sway, 0];
    p.aR = [0.35 - bob * 2.0, 0.25 - sway, 0];
    p.lL = [0.1 + sway, -0.15, 0, 0.1];
    p.lR = [-0.1 - sway, -0.15, 0, 0.1];
    p.hL = p.hR = 'open';
    p.tilt = sway * 1.5;
    p.hd = bob * 0.8;
    return p;
  },
  grabLedge: (c) => {
    const p = idle(c), e = sm(c.lf / 6);
    if (c.view === 'side') {
      p.aR = blendArm(p.aR, armIK(0.24, 0.45, -1, 'side'), e);
      p.aL = blendArm(p.aL, armIK(0.20, 0.43, -1, 'side'), e);
    } else {
      p.aR = blendArm(p.aR, armIK(0.18, 0.44, 1), e);
      p.aL = blendArm(p.aL, armIK(-0.18, 0.44, 1), e);
    }
    p.hL = p.hR = 'fist';
    p.y = -0.15 * e;
    p.tilt = 0.08;
    p.brow = 0.02;
    p.sweat = 1;
    return p;
  },
  drive: (c) => {
    const p = idle(c);
    const steer = Math.sin(c.f * 0.08 + c.s) * 0.03;
    const road = Math.sin(c.f * 0.6 + c.s) * 0.008;
    p.y = road;
    if (c.view === 'side') {
      p.aR = armIK(0.28, 0.26 + steer, -1, 'side');
      p.aL = armIK(0.24, 0.24 - steer, -1, 'side');
    } else {
      p.aR = armIK(0.18 + steer, 0.28 + road, 1);
      p.aL = armIK(-0.18 + steer, 0.28 - road, 1);
    }
    p.hL = p.hR = 'fist';
    p.hd = steer * 0.5;
    return p;
  },"""

for rig in files_rig:
    if not os.path.exists(rig):
        continue
    with open(rig, 'r', encoding='utf-8') as f:
        text = f.read()
        
    if 'skydive' not in text:
        text = text.replace("'paint';", f"'paint'{act_addition};")
        text = text.replace(
            "p.turn = 0.15; p.look = 0.35; p.brow = 0.01; p.hd = 0.04 * Math.sin(c.f * 0.22);\n    return p;\n  },",
            f"p.turn = 0.15; p.look = 0.35; p.brow = 0.01; p.hd = 0.04 * Math.sin(c.f * 0.22);\n    return p;\n  }},\n{acts_code}"
        )
        with open(rig, 'w', encoding='utf-8') as f:
            f.write(text)
        print(f"Updated {rig} with gravity acts.")

print("Characters and actions updated successfully!")
