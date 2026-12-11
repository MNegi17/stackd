import {useState} from 'react';
import {money,spending,type RecordItem} from './model';
const palette=['#30E48D','#C8F53C','#61A4F4','#E8BF79','#A59ACD','#F08D9F'];
const point=(r:number,a:number)=>[120+r*Math.cos(a*Math.PI/180),120+r*Math.sin(a*Math.PI/180)];
export default function CategoryDonut({rows}:{rows:RecordItem[]}){
 const [selected,setSelected]=useState<string|null>(null);
 const groups=[...new Set(rows.filter(r=>r.type==='expense'||r.type==='refund').map(r=>r.category||'Other'))].map(name=>({name,value:spending(rows,name)})).filter(r=>r.value>0).sort((a,b)=>b.value-a.value);
 const total=groups.reduce((n,g)=>n+g.value,0),active=groups.find(g=>g.name===selected);
 let angle=-90;
 return total?<><div className="donut sk-interactive-donut"><svg viewBox="0 0 240 240" aria-label="Spending by category">
 {groups.map((g,i)=>{const sweep=g.value/total*360,gap=Math.min(3,sweep/4),a=angle+gap/2,b=angle+sweep-gap/2,mid=angle+sweep/2;angle+=sweep;const outerA=point(98,a),outerB=point(98,b),innerB=point(75,b),innerA=point(75,a),large=b-a>180?1:0;const path=`M${outerA} A98,98 0 ${large} 1 ${outerB} L${innerB} A75,75 0 ${large} 0 ${innerA} Z`;const chosen=active?.name===g.name;const toggle=()=>setSelected(chosen?null:g.name);return <path key={g.name} d={path} fill={palette[i%palette.length]} role="button" tabIndex={0} aria-label={`${g.name}: ${money(g.value)}`} aria-pressed={chosen} onClick={toggle} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();toggle()}}} style={{transform:chosen?`translate(${Math.cos(mid*Math.PI/180)*7}px,${Math.sin(mid*Math.PI/180)*7}px)`:'translate(0,0)'}}/>})}
 </svg><div className="donut-center" aria-live="polite"><strong>{money(active?.value??total)}</strong><small>{active?.name??'Total spending'}</small></div></div><div className="category-legend">{groups.map((g,i)=><div key={g.name}><span><i style={{background:palette[i%palette.length]}}/>{g.name}</span><strong>{Math.round(g.value/total*100)}%</strong></div>)}</div></>:<p className="muted">Your expense categories will appear here.</p>;
}
