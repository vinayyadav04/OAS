import React, {useRef} from 'react'
import {useTheme} from './ThemeProvider'
import Toggle from './ui/Toggle'
import useStore from '../state/store'

export default function Header(){
  const {dark, toggle} = useTheme()
  const fileRef = useRef<HTMLInputElement|null>(null)
  const importOpenApi = useStore(s=>s.importOpenApi)

  function handleFile(e: React.ChangeEvent<HTMLInputElement>){
    const f = e.target.files && e.target.files[0]
    if(!f) return
    const reader = new FileReader()
    reader.onload = ()=>{
      try{
        const txt = String(reader.result || '')
        importOpenApi(txt)
      }catch(err){
        alert('Failed to import file')
      }
    }
    reader.readAsText(f)
  }

  return (
    <header className="surface mx-4 mt-4 px-4 py-3">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-start gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-[var(--primary)] text-[var(--primary-contrast)] flex items-center justify-center font-bold shrink-0">OV</div>
          <div className="min-w-0">
            <div className="text-base md:text-lg font-semibold leading-tight break-words">Create APIs Without Technical Knowledge</div>
            <div className="text-xs md:text-sm text-muted break-words">Design APIs visually and export professional OpenAPI files.</div>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button className="btn btn-primary">Create API</button>
          <label className="btn cursor-pointer">Import
            <input ref={fileRef} type="file" accept=".yaml,.yml,.json" onChange={handleFile} className="hidden" />
          </label>
          <button onClick={()=>useStore.getState().undo()} className="btn">Undo</button>
          <button onClick={()=>useStore.getState().redo()} className="btn">Redo</button>
          <div className="surface-muted flex items-center gap-2 px-2 py-1">
            <span className="text-xs text-muted">{dark? 'Dark':'Light'}</span>
            <Toggle on={dark} onChange={()=>toggle()} />
          </div>
        </div>
      </div>
    </header>
  )
}
