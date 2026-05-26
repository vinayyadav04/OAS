import React, { useEffect, useMemo, useState } from 'react'
import useStore from '../../state/store'
import YAML from 'js-yaml'
import { generateSwaggerYaml } from '../../generator/openapi'
import { validateSwaggerDocument } from '../../validation/swaggerValidator'

export default function Preview(){
  const state = useStore()
  const [validation, setValidation] = useState<{valid:boolean, errors?:string[]}|null>(null)
  const [tab, setTab] = useState<'visual'|'swagger'|'yaml'|'json'>('visual')
  const yaml = useMemo(() => generateSwaggerYaml(state), [state])
  const parsed = useMemo(() => {
    try { return YAML.load(yaml) as any } catch { return null }
  }, [yaml])
  const json = useMemo(() => parsed ? JSON.stringify(parsed, null, 2) : '{}', [parsed])

  useEffect(()=>{
    // validate generated Swagger text
    (async ()=>{
      try{
        const res = await validateSwaggerDocument(parsed)
        setValidation(res)
      }catch(e:any){
        setValidation({valid:false, errors:[String(e)]})
      }
    })()
  },[parsed])

  function download(filename:string, content:string){
    const blob = new Blob([content], {type: 'text/yaml'})
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold">Preview</h3>
        <div className="flex flex-wrap gap-2">
          <button className="btn" onClick={()=>download('swagger.yaml',yaml)}>Download YAML</button>
          <button className="btn" onClick={()=>download('swagger.json',json)}>Download JSON</button>
        </div>
      </div>
      <div className="mb-3">
        {validation ? (
          validation.valid ? <div className="text-sm text-emerald-600">Swagger 2.0: Valid</div> : <div className="text-sm text-[var(--danger)]">We found an issue in the generated Swagger file: {validation.errors?.[0]}</div>
        ) : <div className="text-sm text-muted">Validating...</div>}
      </div>
      <div className="surface-muted p-2 flex flex-wrap gap-2">
        <TabButton active={tab==='visual'} onClick={()=>setTab('visual')}>Visual Documentation</TabButton>
        <TabButton active={tab==='swagger'} onClick={()=>setTab('swagger')}>Swagger Preview</TabButton>
        <TabButton active={tab==='yaml'} onClick={()=>setTab('yaml')}>YAML</TabButton>
        <TabButton active={tab==='json'} onClick={()=>setTab('json')}>JSON</TabButton>
      </div>
      <div className="surface-muted h-[55vh] md:h-[60vh] overflow-auto p-4 text-sm">
        {tab === 'visual' && (
          <div className="space-y-4">
            <div>
              <div className="text-xs text-muted">API Name</div>
              <div className="text-base font-semibold break-words">{state.apiInfo.name || 'Untitled API'}</div>
            </div>
            <div className="text-sm text-muted break-words">{state.apiInfo.description || 'No description yet.'}</div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <Info label="Version" value={state.apiInfo.version || '1.0.0'} />
              <Info label="Base URL" value={state.apiInfo.baseUrl || 'Not set'} />
              <Info label="Authentication" value={state.apiInfo.auth || 'No Login Needed'} />
              <Info label="Endpoints" value={String(state.endpoints.length)} />
            </div>
            <div className="space-y-2">
              {state.endpoints.map(ep => (
                <div key={ep.id} className="surface p-3">
                  <div className="text-xs text-muted">{ep.verb}</div>
                  <div className="font-semibold break-words">{ep.title || ep.path}</div>
                  <div className="text-sm text-muted break-words">{ep.path}</div>
                </div>
              ))}
            </div>
          </div>
        )}
        {tab === 'swagger' && <pre className="whitespace-pre-wrap break-words font-mono">{yaml}</pre>}
        {tab === 'yaml' && <pre className="whitespace-pre-wrap break-words font-mono">{yaml}</pre>}
        {tab === 'json' && <pre className="whitespace-pre-wrap break-words font-mono">{json}</pre>}
      </div>
    </div>
  )
}

function TabButton({active, onClick, children}:{active:boolean, onClick:()=>void, children:React.ReactNode}) {
  return (
    <button onClick={onClick} className={`btn ${active ? 'btn-primary' : ''}`}>{children}</button>
  )
}

function Info({label, value}:{label:string, value:string}) {
  return (
    <div className="surface p-3">
      <div className="text-xs text-muted">{label}</div>
      <div className="text-sm font-medium break-words">{value}</div>
    </div>
  )
}
