export type Point={x:number;y:number};
export type Box=Point&{width:number;height:number};
export type Curve={from:Point;c1:Point;c2:Point;to:Point};
export const overlaps=(a:Box,b:Box)=>a.x<b.x+b.width&&a.x+a.width>b.x&&a.y<b.y+b.height&&a.y+a.height>b.y;
export function sampleCurve(curve:Curve,t:number):Point {
  const s=1-t;
  return {x:s**3*curve.from.x+3*s*s*t*curve.c1.x+3*s*t*t*curve.c2.x+t**3*curve.to.x,y:s**3*curve.from.y+3*s*s*t*curve.c1.y+3*s*t*t*curve.c2.y+t**3*curve.to.y};
}
export function curveVelocity(curve:Curve,t:number,duration:number):Point{
  const s=1-t;
  return {x:3*(s*s*(curve.c1.x-curve.from.x)+2*s*t*(curve.c2.x-curve.c1.x)+t*t*(curve.to.x-curve.c2.x))/duration,y:3*(s*s*(curve.c1.y-curve.from.y)+2*s*t*(curve.c2.y-curve.c1.y)+t*t*(curve.to.y-curve.c2.y))/duration};
}
