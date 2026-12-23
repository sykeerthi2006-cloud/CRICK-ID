import {useState} from 'react'
import {LineChart,Line,XAxis,YAxis,Tooltip,Legend,ResponsiveContainer} from 'recharts'
import {useApi,label,pct} from './api'
const Err=({e})=>e?<p className="text-red-500 mb-3">{e}</p>:null
export function Dashboard(){
  const p=useApi('/players'),m=useApi('/model/metrics'),h=useApi('/history'),s=useApi('/model/status')
  const rows=h.data||[]
  const stats=[['Player classes',p.data?.length],['Training images',p.data?.reduce((a,x)=>a+x.train,0)],['Test accuracy',m.data?pct(m.data.test_accuracy):'Pending'],['Attempts',h.data&&rows.length],['Identified',h.data&&rows.filter(r=>r.status==='identified').length],['Inconclusive',h.data&&rows.filter(r=>r.status!=='identified').length]]
  return <><Err e={s.error}/>{s.data&&!s.data.trained&&<p className="text-amber-500 mb-4">MODEL NOT TRAINED – PLEASE PREPARE DATASET AND TRAIN MODEL.</p>}
    <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">{stats.map(([k,v])=><div className="card" key={k}><p className="opacity-60">{k}</p><p className="text-3xl">{v??'–'}</p></div>)}</div></>
}
export function Players(){
  const {data=[],error}=useApi('/players'),[q,setQ]=useState(''),[f,setF]=useState('all')
  const list=data.filter(x=>label(x.name).toLowerCase().includes(q.toLowerCase())&&(f==='all'||x.trained===(f==='yes')))
  return <><Err e={error}/><input placeholder="Search players" value={q} onChange={e=>setQ(e.target.value)} className="mr-2 mb-4"/>
    <select value={f} onChange={e=>setF(e.target.value)}><option value="all">All</option><option value="yes">In model</option><option value="no">Not in model</option></select>
    {!list.length&&<p>No players to show. Add folders under dataset/raw.</p>}
    <div className="grid sm:grid-cols-3 gap-3">{list.map(x=><div className="card" key={x.name}><h2 className="text-lg">{label(x.name)}</h2><p>{x.raw} raw, {x.train} training images</p><p className={x.trained?'text-emerald-500':'text-amber-500'}>{x.trained?'In trained model':'Not trained'}</p></div>)}</div></>
}
export function Performance(){
  const {data:m,error}=useApi('/model/metrics')
  if(!m) return <><Err e={error}/><p>Training is pending. Metrics appear after a real training run.</p></>
  const h=m.history,rows=h.loss.map((_,i)=>({epoch:i+1,...Object.fromEntries(Object.keys(h).map(k=>[k,h[k][i]]))}))
  return <div className="space-y-4">
    {['accuracy','loss'].map(k=><div className="card h-72" key={k}><ResponsiveContainer><LineChart data={rows}><XAxis dataKey="epoch"/><YAxis/><Tooltip contentStyle={{background:'var(--panel)'}}/><Legend/><Line dataKey={k} name={'Training '+k} stroke="#35c5e0"/><Line dataKey={'val_'+k} name={'Validation '+k} stroke="#e8a23a"/></LineChart></ResponsiveContainer></div>)}
    <div className="card overflow-x-auto"><h2>Classification report (test accuracy {pct(m.test_accuracy)})</h2><table className="w-full"><thead><tr><th>Player</th><th>Precision</th><th>Recall</th><th>F1-score</th><th>Images</th></tr></thead><tbody>{m.classes.map(c=><tr key={c}><td>{label(c)}</td>{['precision','recall','f1-score'].map(k=><td key={k}>{pct(m.report[c][k])}</td>)}<td>{m.report[c].support}</td></tr>)}</tbody></table></div>
    <div className="card overflow-x-auto"><h2>Confusion matrix (rows actual, columns predicted)</h2><table><thead><tr><th/>{m.classes.map(c=><th key={c}>{label(c)}</th>)}</tr></thead><tbody>{m.confusion_matrix.map((r,i)=><tr key={i}><th>{label(m.classes[i])}</th>{r.map((v,j)=><td key={j}>{v}</td>)}</tr>)}</tbody></table></div>
  </div>
}
