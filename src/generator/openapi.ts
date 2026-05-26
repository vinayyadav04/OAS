import YAML from 'js-yaml'

function mapFieldToSchema(field:any){
  const base:any = {}
  switch(field.type){
    case 'integer': base.type='integer'; break
    case 'number': base.type='number'; break
    case 'boolean': base.type='boolean'; break
    case 'array':
      base.type='array'
      base.items = mapArrayItems(field)
      break
    case 'object': base.type='object'; break
    case 'enum':
      base.type='string'
      if(field.enumValues){
        base.enum = String(field.enumValues).split(',').map((v:string)=>v.trim()).filter(Boolean)
      }
      break
    default: base.type='string';
  }
  if(field.type === 'object' && field.children && field.children.length>0){
    base.properties = {}
    for(const c of field.children){
      base.properties[c.name] = mapFieldToSchema(c)
    }
  }
  if(field.description) base.description = field.description
  if(field.enumValues){
    base.enum = String(field.enumValues).split(',').map((v:string)=>v.trim()).filter(Boolean)
  }
  if(field.example) base.example = field.example
  return base
}

function mapArrayItems(field:any){
  const t = field.itemsType || 'string'
  if(t === 'object'){
    const item:any = {type:'object'}
    const props:any = {}
    for(const c of (field.itemsChildren || [])){
      props[c.name] = mapFieldToSchema(c)
    }
    item.properties = props
    return item
  }
  if(t === 'enum'){
    const item:any = {type:'string'}
    if(field.itemsEnumValues){
      item.enum = String(field.itemsEnumValues).split(',').map((v:string)=>v.trim()).filter(Boolean)
    }
    return item
  }
  return {type: t}
}

/**
 * Generate Swagger 2.0 (OpenAPI v2) YAML from internal IR.
 * Strictly targets Swagger 2.0: `swagger: '2.0'`, `paths`, `definitions`, `host`, `basePath`, `schemes`.
 */
export function generateSwaggerYaml(state:any){
  const doc:any = {
    swagger: '2.0',
    info: {
      title: state.apiInfo.name || 'Untitled API',
      description: state.apiInfo.description || '',
      version: state.apiInfo.version || '1.0.0'
    },
    host: undefined,
    basePath: undefined,
    schemes: [],
    consumes: ['application/json'],
    produces: ['application/json'],
    paths: {},
    definitions: {}
  }

  // extract host, basePath and schemes from baseUrl if provided
  try{
    if(state.apiInfo.baseUrl){
      const url = new URL(state.apiInfo.baseUrl)
      doc.host = url.host
      doc.basePath = url.pathname === '/' ? undefined : url.pathname
      doc.schemes = [url.protocol.replace(':','')]
    }
  }catch(e){ /* ignore invalid baseUrl */ }

  for(const ep of state.endpoints){
    const method = mapVerb(ep.verb)
    const pathItem:any = {}

    const parameters:any[] = []
    if(ep.request && ep.request.fields && ep.request.fields.length>0){
      // create a simple body schema per endpoint
      const schema:any = { type: 'object', properties: buildProps(ep.request.fields) }
      parameters.push({ in: 'body', name: 'body', required: false, schema })
    }

    const responses:any = {
      '200': { description: ep.description || 'OK', schema: { type: 'object', properties: buildProps(ep.response?.fields||[]) } }
    }

    pathItem[method] = {
      summary: ep.title || ep.path,
      description: ep.description,
      parameters,
      responses,
      tags: ep.tags || []
    }

    doc.paths[ep.path] = { ...(doc.paths[ep.path]||{}), ...pathItem }
  }

  return YAML.dump(doc, {noRefs:true})
}

function buildProps(fields:any[]){
  const props:any = {}
  for(const f of fields){
    props[f.name] = mapFieldToSchema(f)
  }
  return props
}

function mapVerb(verb:string){
  if(verb === 'GET' || verb.includes('Fetch')) return 'get'
  if(verb === 'POST' || verb.includes('Create')) return 'post'
  if(verb === 'PUT' || verb.includes('Update')) return 'put'
  if(verb === 'DELETE' || verb.includes('Remove')) return 'delete'
  return 'post'
}
