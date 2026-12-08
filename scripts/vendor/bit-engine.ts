// Adapted verbatim from FN.SH portfolio bitEngine.ts, dfe99e5. See assets/SOURCES.md.
export const expressions = ["idle", "curious", "happy", "excited", "wink", "thinking", "coding", "listening", "surprised", "confused", "sleepy", "sleeping", "error", "focused", "proud", "waking"] as const;
export type Expression = typeof expressions[number];
export type Activity = "idle" | "coding" | "listening" | "focused" | "sleepy" | "sleeping";
export const priority: Record<Expression, number> = { error:100, waking:95, excited:90, happy:85, proud:85, surprised:80, wink:75, curious:70, confused:70, thinking:65, focused:60, coding:55, listening:50, sleepy:30, sleeping:20, idle:10 };
// Each eye always has the same cubic topology, plus a growing auxiliary stroke.
export type Eye = { points: number[]; width: number; extra: number[]; opacity: number };
export type Pose = { left: Eye; right: Eye; tilt: number; lift: number; scale: number; dot: number; dim: number; error: number };
const line = (x:number,y:number,a:number,b:number) => [x,y,x+(a-x)/3,y+(b-y)/3,x+2*(a-x)/3,y+2*(b-y)/3,a,b];
const eye = (points:number[],width=7,extra?:number[],opacity=0):Eye => ({points,width,extra:extra??line((points[0]+points[6])/2,(points[1]+points[7])/2,(points[0]+points[6])/2,(points[1]+points[7])/2),opacity});
const curve = (x:number,y=72) => [x,y,x+4,y-10,x+12,y-10,x+16,y];
const original = ():Pose => ({left:eye(line(46.5,62.5,46.5,77.5),9),right:eye(line(76,70,96,70)),tilt:0,lift:0,scale:1,dot:1,dim:1,error:0});
export function poseFor(expression:Expression):Pose {
  const p=original();
  switch(expression) {
    case "curious": p.tilt=5; p.right=eye(line(86,62,86,76)); break;
    case "happy": case "excited": case "proud":
      p.left=eye(curve(39)); p.right=eye(curve(79)); p.lift=expression==="excited"?-7:-3; p.scale=expression==="proud"?1.025:1; p.dot=1.12; break;
    case "wink": p.right=eye(curve(78,73)); p.tilt=-5; break;
    case "thinking": p.left=eye(line(46,58,46,70),8); p.right=eye(line(79,61,95,61)); p.tilt=-7; break;
    case "coding": p.left=eye(line(42,61,52,70),6,line(52,70,42,79),1); p.right=eye(line(78,79,96,79),6); break;
    case "listening": p.left=eye(curve(39,73)); p.right=eye(curve(79,73)); break;
    case "surprised": case "waking": p.left=eye(line(46,59,46,78),9); p.right=eye(line(86,59,86,78),9); p.scale=1.035; p.lift=-3; break;
    case "confused": p.left=eye(line(46,59,46,75),8); p.right=eye(line(78,76,95,73)); p.tilt=11; break;
    case "sleepy": p.left=eye(line(40,74,53,74),6); p.right=eye(line(79,77,95,77),6); p.lift=3; p.dim=.55; break;
    case "sleeping": p.left=eye(line(40,77,54,77),5); p.right=eye(line(80,77,96,77),5); p.lift=4; p.dot=.7; p.dim=.25; break;
    case "error": p.left=eye(line(40,62,54,76),6,line(54,62,40,76),1); p.right=eye(line(79,62,93,76),6,line(93,62,79,76),1); p.error=1; break;
    case "focused": p.left=eye(line(40,69,54,72),6); p.right=eye(line(79,72,95,69),6); p.lift=1; break;
  }
  return p;
}
export const path = (p:number[]) => `M${p[0]} ${p[1]} C${p.slice(2).join(" ")}`;
export function flatten(p:Pose):number[] { return [...p.left.points,p.left.width,...p.left.extra,p.left.opacity,...p.right.points,p.right.width,...p.right.extra,p.right.opacity,p.tilt,p.lift,p.scale,p.dot,p.dim,p.error]; }
export const POSE = { eyeSize:18, tilt:36, lift:37, scale:38, dot:39, dim:40, error:41 };
export class Springs {
  values:number[]; velocity:number[];
  constructor(initial:number[]) { this.values=[...initial]; this.velocity=initial.map(()=>0); }
  step(target:number[],elapsed:number,stiffness=190,damping=26) {
    // Fixed substeps and bounded elapsed time keep tab restoration and slow frames stable.
    const dt=Math.min(Math.max(elapsed,0),.064), n=Math.max(1,Math.ceil(dt/(1/240))), h=dt/n;
    for(let s=0;s<n;s++) for(let i=0;i<target.length;i++) {
      const dot=i>=POSE.dot && i<=POSE.dim;
      const k=dot?100:stiffness, d=dot?17:damping;
      this.velocity[i]+=((target[i]-this.values[i])*k-this.velocity[i]*d)*h;
      this.values[i]+=this.velocity[i]*h;
    }
    return this.values;
  }
}
