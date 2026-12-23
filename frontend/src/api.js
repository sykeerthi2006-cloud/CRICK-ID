import {useEffect,useState} from 'react'
export async function api(path,opts){
  const r=await fetch('/api'+path,opts).catch(()=>{throw Error('Backend is not reachable')})
  const d=await r.json().catch(()=>({}))
  if(!r.ok) throw Error(typeof d.detail==='string'?d.detail:'Request failed. Check that the backend is running.')
  return d
}
export function useApi(path){
  const [data,set]=useState(),[error,err]=useState(''),[n,setN]=useState(0)
  useEffect(()=>{api(path).then(d=>{set(d);err('')},e=>err(e.message))},[path,n])
  return {data,error,reload:()=>setN(x=>x+1)}
}
export const label=s=>s.replaceAll('_',' ')
export const pct=v=>(v*100).toFixed(1)+'%'
