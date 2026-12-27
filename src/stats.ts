export const wpm=(c:number,s:number)=>s>0?Math.round(c/5/(s/60)):0;
export const correct=(a:string,b:string)=>[...a].filter((c,i)=>c===b[i]).length;
export const consistency=(s:number[])=>{if(s.length<2)return 100;const m=s.reduce((a,b)=>a+b,0)/s.length;
if(!m)return 0;return Math.max(0,Math.round(100*(1-Math.sqrt(s.reduce((a,b)=>a+(b-m)**2,0)/s.length)/m)))};
