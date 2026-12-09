// One timeline and carry model for SVG geometry, raster frames, and tests.
import {readFileSync} from 'node:fs';
import {escape} from './design.mjs';
export const font=JSON.parse(readFileSync(new URL('./vendor/nunito-black-glyphs.json',import.meta.url)));
export const fluidMetricsConfig=Object.freeze({initialDelayMs:150,fps:30,durationMs:2500,totalMs:1800,currentMs:1400,longestMs:1600,overviewMs:1600,staggerMs:70,languagesMs:1800,fade:.18,loop:false});
export const easeOutQuart=t=>1-(1-Math.max(0,Math.min(1,t)))**4;
export const progressAt=(ms,duration=1800,delay=150)=>ms===null?1:easeOutQuart((ms-delay)/duration);
export function formatNumber(value,decimals=0){return value.toLocaleString('en-US',{minimumFractionDigits:decimals,maximumFractionDigits:decimals});}
const glyph=c=>{if(!font.glyphs[c])throw Error(`Nunito glyph unavailable: ${c}`);return font.glyphs[c];};
const id=c=>'nunito-'+c.codePointAt(0);
export const fontDefs=body=>'<defs>'+Object.entries(font.glyphs).filter(([c])=>body.includes(`href="#${id(c)}"`)).map(([c,g])=>`<path id="${id(c)}" d="${g.d}"/>`).join('')+'</defs>';
export function textWidth(text,size){return [...String(text)].reduce((w,c)=>w+glyph(c).advance,0)*size/font.unitsPerEm;}
function glyphUse(c,x,baseline,size){return `<use href="#${id(c)}" transform="translate(${x} ${baseline}) scale(${size/font.unitsPerEm} ${-size/font.unitsPerEm})"/>`;}
export function roundedText(text,x,y,size,color,extra=''){
 text=String(text);const w=textWidth(text,size),anchor=extra.match(/text-anchor="([^"]+)"/)?.[1];
 if(anchor==='middle')x-=w/2;else if(anchor==='end')x-=w;
 if(extra.includes('dominant-baseline="central"'))y+=font.capHeight/font.unitsPerEm*size/2;
 let body='';for(const c of text){body+=glyphUse(c,x,y,size);x+=glyph(c).advance*size/font.unitsPerEm;}
 return `<g aria-label="${escape(text)}" fill="${color}" data-font="Nunito Black">${body}</g>`;
}
export function reelState(target,progress,decimals=0){
 if(!Number.isFinite(target)||target<0||!Number.isInteger(decimals)||decimals<0||decimals>2)throw Error('Invalid counter target');
 const scaled=Math.round(target*10**decimals),value=scaled*Math.max(0,Math.min(1,progress));
 const positions=String(scaled).padStart(decimals+1,'0').length;
 return {value,scaled,cells:Array.from({length:positions},(_,i)=>{
  const place=10**(positions-i-1),base=Math.floor(value/place),remainder=value%place;
  // Higher reels carry only during the final unit, so 099 -> 100 travels together.
  const fraction=progress>=1?0:place===1?value%1:Math.max(0,remainder-(place-1));
  const leading=place>=10**(decimals+1)&&value<place;
  return {digit:base%10,next:(base+1)%10,fraction,leading,place};
 })};
}
export function rollingNumber(target,x,y,size,color,{progress=1,decimals=0,suffix='',anchor='start',central=false,key='counter'}={}){
 if(target===null||target===undefined)return roundedText('Unavailable',x,y,Math.min(size,22),color,`text-anchor="${anchor}"`);
 const state=reelState(target,progress,decimals),formatted=formatNumber(target,decimals)+suffix;
 const digitWidth=Math.max(...'0123456789'.split('').map(c=>glyph(c).advance))*size/font.unitsPerEm;
 const widths=[...formatted].map(c=>/\d/.test(c)?digitWidth:glyph(c).advance*size/font.unitsPerEm),width=widths.reduce((a,b)=>a+b,0);
 if(anchor==='middle')x-=width/2;else if(anchor==='end')x-=width;
 const cap=font.capHeight/font.unitsPerEm*size;if(central)y+=cap/2;
 const height=size*1.42,top=y-cap-(height-cap)/2,step=height;
 const mask=`reel-${key}`,settled=progress===1||target===0;
 let b='',index=0;
 for(const [i,c] of [...formatted].entries()){
  if(!/\d/.test(c)){
   const rightDigits=[...formatted.slice(i+1)].filter(c=>/\d/.test(c)).length;
   const opacity=c===','?Math.max(0,Math.min(1,state.value-10**rightDigits+1)):1;
   b+=`<g opacity="${opacity}">${glyphUse(c,x,y,size)}</g>`;x+=widths[i];continue;
  }
  const cell=state.cells[index++],cx=x+digitWidth/2;
  const draw=(digit,baseline,opacity=1)=>`<g opacity="${opacity}">${glyphUse(String(digit),cx-glyph(String(digit)).advance*size/font.unitsPerEm/2,baseline,size)}</g>`;
  if(settled)b+=draw(cell.digit,y);
  else{
   const current=cell.leading&&cell.digit===0?'':draw(cell.digit,y-cell.fraction*step);
   const next=cell.fraction>0?draw(cell.next,y+(1-cell.fraction)*step):'';
   b+=`<g mask="url(#${mask})">${current}${next}</g>`;
  }
  x+=digitWidth;
 }
 if(!settled)b=`<defs><linearGradient id="${mask}-gradient" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="white" stop-opacity="0"/><stop offset="${fluidMetricsConfig.fade}" stop-color="white"/><stop offset="${1-fluidMetricsConfig.fade}" stop-color="white"/><stop offset="1" stop-color="white" stop-opacity="0"/></linearGradient><mask id="${mask}" maskUnits="userSpaceOnUse" x="0" y="${top}" width="2000" height="${height}"><rect x="0" y="${top}" width="2000" height="${height}" fill="url(#${mask}-gradient)"/></mask></defs>`+b;
 return `<g data-counter="${key}" data-target="${target}" data-progress="${progress}" aria-label="${escape(formatted)}" fill="${color}">${b}</g>`;
}
