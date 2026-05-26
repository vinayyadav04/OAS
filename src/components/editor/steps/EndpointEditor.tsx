import React from 'react'
import useStore from '../../../state/store'
import DataBuilder from '../../visual/DataBuilder'

export default function EndpointEditor({id}:{id:string}){
  const ep = useStore(s=>s.endpoints.find(e=>e.id===id)!)
  const update = useStore(s=>s.updateEndpoint)

  if(!ep) return <div>Endpoint not found</div>

  return (
    <div className="space-y-4">
      <div className="mb-4">
        <label className="text-xs text-muted">Summary</label>
        <input value={ep.title} onChange={e=>update(id,{title:e.target.value})} className="control mt-1" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
        <div>
          <label className="text-xs text-muted">HTTP Method</label>
          <select value={ep.verb} onChange={e=>update(id,{verb:e.target.value})} className="control mt-1">
            <option>GET</option>
            <option>POST</option>
            <option>PUT</option>
            <option>DELETE</option>
          </select>
          <p className="text-xs text-muted mt-1">GET Retrieve, POST Create, PUT Update, DELETE Remove.</p>
        </div>
        <div className="md:col-span-2">
          <label className="text-xs text-muted">URL Path</label>
          <input value={ep.path} onChange={e=>update(id,{path:e.target.value})} className="control mt-1" placeholder="/rates" />
        </div>
      </div>

      <div className="mb-4">
        <label className="text-xs text-muted">Description</label>
        <textarea value={ep.description} onChange={e=>update(id,{description:e.target.value})} className="control mt-1 min-h-20" />
      </div>

      <div className="mb-4">
        <h4 className="font-semibold mb-2">Request Body</h4>
        <DataBuilder rootLabel="Request Body" value={ep.request || {fields:[]}} onChange={v=>update(id,{request:v})} />
      </div>

      <div>
        <h4 className="font-semibold mb-2">Responses</h4>
        <DataBuilder rootLabel="Responses" value={ep.response || {fields:[]}} onChange={v=>update(id,{response:v})} />
      </div>
    </div>
  )
}
