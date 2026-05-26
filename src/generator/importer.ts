import YAML from 'js-yaml'

export function importOpenApiText(text:string){
  let doc:any
  try{
    doc = YAML.load(text)
  }catch(e){
    try{ doc = JSON.parse(text) }catch(err){ throw new Error('Invalid file') }
  }

  // Ensure Swagger 2.0
  if(!doc || doc.swagger !== '2.0'){
    throw new Error('Only Swagger 2.0 files are supported.');
  }

  const scheme = Array.isArray(doc.schemes) && doc.schemes[0] ? doc.schemes[0] : 'https'
  const host = doc.host || ''
  const basePath = doc.basePath || ''
  const baseUrl = host ? `${scheme}://${host}${basePath}` : ''

  const apiInfo = {
    name: doc.info?.title || '',
    description: doc.info?.description || '',
    version: doc.info?.version || '1.0.0',
    baseUrl
  }

  const endpoints = []
  if(doc.paths){
    for(const path of Object.keys(doc.paths)){
      const item = doc.paths[path]
      for(const method of Object.keys(item)){
        const op = item[method]
        const ep:any = {id: Math.random().toString(36).slice(2,9), title: op.summary||op.operationId||'', path, verb: mapMethodToVerb(method), description: op.description||'', request:{fields:[]}, response:{fields:[]}}
        // Swagger 2.0 request: parameters array with in: 'body'
        try{
          if(Array.isArray(op.parameters)){
            const bodyParam = op.parameters.find((p:any)=>p.in==='body')
            if(bodyParam && bodyParam.schema && bodyParam.schema.properties){
              ep.request.fields = Object.keys(bodyParam.schema.properties).map(k=> mapProperty(k, bodyParam.schema.properties[k]))
            }
          }

          const resSchema = op.responses && op.responses['200'] && op.responses['200'].schema
          if(resSchema && resSchema.properties){
            ep.response.fields = Object.keys(resSchema.properties).map(k=> mapProperty(k, resSchema.properties[k]))
          }
        }catch(e){}
        endpoints.push(ep)
      }
    }
  }

  return {apiInfo, endpoints}
}

function mapMethodToVerb(method:string){
  method = method.toLowerCase()
  if(method==='get') return 'GET'
  if(method==='post') return 'POST'
  if(method==='put') return 'PUT'
  if(method==='delete') return 'DELETE'
  return 'GET'
}

function mapSchemaType(t:any){
  if(!t) return 'string'
  if(t==='integer') return 'integer'
  if(t==='number') return 'number'
  if(t==='boolean') return 'boolean'
  if(t==='array') return 'array'
  if(t==='object') return 'object'
  return 'string'
}

function mapProperty(name:string, schema:any){
  const type = schema?.enum ? 'enum' : mapSchemaType(schema?.type)
  const base:any = {
    id: Math.random().toString(36).slice(2,9),
    name,
    type,
    description: schema?.description || '',
    example: schema?.example || ''
  }

  if(type === 'enum'){
    base.enumValues = Array.isArray(schema.enum) ? schema.enum.join(', ') : ''
  }

  if(type === 'object' && schema?.properties){
    base.children = Object.keys(schema.properties).map(k => mapProperty(k, schema.properties[k]))
  }

  if(type === 'array'){
    const itemType = schema?.items?.enum ? 'enum' : mapSchemaType(schema?.items?.type)
    base.itemsType = itemType
    if(itemType === 'object'){
      base.itemsChildren = schema?.items?.properties
        ? Object.keys(schema.items.properties).map((k:string)=>mapProperty(k, schema.items.properties[k]))
        : []
    }
    if(itemType === 'enum'){
      base.itemsEnumValues = Array.isArray(schema?.items?.enum) ? schema.items.enum.join(', ') : ''
    }
  }

  return base
}
