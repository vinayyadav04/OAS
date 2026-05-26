import React from 'react'

export default function Toggle({on, onChange}:{on:boolean, onChange:(v:boolean)=>void}){
  return (
    <button aria-pressed={on} onClick={()=>onChange(!on)} className={`w-12 h-6 rounded-full p-1 transition-colors ${on? 'bg-[var(--primary)]':'bg-[var(--surface-hover)]'}`}>
      <div className={`w-4 h-4 rounded-full bg-[var(--surface)] border border-[var(--border)] shadow transform transition-transform ${on? 'translate-x-6':'translate-x-0'}`}></div>
    </button>
  )
}
