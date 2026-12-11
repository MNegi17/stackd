export default function NativeSplash({restoring=false}:{restoring?:boolean}){
 return <div className="sk-native-splash" role="status" aria-label="Opening stackd"><div className="sk-splash-logo"><img src="/icon.svg" alt=""/><img src="/brand/stackd-lockup-on-dark.svg" alt="stackd"/></div><p>Stack more. Stress less.</p><div className="sk-splash-progress" aria-hidden="true"><i/></div>{restoring&&<small>Restoring your session…</small>}</div>
}
