import type { Bone, RigDef } from './rig';
import type { Part } from './paint';

export interface Dims { hip: number; torso: number; shX: number; shY: number; arm: number; leg: number; hipX: number; headX?: number; headY?: number }
export interface HumanParts {
  torso: Part; head: Part; arm1: Part; arm2: Part; leg1?: Part; leg2?: Part;
  farm1?: Part; farm2?: Part; fleg1?: Part; fleg2?: Part;
}
/** Scheletro umanoide condiviso: stessi nomi d'osso per eroe, guardie e custodi, così le animazioni si riusano. */
export function humanoid(id: string, height: number, d: Dims, p: HumanParts, extra: Record<string, Part> = {}, bones: Bone[] = []): RigDef {
  const parts: Record<string, Part> = { torso: p.torso, head: p.head, arm1: p.arm1, arm2: p.arm2, farm1: p.farm1 ?? p.arm1, farm2: p.farm2 ?? p.arm2, ...extra };
  const list: Bone[] = [{ n: 'hips', x: 0, y: -d.hip, z: 0 }];
  if (p.leg1 && p.leg2) {
    Object.assign(parts, { leg1: p.leg1, leg2: p.leg2, fleg1: p.fleg1 ?? p.leg1, fleg2: p.fleg2 ?? p.leg2 });
    list.push(
      { n: 'legF1', p: 'hips', x: d.hipX, y: 0, part: 'fleg1', z: 10 }, { n: 'legF2', p: 'legF1', x: 0, y: d.leg, part: 'fleg2', z: 9 },
      { n: 'legN1', p: 'hips', x: -d.hipX, y: 0, part: 'leg1', z: 20 }, { n: 'legN2', p: 'legN1', x: 0, y: d.leg, part: 'leg2', z: 19 });
  }
  list.push(
    { n: 'torso', p: 'hips', x: 0, y: 0, part: 'torso', z: 30 },
    { n: 'head', p: 'torso', x: d.headX ?? 1, y: d.headY ?? -d.torso, part: 'head', z: 40 },
    { n: 'armF1', p: 'torso', x: d.shX, y: -d.shY, part: 'farm1', z: 6 }, { n: 'armF2', p: 'armF1', x: 0, y: d.arm, part: 'farm2', z: 7 },
    { n: 'armN1', p: 'torso', x: -d.shX, y: -d.shY, part: 'arm1', z: 50 }, { n: 'armN2', p: 'armN1', x: 0, y: d.arm, part: 'arm2', z: 51 },
    ...bones);
  return { id, parts, bones: list, height };
}
