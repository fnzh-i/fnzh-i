import {Springs,POSE} from './vendor/bit-engine.ts';
import {expressionFor} from './bit-consumption.mjs';
import {streakDetails} from './github-data.mjs';
import {fluidMetricsConfig as config} from './fluid-metrics.mjs';
export function streakExpression(snapshot){const days=streakDetails(snapshot.days).current.days;return days===0?'sleeping':days<7?'curious':days<14?'coding':days<30?'happy':days<60?'proud':'excited';}
export function metricsBitFrames(rest){
 const spring=new Springs(expressionFor(rest)),gaze=new Springs([0,0]),dot=new Springs([0,0,0]),frames=[];
 for(let i=0;i<=config.durationMs/1000*config.fps;i++){
  const ms=i/config.fps*1000,react=rest!=='sleeping'&&ms>=1550&&ms<1730;
  const values=[...spring.step(expressionFor(react?'proud':rest),1/config.fps)];
  frames.push({values,gaze:[...gaze.step(ms>150&&ms<1450?[0,1.5]:[0,0],1/config.fps,220,28)],dot:[...dot.step([0,0,values[POSE.lift]*.15],1/config.fps,100,17)],rig:[1,1,0,0],blink:1,expression:rest});
 }
 // End on the exact resting geometry; no motion continues after the entrance.
 frames[frames.length-1]={values:expressionFor(rest),gaze:[0,0],dot:[0,0,0],rig:[1,1,0,0],blink:1,expression:rest};return frames;
}
