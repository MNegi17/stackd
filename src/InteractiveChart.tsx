import {useState} from 'react';
import {money} from './model';
type Series={key:string;label:string;color:string};
type Point={name:string;[key:string]:string|number};
export default function InteractiveChart({points,series,bar=false,label}:{points:Point[];series:Series[];bar?:boolean;label:string}){
 const [selection,setSelection]=useState<{key:string;index?:number}|null>(null);
 const selected=series.find(s=>s.key===selection?.key);
 const index=selection?.index;
 const values=points.flatMap(p=>series.map(s=>Number(p[s.key])||0));
 const min=Math.min(0,...values),max=Math.max(1,...values),span=max-min;
 const y=(v:number)=>195-(v-min)/span*170;
 const step=290/Math.max(points.length,1),x=(i:number)=>bar?50+step*(i+.5):50+(points.length>1?i/(points.length-1)*290:145);
 const toggle=(key:string,i?:number)=>setSelection(selection?.key===key&&selection.index===i?null:{key,index:i});
 const keyboard=(e:React.KeyboardEvent,key:string,i?:number)=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();toggle(key,i)}};
 const ticks=Array.from({length:5},(_,i)=>min+span*i/4);
 const format=(v:number)=>Math.abs(v)>=1000?`${Number((v/1000).toFixed(1))}k`:String(Math.round(v));
 return <div className="sk-direct-chart"><svg viewBox="0 0 360 230" aria-label={label}>
 {ticks.map((v,i)=><g key={i} className="sk-chart-grid"><line x1="50" x2="340" y1={y(v)} y2={y(v)}/><text x="43" y={y(v)+3} textAnchor="end">{format(v)}</text></g>)}
 {points.filter((_,i)=>i===0||i===points.length-1||i===Math.floor((points.length-1)/2)).map(p=>{const i=points.indexOf(p);return <text key={i} x={x(i)} y="218" textAnchor={i===0?'start':i===points.length-1?'end':'middle'} className="sk-chart-date">{p.name}</text>})}
 {bar?points.flatMap((p,i)=>series.map((s,j)=>{const value=Number(p[s.key])||0,width=Math.max(1,step*.7/series.length),chosen=selection?.key===s.key&&(selection.index===undefined||selection.index===i);return <rect key={`${i}-${s.key}`} x={x(i)-step*.35+j*width} y={Math.min(y(0),y(value))} width={width*.88} height={Math.abs(y(value)-y(0))} rx="2" fill={s.color} className="sk-chart-bar" role="button" tabIndex={0} aria-label={`${s.label}, ${p.name}: ${money(value)}`} aria-pressed={chosen} onClick={()=>toggle(s.key,i)} onKeyDown={e=>keyboard(e,s.key,i)} style={{transform:chosen?'translateY(-5px)':'none',opacity:selection&&!chosen?0.4:1}}/>})):
 series.map(s=>{const d=points.map((p,i)=>`${i?'L':'M'}${x(i)},${y(Number(p[s.key])||0)}`).join(' '),chosen=selected?.key===s.key;return <g key={s.key} className="sk-chart-line" role="button" tabIndex={0} aria-label={`Select ${s.label}`} aria-pressed={chosen} onClick={()=>toggle(s.key)} onKeyDown={e=>keyboard(e,s.key)} style={{transform:chosen?'translateY(-5px)':'none',opacity:selected&&!chosen?0.35:1}}><path d={d} stroke="transparent" strokeWidth="16" fill="none" className="sk-chart-hit"/><path d={d} stroke={s.color} strokeWidth={chosen?4:2.5} fill="none" pointerEvents="none"/>{points.length===1&&<circle cx={x(0)} cy={y(Number(points[0][s.key])||0)} r="5" fill={s.color}/>}</g>})}
 </svg><div className="sk-chart-legend">{series.map(s=><button type="button" key={s.key} aria-pressed={selected?.key===s.key} onClick={()=>toggle(s.key)}><i style={{background:s.color}}/>{s.label}</button>)}</div>
 <div className="sk-chart-reading" aria-live="polite">{selected?<><span>{selected.label}{index!==undefined&&points[index]?` · ${points[index].name}`:' · total'}</span><strong>{money(index!==undefined&&points[index]?Number(points[index][selected.key])||0:points.reduce((n,p)=>n+(Number(p[selected.key])||0),0))}</strong></>:<span>Tap a {bar?'bar':'line'} to explore</span>}</div></div>;
}
