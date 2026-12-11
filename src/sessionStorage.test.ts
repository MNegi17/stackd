import {it,expect,vi} from 'vitest';
const plugin=vi.hoisted(()=>({get:vi.fn(async()=>({value:'restored-session'})),set:vi.fn(async()=>{}),remove:vi.fn(async()=>{})}));
vi.mock('@capacitor/core',()=>({Capacitor:{isNativePlatform:()=>true},registerPlugin:()=>plugin}));
import {sessionStorage} from './sessionStorage';
it('persists and clears native sessions through the secure plugin',async()=>{await sessionStorage!.setItem('auth','session');expect(plugin.set).toHaveBeenCalledWith({key:'auth',value:'session'});expect(await sessionStorage!.getItem('auth')).toBe('restored-session');await sessionStorage!.removeItem('auth');expect(plugin.remove).toHaveBeenCalledWith({key:'auth'})});
