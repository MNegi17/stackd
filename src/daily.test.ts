import {describe,it,expect} from 'vitest';
import {catchUpDaily} from './daily';
import {emptyData,nextDate} from './model';
describe('daily expense schedules',()=>{
 it('rolls over month, leap day and year',()=>{expect(nextDate('2028-02-28','Daily')).toBe('2028-02-29');expect(nextDate('2028-02-29','Daily')).toBe('2028-03-01');expect(nextDate('2026-12-31','Daily')).toBe('2027-01-01')});
 it('catches up once per missed date without mutating the source',()=>{
  const data=emptyData();data.transactions=[{id:'daily',name:'Usual spending',amount:1000,type:'expense',date:'2026-12-08',recurring:true,frequency:'Daily',next_date:'2026-12-09'}];
  const result=catchUpDaily(data,'2026-12-11');expect(result.transactions).toHaveLength(4);expect(result.transactions.reduce((n,t)=>n+(t.amount||0),0)).toBe(4000);expect(result.transactions[0].next_date).toBe('2026-12-12');expect(data.transactions).toHaveLength(1);expect(catchUpDaily(result,'2026-12-11')).toEqual(result);
 });
 it('does not accrue paused schedules',()=>{const data=emptyData();data.transactions=[{id:'paused',name:'Paused',amount:1000,recurring:false,frequency:'Daily',next_date:'2026-12-01'}];expect(catchUpDaily(data,'2026-12-10').transactions).toHaveLength(1)});
 it('skips an existing occurrence when the cursor is stale',()=>{const data=emptyData();data.transactions=[{id:'daily',name:'Estimate',recurring:true,frequency:'Daily',next_date:'2026-12-10'},{id:'existing',name:'Estimate',occurrence_key:'transaction:daily:2026-12-10'}];expect(catchUpDaily(data,'2026-12-10').transactions).toHaveLength(2)});
});
