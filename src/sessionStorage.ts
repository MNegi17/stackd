import {Capacitor,registerPlugin} from '@capacitor/core';
const secure=registerPlugin<{get:(options:{key:string})=>Promise<{value:string|null}>;set:(options:{key:string;value:string})=>Promise<void>;remove:(options:{key:string})=>Promise<void>}>('StackdSession');
export const nativeSessionStorage={
 async getItem(key:string){return (await secure.get({key})).value},
 async setItem(key:string,value:string){await secure.set({key,value})},
 async removeItem(key:string){await secure.remove({key})},
};
export const sessionStorage=Capacitor.isNativePlatform()?nativeSessionStorage:undefined;
