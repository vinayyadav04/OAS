import React from 'react'
import useStore from '../state/store'

export default function Sidebar(){
  const api = useStore(s=>s.apiInfo)
  const endpoints = useStore(s=>s.endpoints)
  const selectedId = useStore(s=>s.selectedEndpointId)
  const select = useStore(s=>s.selectEndpoint)
  return (
    <aside className="surface w-full lg:w-80 xl:w-96 p-4 overflow-auto">
      <div className="mb-4">
        <div className="text-sm text-muted">API</div>
        <div className="text-lg font-semibold break-words">{api.name || 'Untitled API'}</div>
        <div className="text-xs text-muted break-words">{api.description || 'Start with basic info'}</div>
      </div>
      <div>
        <div className="text-xs text-muted mb-2">Endpoints</div>
        <div className="flex flex-col gap-2">
          {endpoints.map(ep=> (
            <button key={ep.id} onClick={()=>select(ep.id)} className={`surface-muted text-left p-3 hover:bg-[var(--surface-hover)] ${selectedId===ep.id ? 'ring-2 ring-[var(--focus)]' : ''}`}>
              <div className="font-medium break-words">{ep.title || ep.path || 'New Endpoint'}</div>
              <div className="text-xs text-muted break-words">{ep.verb} {ep.path}</div>
            </button>
          ))}
          <button className="btn mt-1" onClick={()=>useStore.getState().addEndpoint()}>+ Add Endpoint</button>
        </div>
      </div>
    </aside>
  )
}
