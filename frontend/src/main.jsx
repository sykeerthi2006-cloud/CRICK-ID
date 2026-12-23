import React,{useEffect,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {LayoutDashboard,ScanFace,Users,Activity,History,Settings} from 'lucide-react'
import './index.css'
import Identify from './Identify'
import {Dashboard,Players,Performance} from './Data'
import {Records,Config} from './Manage'
const pages=[['Dashboard',LayoutDashboard,Dashboard],['Identify player',ScanFace,Identify],['Player database',Users,Players],['Model performance',Activity,Performance],['Prediction history',History,Records],['Settings',Settings,Config]]
function App(){
  const [i,setI]=useState(0),Page=pages[i][2]
  return <div className="md:flex min-h-screen">
    <nav className="md:w-60 p-4 border-r border-(--line) flex md:block gap-1 overflow-x-auto">
      <div className="md:mb-8"><b className="text-xl tracking-wide">CRICK-ID</b><p className="hidden md:block text-xs opacity-60">Indian Cricket Player Identification & Facial Analysis System</p></div>
      {pages.map(([n,Icon],k)=><button key={n} onClick={()=>setI(k)} aria-current={i===k} className={`flex gap-2 items-center w-full whitespace-nowrap p-2 rounded cursor-pointer ${i===k?'bg-(--panel) text-(--accent)':''}`}><Icon size={17}/>{n}</button>)}
    </nav>
    <main className="flex-1 p-5 md:p-8 max-w-6xl"><h1 className="text-2xl mb-5">{pages[i][0]}</h1><Page/></main>
  </div>
}
createRoot(document.getElementById('root')).render(<App/>)
