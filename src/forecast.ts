import {nextDate,today,type Data,type RecordItem} from './model';
const cents=(n=0)=>Math.round(n*100);
export function salaryForecast(data:Data, asOf=today()) {
 const salaries=data.transactions.filter(t=>t.type==='income'&&t.category==='Salary'&&t.recurring&&t.date&&t.date<=asOf);
 const candidates=salaries.map(t=>{let start=t.date!,next=nextDate(start,t.frequency);while(next<=asOf){start=next;next=nextDate(next,t.frequency)}
 // next_date is authoritative when a schedule has been adjusted.
 if(t.next_date&&t.next_date>asOf)next=t.next_date;
 return {start,next};}).sort((a,b)=>a.next.localeCompare(b.next));
 if(!candidates.length)return null;
 const {start,next}=candidates[0];
 const end=new Date(next+'T12:00:00Z');end.setUTCDate(end.getUTCDate()-1);const until=end.toISOString().slice(0,10);
 let income=0,expense=0,scheduled=0;
 const add=(t:RecordItem, projected=false)=>{const n=cents(t.amount);if(t.type==='income')income+=n;else if(t.type==='expense'){expense+=n;if(projected)scheduled+=n;}else if(t.type==='refund'){expense-=n;if(projected)scheduled-=n;}};
 for(const t of data.transactions)if(t.date&&t.date>=start&&t.date<next)add(t);
 const keys=new Set(data.transactions.map(t=>t.occurrence_key).filter(Boolean));
 const project=(r:RecordItem,prefix:string,type:RecordItem['type'])=>{let date=r.next_date||nextDate(r.date!,r.frequency);while(date<next){if(date>=start&&!keys.has(`${prefix}:${r.id}:${date}`))add({...r,type},true);const advanced=nextDate(date,r.frequency);if(advanced<=date)break;date=advanced;}};
 for(const t of data.transactions)if(t.recurring&&t.date)project(t,'transaction',t.type);
 for(const s of data.subscriptions)if(s.status==='Active'&&s.next_date)project(s,'subscription','expense');
 // Bills stay separate until marked paid; recurring bill dates are advanced on payment.
 for(const b of data.bills)if(b.status!=='Paid'&&b.date){let date=b.date;while(date<next){if(date>=start) add({...b,type:'expense'},true);if(!b.recurring)break;const advanced=nextDate(date,b.frequency);if(advanced<=date)break;date=advanced;}}
 return {start,nextSalary:next,until,income:income/100,expenses:expense/100,savings:(income-expense)/100,scheduled:scheduled/100};
}
