import { describe, it, expect } from 'vitest'
import { importOpenApiText } from '../generator/importer'

const sample = `swagger: '2.0'
info:
  title: Sample API
  version: '1.0.0'
host: api.example.com
basePath: /
paths:
  /items:
    get:
      summary: list
      responses:
        '200':
          description: ok
          schema:
            type: object
            properties:
              id:
                type: integer
              name:
                type: string
`;

describe('Importer', ()=>{
  it('imports simple swagger 2.0', ()=>{
    const res = importOpenApiText(sample)
    expect(res.apiInfo.name).toBe('Sample API')
    expect(res.endpoints.length).toBe(1)
    expect(res.endpoints[0].path).toBe('/items')
    expect(res.endpoints[0].response.fields.length).toBe(2)
  })
})
