import { describe, it, expect } from 'vitest'
import { generateSwaggerYaml } from '../generator/openapi'
import YAML from 'js-yaml'
import SwaggerParser from 'swagger-parser'

describe('Swagger generator', ()=>{
  it('produces valid Swagger 2.0 for a simple endpoint', async ()=>{
    const state = {
      apiInfo: {name: 'Test API', description: 'desc', version: '1.0.0', baseUrl: 'https://api.example.com'},
      endpoints: [
        { id: '1', title: 'Get Items', path: '/items', verb: 'Fetch Information', description: 'returns items', request: {fields:[]}, response: {fields:[{name:'id', type:'Number'},{name:'name', type:'Text'}]} }
      ]
    }
    const yaml = generateSwaggerYaml(state)
    const parsed = YAML.load(yaml)
    // basic checks
    expect(parsed.swagger).toBe('2.0')
    expect(parsed.info.title).toBe('Test API')
    // validate with swagger-parser
    await SwaggerParser.validate(parsed)
  })
})
