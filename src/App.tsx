import {useEffect,useRef,useState} from 'react';import {createRoot} from 'react-dom/client';
import {wpm,correct,consistency} from './stats';import {Keyboard,BarChart3,Settings,RotateCcw} from 'lucide-react';
import '@fontsource/outfit/400.css';import '@fontsource/outfit/600.css';import '@fontsource/jetbrains-mono/400.css';import './app.css';
const W='the of and to in is you that it he was for on are as with his they at be this have from or one had by word but not what all were we when your can said there use each which she do how their if will up other about out many then them these so some her would make like him into time has look two more write go see number way could people than first water been call who oil now find long down day did get come made may part'.split(' ');
const Q=['A journey is rarely measured by the distance covered, but by the patience it takes to keep walking when the road looks the same for hours.','Good tools disappear in the hand. You stop noticing the keys and the screen, and what remains is only the thought you are trying to set down.'];
type R={at:number,mode:string,wpm:number,raw:number,acc:number,cons:number,good:number,bad:number,total:number,words:number,sec:number,series:number[]};
const load=<T,>(k:string,d:T):T=>{try{return JSON.parse(localStorage.getItem(k)!)??d}catch{return d}};
const save=(k:string,v:unknown)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{/* unavailable */}};
const D={theme:'dark',accent:'#ffb454',size:28,live:true,punct:false,nums:false};
const make=(n:number,s:typeof D)=>Array.from({length:n},(_,i)=>{let w=s.nums&&Math.random()<.1?String(Math.random()*1000|0):W[Math.random()*W.length|0];return s.punct&&i%9===8?w+',.?!'[Math.random()*4|0]:w}).join(' ');
const Graph=({d,label}:{d:number[],label:string})=>{const top=Math.ceil(Math.max(...d,10)/10)*10,pts=d.map((v,i)=>`${i/Math.max(d.length-1,1)*100},${40-v/top*40}`).join(' ');
return <figure className="card"><figcaption>{label}</figcaption>{d.length<2?<p className="muted">Needs at least two points.</p>:<div className="chart"><div><span>{top}</span><span>{top/2}</span><span>0</span></div><svg viewBox="0 0 100 40" preserveAspectRatio="none" role="img" aria-label={label}><polygon points={`0,40 ${pts} 100,40`}/><polyline points={pts}/></svg></div>}</figure>};
const Cards=({o}:{o:Record<string,string|number>})=><div className="cards">{Object.entries(o).map(([k,v])=><div className="card" key={k}><span>{k}</span><b>{v}</b></div>)}</div>;
function Test({s,add,past}:{s:typeof D,add:(r:R)=>void,past:R[]}){
 const [mode,setMode]=useState('time'),[n,setN]=useState(30),[custom,setCustom]=useState('');
 const fresh=()=>mode==='quote'?Q[Math.random()*Q.length|0]:mode==='custom'?custom.trim().replace(/\s+/g,' '):make(mode==='words'?n:80,s);
 const [text,setText]=useState(fresh),[typed,setTyped]=useState(''),[sec,setSec]=useState(0),[res,setRes]=useState<R|null>(null),[best,setBest]=useState(0);
 const blank=()=>({start:0,keys:0,miss:0,last:0,series:[] as number[],typed:'',done:false});
 const g=useRef(blank()),input=useRef<HTMLInputElement>(null),caret=useRef<HTMLSpanElement>(null);
 const reset=()=>{g.current=blank();setText(fresh());setTyped('');setSec(0);setRes(null);setTimeout(()=>input.current?.focus())};
 useEffect(reset,[mode,n,s.punct,s.nums]);
 useEffect(()=>{const f=(e:KeyboardEvent)=>{if(e.key==='Escape'){e.preventDefault();reset()}};addEventListener('keydown',f);return()=>removeEventListener('keydown',f)});
 const [pos,setPos]=useState({x:0,y:0,h:0}),[focus,setFocus]=useState(true);
 useEffect(()=>{const e=caret.current;if(e)setPos({x:e.offsetLeft,y:e.offsetTop,h:e.offsetHeight})},[typed,text,s.size,res]);
 const id=mode==='time'||mode==='words'?`${mode} ${n}`:mode;
 const finish=(t:number)=>{const c=g.current;if(c.done||!c.start)return;c.done=true;
  const good=correct(c.typed,text),part=t-Math.floor(t);if(part>.3||!c.series.length)c.series.push(wpm(c.typed.length-c.last,part||t));
  const r={at:Date.now(),mode:id,wpm:wpm(good,t),raw:wpm(c.typed.length,t),acc:c.keys?Math.round(100*(c.keys-c.miss)/c.keys):0,cons:consistency(c.series),good,bad:c.typed.length-good,total:c.keys,words:c.typed.trim().split(' ').length,sec:Math.round(t*10)/10,series:c.series};
  setBest(Math.max(0,...past.filter(h=>h.mode===id).map(h=>h.wpm)));setRes(r);add(r)};
 useEffect(()=>{const i=setInterval(()=>{const c=g.current;if(!c.start||c.done)return;const t=(performance.now()-c.start)/1000;
  while(c.series.length<Math.floor(mode==='time'?Math.min(t,n):t)){c.series.push(wpm(c.typed.length-c.last,1));c.last=c.typed.length}
  setSec(t);if(mode==='time'&&t>=n)finish(n)},100);return()=>clearInterval(i)});
 const type=(v:string)=>{const c=g.current;if(c.done||v.length>text.length||(!c.start&&!v))return;c.start||=performance.now();
  for(let i=c.typed.length;i<v.length;i++){c.keys++;if(v[i]!==text[i])c.miss++}
  c.typed=v;setTyped(v);
  if((mode==='time'||mode==='practice')&&text.length-v.length<100)setText(text+' '+make(40,s));
  else if(v.length===text.length)finish((performance.now()-c.start)/1000)};
 const num=(x:string)=>{if(x)setN(Math.min(1000,Math.max(1,+x|0)))};
 const line=s.size*1.7;
 return <main className="fade" key={res?'r':'t'}>
  {!res&&<div className={'bar'+(sec>0?' dim':'')}>
   <div className="seg">{['time','words','practice','quote','custom'].map(m=><button key={m} aria-pressed={mode===m} onClick={()=>{setMode(m);setN(m==='words'?25:30)}}>{m}</button>)}</div>
   {(mode==='time'||mode==='words')&&<div className="seg">{(mode==='time'?[15,30,60,120]:[10,25,50,100,200]).map(x=><button key={x} aria-pressed={n===x} onClick={()=>setN(x)}>{x}</button>)}<input type="number" min="1" max="1000" placeholder="custom" aria-label="Custom length" onKeyDown={e=>e.key==='Enter'&&num(e.currentTarget.value)} onBlur={e=>num(e.target.value)}/></div>}
  </div>}
  {!res&&mode==='custom'&&<div className="card"><textarea rows={3} value={custom} onChange={e=>setCustom(e.target.value)} placeholder="Paste your text here"/><button className="primary" onClick={reset}>Use this text</button></div>}
  {res?<section>
   <div className="hero"><div><span>wpm</span><h1>{res.wpm}</h1><span>accuracy</span><h1>{res.acc}%</h1></div><Graph d={res.series} label="Raw WPM each second"/></div>
   <p className="muted">{res.wpm>best?'New personal best for this mode.':`Your best in this mode is ${best} wpm.`}</p>
   <Cards o={{Mode:res.mode,Raw:res.raw,Consistency:res.cons+'%',Characters:`${res.good} / ${res.bad}`,'Keys typed':res.total,Time:res.sec+'s'}}/>
   <button className="primary" autoFocus onClick={reset}>Next test</button></section>
  :<section onClick={()=>input.current?.focus()}>
   <div className="live"><b>{mode==='time'?Math.max(0,Math.ceil(n-sec)):mode==='words'?`${typed.split(' ').length-1}/${n}`:Math.floor(sec)}</b>{s.live&&sec>0&&<span>{wpm(correct(typed,text),sec)} wpm, {Math.round(100*(1-g.current.miss/(g.current.keys||1)))}% accuracy</span>}</div>
   <input ref={input} className="ghost" value={typed} onChange={e=>type(e.target.value)} onFocus={()=>setFocus(true)} onBlur={()=>setFocus(false)} onPaste={e=>e.preventDefault()} autoFocus autoCapitalize="off" autoCorrect="off" spellCheck={false} aria-label="Type the text shown"/>
   <div className={'stage'+(focus?'':' blur')} style={{height:line*3,fontSize:s.size}}>
    <div className="words" style={{transform:`translateY(-${Math.max(0,pos.y-line*1.5)}px)`}}>
     <i className={'caret'+(sec?'':' blink')} style={{transform:`translate(${pos.x}px,${pos.y}px)`,height:pos.h}}/>
     {[...text].map((c,i)=><span key={i} ref={i===typed.length?caret:null} className={i<typed.length?typed[i]===c?'ok':'no':''}>{c}</span>)}
    </div>{!focus&&<p>Click here to keep typing</p>}
   </div>
   <div className="foot"><button onClick={reset} aria-label="Restart"><RotateCcw/></button>{mode==='practice'&&<button className="primary" onClick={()=>finish((performance.now()-g.current.start)/1000)}>Finish practice</button>}<span className="muted"><kbd>Esc</kbd> restarts</span></div>
  </section>}
 </main>}

function App(){
 const [path,setPath]=useState(location.pathname),[s,setS]=useState(()=>({...D,...load('settings',D)})),[h,setH]=useState<R[]>(()=>load('history',[])),[ask,setAsk]=useState(false);
 useEffect(()=>{const f=()=>setPath(location.pathname);addEventListener('popstate',f);return()=>removeEventListener('popstate',f)},[]);
 useEffect(()=>{save('settings',s);document.body.dataset.theme=s.theme;document.body.style.setProperty('--accent',s.accent)},[s]);
 useEffect(()=>save('history',h),[h]);
 const go=(p:string)=>{history.pushState(null,'',p);setPath(p);setAsk(false)};
 const avg=(k:'wpm'|'acc')=>Math.round(h.reduce((a,r)=>a+r[k],0)/h.length);
 const bests=h.reduce<Record<string,number>>((o,r)=>({...o,[r.mode]:Math.max(o[r.mode]??0,r.wpm)}),{});
 const icons=[['/','Test',Keyboard],['/stats','Statistics',BarChart3],['/settings','Settings',Settings]] as const;
 return <div className="shell"><header><a onClick={()=>go('/')}>ink<em>run</em></a><nav>{icons.map(([p,l,I])=><button key={p} aria-pressed={path===p} onClick={()=>go(p)}><I size={18}/><span>{l}</span></button>)}</nav></header>
 {path==='/stats'?<main className="fade"><h2>Your statistics</h2>{!h.length?<div className="card"><p>No tests yet. Finish one and your progress appears here.</p><button className="primary" onClick={()=>go('/')}>Start typing</button></div>:<>
  <Cards o={{'Best WPM':Math.max(...h.map(r=>r.wpm)),'Average WPM':avg('wpm'),'Average accuracy':avg('acc')+'%',Tests:h.length,'Words typed':h.reduce((a,r)=>a+r.words,0)}}/>
  <Graph d={h.map(r=>r.wpm)} label="WPM progression"/><Graph d={h.map(r=>r.acc)} label="Accuracy progression"/>
  <h2>Personal records</h2><Cards o={bests}/>
  <h2>Recent tests</h2><div className="card scroll"><table><thead><tr><th>Date</th><th>Mode</th><th>WPM</th><th>Raw</th><th>Accuracy</th></tr></thead><tbody>{[...h].reverse().slice(0,50).map(r=><tr key={r.at}><td>{new Date(r.at).toLocaleString()}</td><td>{r.mode}</td><td>{r.wpm}</td><td>{r.raw}</td><td>{r.acc}%</td></tr>)}</tbody></table></div></>}</main>
 :path==='/settings'?<main className="fade"><h2>Settings</h2><div className="card">
  <label>Theme<select value={s.theme} onChange={e=>setS({...s,theme:e.target.value})}><option value="dark">Midnight ink</option><option value="amoled">AMOLED black</option></select></label>
  <label>Accent colour<input type="color" value={s.accent} onChange={e=>setS({...s,accent:e.target.value})}/></label>
  <label>Text size<input type="range" min="20" max="40" value={s.size} onChange={e=>setS({...s,size:+e.target.value})}/></label>
  {([['live','Live WPM and accuracy'],['punct','Punctuation'],['nums','Numbers']] as const).map(([k,l])=><label key={k}>{l}<input type="checkbox" checked={s[k]} onChange={e=>setS({...s,[k]:e.target.checked})}/></label>)}
  </div><div className="foot"><button onClick={()=>setS(D)}>Reset settings</button><button onClick={()=>{if(ask)setH([]);setAsk(!ask)}}>{ask?'Press again to delete all statistics':'Reset statistics'}</button></div></main>
 :<Test s={s} past={h} add={r=>setH(x=>[...x,r].slice(-500))}/>}</div>}
createRoot(document.getElementById('root')!).render(<App/>);
