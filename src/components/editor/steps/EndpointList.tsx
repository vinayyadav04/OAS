import React from 'react'
import useStore from '../../../state/store'
import EndpointEditor from './EndpointEditor'

export default function EndpointList(){
  const endpoints = useStore(s=>s.endpoints)
  const selectedId = useStore(s=>s.selectedEndpointId)
  const select = useStore(s=>s.selectEndpoint)

  return (
    <section className="surface-muted p-4 md:p-5">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Endpoints</h3>
        <div className="text-xs text-muted">{endpoints.length} endpoints</div>
      </div>
      <div className="mt-4 space-y-4">
        <div className="surface p-3">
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
        <div className="surface p-3 md:p-4">
          {selectedId ? <EndpointEditor id={selectedId} /> : <div className="text-muted">No endpoint selected. Select or create one.</div>}
        </div>
      </div>
    </section>
  )
}
