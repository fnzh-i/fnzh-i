export const themes = {
  light: {bg:'#F2F1EB',fg:'#171717',accent:'#2345E8',border:'#D9D8D2',muted:'#626262',heat:['#DDDDD6','#C1CCFF','#879DFA','#4A65EB','#2345E8']},
  dark: {bg:'#101010',fg:'#F2F1EB',accent:'#91A6FF',border:'#303030',muted:'#A1A1AA',heat:['#252525','#263767','#3853A1','#5877DF','#91A6FF']},
};
export const escape = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
export const svg = (w,h,title,body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img"><title>${escape(title)}</title>${body}</svg>\n`;
export function bit(theme, expression='idle') {
  const {fg,bg,accent}=themes[theme];
  const left=expression==='sleeping'?'M40 77H54':'M46.5 62.5V77.5';
  const right=expression==='sleeping'?'M80 77H96':'M76 70H96';
  return `<rect x="20" y="20" width="100" height="100" rx="22" fill="${fg}"/><g fill="none" stroke="${bg}" stroke-linecap="round"><path d="${left}" stroke-width="${expression==='sleeping'?5:9}"/><path d="${right}" stroke-width="${expression==='sleeping'?5:7}"/></g>${expression==='sleeping'?`<text x="80" y="22" fill="${themes[theme].muted}" font-family="monospace" font-size="14">Zzz...</text>`:`<circle cx="120" cy="20" r="7" fill="${theme==='dark'?'#7893FF':accent}"/>`}`;
}
