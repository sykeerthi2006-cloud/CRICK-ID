import {useState} from 'react'
import {api,useApi,label,pct} from './api'
export function Records(){
  const {data=[],error,reload}=useApi('/history'),[q,setQ]=useState(''),[f,setF]=useState('')
  const rows=data.filter(r=>(r.filename+label(r.player)).toLowerCase().includes(q.toLowerCase())&&(!f||r.status===f))
  const del=path=>api(path,{method:'DELETE'}).then(reload,e=>alert(e.message))
  function csv(){
    const cell=v=>'"'+String(v).replace(/^[=+\-@]/,"'$&").replaceAll('"','""')+'"'
    const keys=['filename','player','confidence','status','created']
    const a=document.createElement('a')
    a.href=URL.createObjectURL(new Blob([[keys,...rows.map(r=>keys.map(k=>r[k]))].map(r=>r.map(cell).join(',')).join('\n')]))
    a.download='crick-id-history.csv';a.click()
  }
  return <div className="card overflow-x-auto"><p className="text-red-500">{error}</p>
    <div className="flex flex-wrap gap-2 mb-3"><input placeholder="Search" value={q} onChange={e=>setQ(e.target.value)}/>
    <select value={f} onChange={e=>setF(e.target.value)}><option value="">All statuses</option><option>identified</option><option>inconclusive</option></select>
    <button className="btn" onClick={csv} disabled={!rows.length}>Export CSV</button>
    <button className="btn" onClick={()=>confirm('Clear all history?')&&del('/history')} disabled={!data.length}>Clear history</button></div>
    {!rows.length?<p>No records.</p>:<table className="w-full"><thead><tr><th>File</th><th>Player</th><th>Confidence</th><th>Date</th><th>Status</th><th/></tr></thead><tbody>{rows.map(r=><tr key={r.id}><td>{r.filename}</td><td>{label(r.player)}</td><td>{pct(r.confidence)}</td><td>{new Date(r.created).toLocaleString()}</td><td>{r.status}</td><td><button className="btn" onClick={()=>del('/history/'+r.id)}>Delete</button></td></tr>)}</tbody></table>}
  </div>
}
export function Config(){
  const {data:s,error,reload}=useApi('/model/status'),[t,setT]=useState(),[msg,setMsg]=useState('')
  const send=(path,method,body,ok)=>api(path,{method,headers:{'Content-Type':'application/json'},body}).then(()=>{setMsg(ok);reload()},e=>setMsg(e.message))
  if(!s) return <p>{error||'Loading…'}</p>
  const v=t??s.threshold
  return <div className="card space-y-4">
    <button className="btn" onClick={()=>document.documentElement.classList.toggle('light')}>Switch light/dark theme</button>
    <label className="block">Confidence threshold: {pct(v)}<input type="range" min="0.3" max="0.99" step="0.01" value={v} onChange={e=>setT(+e.target.value)} className="block w-64"/></label>
    <button className="btn" onClick={()=>send('/settings','PUT',JSON.stringify({threshold:v}),'Threshold saved')}>Save threshold</button>
    <p>Model: {s.model}<br/>Status: {s.training?'Training':s.failed?'Training failed, see results/training.log':s.trained?'Ready':'Not trained'}<br/>Dataset location: {s.dataset}<br/>CRICK-ID 1.0</p>
    <button className="btn mr-2" disabled={s.training} onClick={()=>send('/model/train','POST',undefined,'Training started')}>Train model</button>
    <button className="btn" onClick={reload}>Refresh status</button><p>{msg}</p>
  </div>
}
