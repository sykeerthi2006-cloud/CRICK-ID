import {useEffect,useState} from 'react'
import {api,label,pct} from './api'
export default function Identify(){
  const [file,setFile]=useState(),[url,setUrl]=useState(),[res,setRes]=useState(),[msg,setMsg]=useState(''),[busy,setBusy]=useState(false)
  useEffect(()=>{if(!file)return setUrl();const u=URL.createObjectURL(file);setUrl(u);return()=>URL.revokeObjectURL(u)},[file])
  const pick=f=>{if(!f||busy)return;setRes();if(!['image/jpeg','image/png'].includes(f.type))return setMsg('Choose a JPG or PNG image.');setMsg('');setFile(f)}
  async function run(){
    setBusy(true);setMsg('');setRes()
    const body=new FormData();body.append('file',file)
    try{setRes(await api('/identify',{method:'POST',body}))}catch(e){setMsg(e.message)}
    setBusy(false)
  }
  return <div className="grid lg:grid-cols-2 gap-5">
    <div className="card" onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();pick(e.dataTransfer.files[0])}}>
      <div className="border border-dashed border-(--line) rounded p-4 min-h-72 grid place-items-center">
        {url?<img src={url} alt="Uploaded" className="max-h-80"/>:<p>Drop a JPG or PNG here, or browse below</p>}
      </div>
      <input type="file" accept=".jpg,.jpeg,.png" aria-label="Browse image" key={file?.name||'none'} onChange={e=>pick(e.target.files[0])} className="my-3 w-full"/>
      <button className="btn mr-2" disabled={!file||busy} onClick={run}>{busy?'Analysing…':'Identify player'}</button>
      <button className="btn" disabled={!file||busy} onClick={()=>{setFile();setRes();setMsg('')}}>Remove image</button>
    </div>
    <div className="card" aria-live="polite">
      {msg&&<p className="text-red-500">{msg}</p>}
      {busy&&<p className="animate-pulse">Detecting face and classifying…</p>}
      {!res&&!busy&&!msg&&<p className="opacity-60">Results appear here after analysis.</p>}
      {res&&<>
        <div className="flex gap-4 mb-4"><img src={res.face} alt="Detected face" className="w-28 h-28 rounded"/>
        {res.identified?<div className="text-emerald-500"><h2 className="text-2xl">{label(res.predictions[0].player)}</h2><p>Confidence {pct(res.predictions[0].confidence)}</p></div>
        :<p className="text-amber-500">IDENTIFICATION INCONCLUSIVE – PLEASE PROVIDE A CLEARER IMAGE.</p>}</div>
        {res.faces>1&&<p className="text-amber-500">{res.faces} faces found. The largest was analysed.</p>}
        <h3 className="mb-2">Top predictions</h3>
        {res.predictions.map(p=><div key={p.player} className="mb-2"><div className="flex justify-between"><span>{label(p.player)}</span><span>{pct(p.confidence)}</span></div><progress className="w-full" max="1" value={p.confidence}/></div>)}
      </>}
    </div>
  </div>
}
