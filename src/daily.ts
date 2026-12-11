import {nextDate,today,type Data} from './model';
/** Demo-only equivalent of the database's locked, idempotent catch-up. */
export function catchUpDaily(data:Data,cutoff=today()):Data{
 const transactions=data.transactions.map(r=>({...r}));
 for(const r of [...transactions]){
  if(!r.recurring||r.frequency!=='Daily'||!r.next_date)continue;
  let day=r.next_date;
  while(day<=cutoff){const key=`transaction:${r.id}:${day}`;
   if(!transactions.some(t=>t.occurrence_key===key))transactions.push({...r,id:crypto.randomUUID(),date:day,recurring:false,frequency:'Monthly',next_date:undefined,occurrence_key:key});
   day=nextDate(day,'Daily');
  }
  r.next_date=day;
 }
 return {...data,transactions};
}
