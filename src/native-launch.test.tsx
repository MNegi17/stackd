// @vitest-environment jsdom
import {afterEach,beforeEach,it,expect,vi} from 'vitest';
import {render,screen,act,cleanup} from '@testing-library/react';
import App from './App';
import {emptyData} from './model';
const state=vi.hoisted(()=>({session:null as null|{user:{id:string}},callback:undefined as undefined|((e:string,s:unknown)=>void)}));
vi.mock('./native',()=>({isNative:()=>true,authRedirect:()=> 'https://example.com'}));
vi.mock('./data',()=>({configured:true,supabase:{auth:{getSession:async()=>({data:{session:state.session},error:null}),onAuthStateChange:(cb:(e:string,s:unknown)=>void)=>{state.callback=cb;queueMicrotask(()=>cb('INITIAL_SESSION',state.session));return {data:{subscription:{unsubscribe:vi.fn()}}}}},from:()=>({select:()=>({eq:()=>({single:async()=>({data:{name:"Manan Negi",notifications:false}})})})})},readData:async()=>emptyData(),rpc:async()=>true,saveRecord:vi.fn(),deleteRecords:vi.fn()}));
vi.mock('recharts',async()=>({...await vi.importActual<typeof import('recharts')>('recharts'),ResponsiveContainer:()=>null}));
beforeEach(()=>{vi.useFakeTimers();state.session=null;localStorage.clear();window.history.replaceState({},'', '/');window.scrollTo=vi.fn()});
afterEach(()=>{cleanup();vi.useRealTimers()});
it('shows the two-second splash then login, never the landing page',async()=>{
 render(<App/>);expect(screen.getByRole('status',{name:'Opening stackd'})).toBeTruthy();
 await act(async()=>{await vi.advanceTimersByTimeAsync(1999)});expect(screen.getByRole('status',{name:'Opening stackd'})).toBeTruthy();
 await act(async()=>{await vi.advanceTimersByTimeAsync(1)});expect(screen.queryByRole('status',{name:'Opening stackd'})).toBeNull();expect(screen.getByLabelText('Email address')).toBeTruthy();expect(screen.queryByText('Ready to stack?')).toBeNull();
});
it('restores an existing session into the dashboard after the splash',async()=>{
 state.session={user:{id:'returning-user'}};render(<App/>);
 await act(async()=>{await vi.advanceTimersByTimeAsync(2000)});
 expect(screen.getByRole('heading',{name:'Hello, Manan'})).toBeTruthy();expect(screen.queryByText(/Hello, Manan Negi/)).toBeNull();expect(window.location.pathname).toBe('/app');expect(screen.queryByLabelText('Email address')).toBeNull();expect(screen.getByRole('button',{name:'Add transaction'})).toBeTruthy();
 await act(async()=>{state.callback?.('TOKEN_REFRESHED',state.session)});expect(window.location.pathname).toBe('/app');
 await act(async()=>{state.callback?.('SIGNED_OUT',null)});expect(screen.getByLabelText('Email address')).toBeTruthy();expect(window.location.pathname).toBe('/login');
});
