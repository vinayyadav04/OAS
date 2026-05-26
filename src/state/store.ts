import { create } from 'zustand'
import { importOpenApiText } from '../generator/importer'

type Field = any

type Endpoint = {
  id: string
  title?: string
  path: string
  verb: string
  description?: string
  request?: {fields: Field[]}
  response?: {fields: Field[]}
}

type ApiInfo = {name?:string, description?:string, version?:string, baseUrl?:string, auth?:string}

type State = {
  apiInfo: ApiInfo
  endpoints: Endpoint[]
  selectedEndpointId?: string
  history: any[]
  future: any[]
  setApiInfo: (patch:Partial<ApiInfo>)=>void
  addEndpoint: ()=>void
  selectEndpoint: (id:string)=>void
  updateEndpoint: (id:string, patch:Partial<Endpoint>)=>void
  importOpenApi: (text:string)=>void
  undo: ()=>void
  redo: ()=>void
}

const useStore = create<State>((set,get)=>({
  apiInfo: {name:'',description:'',version:'1.0.0',baseUrl:'',auth:'No Login Needed'},
  endpoints: [],
  selectedEndpointId: undefined,
  history: [],
  future: [],
  setApiInfo: (patch)=>set(state=>({apiInfo:{...state.apiInfo,...patch}})),
  addEndpoint: ()=>{
    const id = Math.random().toString(36).slice(2,9)
    set(state=>{
      const next = {...state, endpoints:[...state.endpoints,{id,title:'',path:'/new',verb:'GET',description:'',request:{fields:[]},response:{fields:[]}}], selectedEndpointId:id}
      return {...next, history:[...(state.history||[]), {apiInfo: state.apiInfo, endpoints: state.endpoints}], future: []}
    })
  },
  selectEndpoint: (id)=>set({selectedEndpointId:id}),
  updateEndpoint: (id,patch)=> set(state=>({endpoints: state.endpoints.map(e=> e.id===id? {...e,...patch}: e)})),
  importOpenApi: (text)=> set(state=>{
    try{
      const payload = importOpenApiText(text)
      const next = {apiInfo: payload.apiInfo, endpoints: payload.endpoints, selectedEndpointId: payload.endpoints[0]?.id}
      return {...state, apiInfo: next.apiInfo, endpoints: next.endpoints, selectedEndpointId: next.selectedEndpointId, history:[...(state.history||[]), {apiInfo: state.apiInfo, endpoints: state.endpoints}], future: []}
    }catch(e){
      alert('Import failed: '+String(e))
      return state
    }
  }),
  undo: ()=> set(state=>{
    const h = state.history||[]
    if(h.length===0) return state
    const prev = h[h.length-1]
    const newHistory = h.slice(0,h.length-1)
    const newFuture = [{apiInfo: state.apiInfo, endpoints: state.endpoints}, ...(state.future||[])]
    return {...state, apiInfo: prev.apiInfo, endpoints: prev.endpoints, history: newHistory, future: newFuture}
  }),
  redo: ()=> set(state=>{
    const f = state.future||[]
    if(f.length===0) return state
    const next = f[0]
    const newFuture = f.slice(1)
    const newHistory = [...(state.history||[]), {apiInfo: state.apiInfo, endpoints: state.endpoints}]
    return {...state, apiInfo: next.apiInfo, endpoints: next.endpoints, history: newHistory, future: newFuture}
  }),
}))

export default useStore
