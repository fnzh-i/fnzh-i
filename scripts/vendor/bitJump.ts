import { curveVelocity, sampleCurve, type Curve, type Point } from "./bitMovement.ts";

export type JumpPhase = "resting"|"observing"|"anticipating"|"airborne"|"landing"|"settling";
export type Locomotion = {active:boolean;damping:number;scaleX:number;scaleY:number;lift:number;tilt:number;dotX:number;dotY:number;gazeX:number;gazeY:number};
export const neutralLocomotion = ():Locomotion => ({active:false,damping:26,scaleX:1,scaleY:1,lift:0,tilt:0,dotX:0,dotY:0,gazeX:0,gazeY:0});
export const bitJumpConfig = {awarenessMs:90,anticipationMs:110,minFlightMs:350,maxFlightMs:650,minHeight:24,maxHeight:110,landingMs:120,settlingMs:240,stiffness:190,damping:26,dotStiffness:100,dotDamping:17} as const;
export type JumpOptions = {speed?:number;height?:number;anticipation?:number;landing?:number;damping?:number};
export function jumpCurve(from:Point,to:Point,velocity:Point,duration:number,height:number):Curve {
  const dx=to.x-from.x;
  return {from:{...from},c1:Math.hypot(velocity.x,velocity.y)>.001?{x:from.x+velocity.x*duration/3,y:from.y+velocity.y*duration/3}:{x:from.x+dx*.25,y:from.y-height},c2:{x:to.x-dx*.25,y:to.y-height*.55},to:{...to}};
}
export function flightProgress(t:number){return t+t*t-t*t*t;}
export function flightProgressVelocity(t:number){return 1+2*t-3*t*t;}

export class BitJump {
  position:Point;velocity:Point={x:0,y:0};phase:JumpPhase="resting";
  curve:Curve|null=null;curves:Curve[]=[];target:Point;started=0;flightMs=400;
  private startFlight=200;
  private options:JumpOptions={};
  constructor(position:Point){this.position={...position};this.target={...position};}
  start(target:Point,now:number,options:JumpOptions={},curve?:Curve|Curve[]){
    const interrupted=this.phase!=="resting";
    const distance=Math.hypot(target.x-this.position.x,target.y-this.position.y);
    this.options=options;this.target={...target};this.started=now;
    this.flightMs=Math.max(bitJumpConfig.minFlightMs,Math.min(bitJumpConfig.maxFlightMs,300+distance*.35))/(options.speed??1);
    this.startFlight=interrupted?0:(bitJumpConfig.awarenessMs+bitJumpConfig.anticipationMs)/(options.speed??1);
    const height=Math.max(bitJumpConfig.minHeight,Math.min(bitJumpConfig.maxHeight,distance*.22))*(options.height??1);
    this.curves=curve?(Array.isArray(curve)?curve:[curve]):[jumpCurve(this.position,target,this.velocity,this.flightMs,height)];
    this.curve=this.curves[0];
    this.phase=interrupted?"airborne":"observing";
  }
  retarget(target:Point,now:number){
    if(this.phase==='observing'||this.phase==='anticipating'){
      const dx=target.x-this.target.x,dy=target.y-this.target.y,last=this.curves.at(-1)!;
      last.to={...target};last.c2={x:last.c2.x+dx,y:last.c2.y+dy};this.target={...target};return;
    }
    const remaining=Math.max(100,this.started+this.startFlight+this.flightMs-now);
    this.target={...target};this.started=now;this.startFlight=0;this.flightMs=remaining;
    this.curves=[jumpCurve(this.position,target,this.velocity,remaining,Math.min(70,Math.max(12,Math.hypot(target.x-this.position.x,target.y-this.position.y)*.15)))];
    this.curve=this.curves[0];this.phase='airborne';
  }
  shift(dx:number,dy:number){
    this.position={x:this.position.x+dx,y:this.position.y+dy};this.target={x:this.target.x+dx,y:this.target.y+dy};
    for(const curve of this.curves)for(const key of ['from','c1','c2','to'] as const)curve[key]={x:curve[key].x+dx,y:curve[key].y+dy};
  }
  rest(position:Point){this.position={...position};this.target={...position};this.velocity={x:0,y:0};this.phase="resting";this.curve=null;this.curves=[];}
  sample(now:number):Locomotion{
    if(!this.curve||this.phase==="resting")return neutralLocomotion();
    const speed=this.options.speed??1,elapsed=Math.max(0,now-this.started),air=elapsed-this.startFlight;
    const dx=this.target.x-this.position.x,dy=this.target.y-this.position.y,length=Math.hypot(dx,dy)||1;
    const direction=Math.sign(this.curve.to.x-this.curve.from.x)||Math.sign(this.curve.to.y-this.curve.from.y);
    const pose={...neutralLocomotion(),active:true,damping:this.options.damping??26,gazeX:dx/length*5,gazeY:dy/length*3};
    if(air<0){
      this.phase=elapsed<bitJumpConfig.awarenessMs/speed?"observing":"anticipating";
      if(this.phase==="anticipating"){
        const amount=this.options.anticipation??.1;pose.scaleX=1+amount;pose.scaleY=1-amount;pose.lift=4;pose.tilt=direction*4;pose.dotY=-2;pose.dotX=-direction;
      }
    }else if(air<this.flightMs){
      this.phase="airborne";const t=air/this.flightMs,u=flightProgress(t);
      const segment=Math.min(this.curves.length-1,Math.floor(u*this.curves.length)),local=u*this.curves.length-segment;
      this.position=sampleCurve(this.curves[segment],local);const v=curveVelocity(this.curves[segment],local,this.flightMs/this.curves.length),factor=flightProgressVelocity(t);this.velocity={x:v.x*factor,y:v.y*factor};
      pose.scaleX=.97;pose.scaleY=1.06;pose.tilt=direction*Math.sin(t*Math.PI)*8;pose.dotX=-direction*2;pose.dotY=2.5;
    }else{
      this.position={...this.target};this.velocity={x:0,y:0};
      const landed=air-this.flightMs;
      if(landed<bitJumpConfig.landingMs/speed){this.phase="landing";const amount=this.options.landing??.09;pose.scaleX=1+amount;pose.scaleY=1-amount;pose.lift=3;pose.tilt=-direction*2;pose.dotY=3.5;}
      else if(landed<(bitJumpConfig.landingMs+bitJumpConfig.settlingMs)/speed){this.phase="settling";}
      else{this.phase="resting";this.curve=null;this.curves=[];return neutralLocomotion();}
    }
    return pose;
  }
}
