import {poseFor,flatten,POSE,Springs} from './vendor/bit-engine.ts';
import {jumpCurve,flightProgress} from './vendor/bitJump.ts';
import {sampleCurve} from './vendor/bitMovement.ts';
import {validateDays} from './github-data.mjs';

export const FPS=30;
export const eatingExpressions=['hungry','anticipating','mouth-open','biting','chewing','satisfied','full','celebrating'];
export function expressionFor(name) {
 const original={hungry:'focused',anticipating:'curious','mouth-open':'surprised',biting:'focused',chewing:'happy',satisfied:'happy',full:'proud',celebrating:'excited'}[name]??name;
 const values=flatten(poseFor(original));
 const mouth={hungry:[.3,8,2],anticipating:[.5,9,3],'mouth-open':[1,13,10],biting:[1,10,2],chewing:[.7,8,4],satisfied:[.4,8,2],full:[.3,9,2],celebrating:[.5,10,5]}[name]??[0,0,0];
 return [...values,...mouth];
}
export function gridLayout(days,mobile=false) {
 const first=new Date(days[0].date+'T00:00:00Z').getUTCDay();
 const step=mobile?10:20,ox=mobile?42:66,oy=mobile?86:100,size=mobile?7.5:15,scale=mobile?.25:.34;
 return {width:mobile?640:1200,height:mobile?284:320,step,ox,oy,size,scale,
  cells:days.map((d,i)=>({...d,index:i,week:Math.floor((i+first)/7),weekday:(i+first)%7,x:ox+Math.floor((i+first)/7)*step,y:oy+((i+first)%7)*step}))};
}
export function activeRoute(days) {
 validateDays(days);
 const layout=gridLayout(days);
 return layout.cells.filter(d=>d.count>0).sort((a,b)=>a.week-b.week||(a.week%2?b.weekday-a.weekday:a.weekday-b.weekday)).map(d=>d.index);
}
export function createTimeline(days) {
 validateDays(days);const route=activeRoute(days),layout=gridLayout(days),events=[];
 let frame=24,sum=0;const dense=route.length>100;
 for(const [order,index] of route.entries()){
  const cell=layout.cells[index],last=layout.cells[route[order-1]??index],distance=Math.hypot(cell.x-last.x,cell.y-last.y);
  const anticipate=dense?2:3,flight=Math.min(10,Math.max(dense?3:5,Math.ceil(distance/70))),land=1,open=dense?2:3,attract=dense?2:4,bite=1,chew=dense?2:4,recover=dense?1:3;
  const e={index,date:cell.date,count:cell.count,order,start:frame,flightStart:frame+anticipate,landAt:frame+anticipate+flight,openAt:frame+anticipate+flight+land};
  e.attractAt=e.openAt+open;e.consumeAt=e.attractAt+attract;e.chewAt=e.consumeAt+bite;e.end=e.chewAt+chew+recover;
  e.previousTotal=sum;sum+=cell.count;e.total=sum;e.cleared=order+1;events.push(e);frame=e.end;
 }
 const completeAt=frame,returnAt=completeAt+45,restoreAt=returnAt+24,end=restoreAt+30;
 return {fps:FPS,route,events,completeAt,returnAt,restoreAt,frames:end,duration:end/FPS,total:sum,activeDays:route.length,
  milestones:[.25,.5,.75,1].map(fraction=>({fraction,event:events.findIndex(e=>e.total>=sum*fraction)})).filter(m=>m.event>=0)};
}
export function progressAt(timeline,frame) {
 if(frame>=timeline.restoreAt)return {consumed:0,cleared:0};
 const event=timeline.events.findLast(e=>frame>=e.consumeAt);
 return {consumed:event?.total??0,cleared:event?.cleared??0};
}
const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
export function animationStates(days,{mobile=false}={}) {
 const layout=gridLayout(days,mobile),timeline=createTimeline(days),anchor=i=>({x:layout.cells[i].x+layout.size/2-70*layout.scale,y:layout.cells[i].y+layout.size/2-144*layout.scale});
 const start=anchor(timeline.route[0]??0),face=new Springs(expressionFor('idle')),gaze=new Springs([0,0]),body=new Springs([1,1,0,0]),dot=new Springs([0,0,0]),frames=[];
 let cursor=0,position={...start};
 for(let i=0;i<timeline.frames;i++){
  while(cursor<timeline.events.length-1&&i>=timeline.events[cursor].end)cursor++;
  const event=timeline.events[cursor],age=event?i-event.start:0,target=event?anchor(event.index):start;
  let expression='idle',squash=[1,1,0,0],wanted=[0,0],attraction=0,status='BIT: Initializing appetite...',particles=0;
  const progress=progressAt(timeline,i);
  if(event&&i>=event.start&&i<timeline.completeAt){
   const from=anchor(timeline.route[Math.max(0,event.order-1)]),dx=target.x-from.x,dy=target.y-from.y,direction=Math.sign(dx)||Math.sign(dy)||1;
   const dist=Math.hypot(dx,dy)||1;wanted=[dx/dist*5,dy/dist*3];
   if(i<event.flightStart){expression='anticipating';squash=[1.10,.90,3,direction*4];position=from;}
   else if(i<event.landAt){
    const u=(i-event.flightStart)/(event.landAt-event.flightStart),height=Math.min(mobile?24:48,Math.max(12,dist*.28));
    const c=jumpCurve(from,target,{x:0,y:0},(event.landAt-event.flightStart)/FPS,height);
    c.c1.y=Math.max(mobile?44:52,c.c1.y);c.c2.y=Math.max(mobile?44:52,c.c2.y);
    position=sampleCurve(c,flightProgress(u));expression='hungry';squash=[.97,1.06,0,direction*Math.sin(u*Math.PI)*8];
   }else{
    position=target;wanted=[0,3];
    if(i<event.openAt){expression='hungry';squash=[1.09,.91,3,-direction*2];}
    else if(i<event.attractAt)expression='mouth-open';
    else if(i<event.consumeAt){expression='mouth-open';attraction=smooth((i-event.attractAt+.5)/(event.consumeAt-event.attractAt));particles=event.count>=11?3:0;}
    else if(i<event.chewAt){expression='biting';squash=[1.03,.97,1,0];}
    else if(i<event.end-1){expression='chewing';squash=[1+.018*Math.sin(age*3),1-.018*Math.sin(age*3),0,0];}
    else expression=event.count>=21?'celebrating':event.count>=6?'satisfied':'full';
   }
   status=i<event.attractAt?'BIT: Professionally hungry.':i<event.consumeAt?'BIT: Nom.':'BIT: This contribution was delicious.';
   if(progress.consumed>=timeline.total*.5&&progress.consumed<timeline.total*.5+event.count)status='BIT: Halfway through. Still hungry.';
   if(timeline.milestones.some(m=>m.event===event.order)&&i>=event.chewAt){expression='satisfied';squash[2]-=2*Math.sin(Math.min(1,(i-event.chewAt)/(event.end-event.chewAt))*Math.PI);}
  }
  if(i>=timeline.completeAt){
   const last=anchor(timeline.route.at(-1)??0),age=i-timeline.completeAt;
   expression=age<15?'satisfied':age<28?'proud':age<39?'wink':'sleepy';
   status=timeline.activeDays?'BIT: All contributions successfully digested.':'BIT: Nothing to eat here. An undocumented day off.';
   position=last;if(age<24)squash=[1,1,-3*Math.sin(age/24*Math.PI),0];
   if(i>=timeline.returnAt){const u=smooth((i-timeline.returnAt)/(timeline.restoreAt-timeline.returnAt));position={x:last.x+(start.x-last.x)*u,y:last.y+(start.y-last.y)*u-Math.sin(u*Math.PI)*(mobile?8:15)};expression='idle';}
   if(i>=timeline.restoreAt){position=start;status='BIT: Initializing appetite...';expression='idle';}
  }
  const targetPose=expressionFor(expression),time=i/FPS;
  targetPose[POSE.scale]*=1+Math.sin(time*1.7)*.006;
  const values=[...face.step(targetPose,1/FPS)],rig=[...body.step(squash,1/FPS)],g=[...gaze.step(wanted,1/FPS,220,28)],d=[...dot.step([-(rig[0]-1)*15,rig[2]*.5,values[POSE.lift]*.18],1/FPS,100,17)];
  const blinkAge=(i%137)-110,blink=blinkAge>=0&&blinkAge<5?1-Math.sin(blinkAge/5*Math.PI)*.94:1;
  const restore=i>=timeline.restoreAt?smooth((i-timeline.restoreAt)/12):0;
  frames.push({i,x:position.x,y:position.y,values,rig,gaze:g,dot:d,blink,expression,event:progress.cleared<timeline.activeDays&&i<timeline.completeAt?event?.order??-1:-1,attraction,particles,...progress,status,restore});
 }
 // Restored frame is identical to frame zero: no flash or residual spring state.
 frames[frames.length-1]={...structuredClone(frames[0]),i:frames.length-1};
 return {layout,timeline,frames};
}
