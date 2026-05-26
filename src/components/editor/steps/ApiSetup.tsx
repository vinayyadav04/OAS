import React from 'react'
import useStore from '../../../state/store'

export default function ApiSetup(){
  const api = useStore(s=>s.apiInfo)
  const set = useStore(s=>s.setApiInfo)
  return (
    <section className="surface-muted p-4 md:p-5">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Basic API Setup</h3>
      </div>
      <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="text-xs text-muted">API Name</label>
          <input value={api.name} onChange={e=>set({name:e.target.value})} className="control mt-1" />
        </div>
        <div>
          <label className="text-xs text-muted">Version</label>
          <input value={api.version} onChange={e=>set({version:e.target.value})} className="control mt-1" />
        </div>
        <div className="md:col-span-2">
          <label className="text-xs text-muted">Description</label>
          <textarea value={api.description} onChange={e=>set({description:e.target.value})} className="control mt-1 min-h-20" />
        </div>
        <div className="md:col-span-2">
          <label className="text-xs text-muted">Base URL</label>
          <input value={api.baseUrl} onChange={e=>set({baseUrl:e.target.value})} placeholder="https://api.example.com" className="control mt-1" />
        </div>
        <div className="md:col-span-2">
          <label className="text-xs text-muted">Authentication</label>
          <select value={api.auth} onChange={e=>set({auth:e.target.value})} className="control mt-1">
            <option>No Login Needed</option>
            <option>API Key</option>
            <option>Login Token (JWT)</option>
            <option>OAuth Login</option>
          </select>
        </div>
      </div>
    </section>
  )
}
