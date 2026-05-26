import React from 'react'

type SchemaType = 'string' | 'integer' | 'number' | 'boolean' | 'array' | 'object' | 'enum'

type Field = {
  id: string
  name: string
  type: SchemaType
  required?: boolean
  nullable?: boolean
  example?: string
  description?: string
  enumValues?: string
  children?: Field[]
  itemsType?: Exclude<SchemaType, 'array'>
  itemsChildren?: Field[]
  itemsEnumValues?: string
}

export default function DataBuilder({value,onChange}:{value:any,onChange:(v:any)=>void}){
  const fields: Field[] = value.fields || []

  function commit(next: Field[]) {
    onChange({fields: next})
  }

  function addField(parentId?: string, target: 'children' | 'itemsChildren' = 'children') {
    const node = newNode()
    if (!parentId) {
      commit([...fields, node])
      return
    }
    commit(fields.map(f => addNested(f, parentId, node, target)))
  }

  function updateField(id: string, patch: Partial<Field>) {
    const safePatch = patch.type ? normalizeTypeChange(patch.type) : patch
    commit(fields.map(f => mapUpdate(f, id, safePatch)))
  }

  function removeField(id: string) {
    commit(removeNode(fields, id))
  }

  return (
    <div className="space-y-3">
      <div className="space-y-3">
        {fields.map(field => (
          <NestedFieldCard
            key={field.id}
            field={field}
            depth={0}
            onAddNested={(id)=>addField(id, 'children')}
            onAddArrayNested={(id)=>addField(id, 'itemsChildren')}
            onUpdate={updateField}
            onRemove={removeField}
          />
        ))}
      </div>
      <button className="btn btn-primary" onClick={()=>addField()}>+ Add Property</button>
    </div>
  )
}

function NestedFieldCard({
  field,
  depth,
  onAddNested,
  onAddArrayNested,
  onUpdate,
  onRemove
}:{
  field: Field
  depth: number
  onAddNested: (id:string)=>void
  onAddArrayNested: (id:string)=>void
  onUpdate: (id:string, patch: Partial<Field>)=>void
  onRemove: (id:string)=>void
}) {
  const pad = Math.min(depth * 16, 64)
  const isObject = field.type === 'object'
  const isArrayObject = field.type === 'array' && (field.itemsType || 'string') === 'object'

  return (
    <div className="surface p-3" style={{marginLeft: `${pad}px`}}>
      <div className="grid grid-cols-1 md:grid-cols-12 gap-2">
        <div className="md:col-span-3">
          <label className="text-xs text-muted">Field Name</label>
          <input className="control mt-1" value={field.name} onChange={e=>onUpdate(field.id, {name:e.target.value})} />
        </div>
        <div className="md:col-span-2">
          <label className="text-xs text-muted">Type</label>
          <select className="control mt-1" value={field.type} onChange={e=>onUpdate(field.id, {type:e.target.value as SchemaType})}>
            <option>string</option>
            <option>integer</option>
            <option>number</option>
            <option>boolean</option>
            <option>array</option>
            <option>object</option>
            <option>enum</option>
          </select>
        </div>
        <div className="md:col-span-3">
          <label className="text-xs text-muted">Example</label>
          <input className="control mt-1" value={field.example || ''} onChange={e=>onUpdate(field.id, {example:e.target.value})} />
        </div>
        <div className="md:col-span-4">
          <label className="text-xs text-muted">Actions</label>
          <div className="mt-1 flex flex-wrap items-center gap-2">
            <label className="text-sm flex items-center gap-2">
              <input type="checkbox" checked={!!field.required} onChange={e=>onUpdate(field.id, {required:e.target.checked})} />
              Required
            </label>
            {isObject && <button className="btn" onClick={()=>onAddNested(field.id)}>Add Nested</button>}
            <button className="btn btn-danger" onClick={()=>onRemove(field.id)}>Remove</button>
          </div>
        </div>
      </div>

      {field.type === 'array' && (
        <div className="mt-3 surface-muted p-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-muted">Array Item Type</label>
              <select className="control mt-1" value={field.itemsType || 'string'} onChange={e=>onUpdate(field.id, normalizeArrayItemTypeChange(e.target.value as Exclude<SchemaType, 'array'>))}>
                <option>string</option>
                <option>integer</option>
                <option>number</option>
                <option>boolean</option>
                <option>object</option>
                <option>enum</option>
              </select>
            </div>
            {(field.itemsType || 'string') === 'enum' && (
              <div>
                <label className="text-xs text-muted">Item Enum Values</label>
                <input className="control mt-1" value={field.itemsEnumValues || ''} onChange={e=>onUpdate(field.id, {itemsEnumValues:e.target.value})} />
              </div>
            )}
          </div>
          {isArrayObject && (
            <div className="mt-3">
              <button className="btn" onClick={()=>onAddArrayNested(field.id)}>Add Nested</button>
            </div>
          )}
        </div>
      )}

      {field.type === 'enum' && (
        <div className="mt-3">
          <label className="text-xs text-muted">Enum Values (comma separated)</label>
          <input className="control mt-1" value={field.enumValues || ''} onChange={e=>onUpdate(field.id, {enumValues:e.target.value})} />
        </div>
      )}

      {field.children && field.children.length > 0 && (
        <div className="mt-3 space-y-2">
          {field.children.map(child => (
            <NestedFieldCard
              key={child.id}
              field={child}
              depth={depth + 1}
              onAddNested={onAddNested}
              onAddArrayNested={onAddArrayNested}
              onUpdate={onUpdate}
              onRemove={onRemove}
            />
          ))}
        </div>
      )}

      {field.itemsChildren && field.itemsChildren.length > 0 && (
        <div className="mt-3 space-y-2">
          <div className="text-xs text-muted">Array Item Properties</div>
          {field.itemsChildren.map(child => (
            <NestedFieldCard
              key={child.id}
              field={child}
              depth={depth + 1}
              onAddNested={onAddNested}
              onAddArrayNested={onAddArrayNested}
              onUpdate={onUpdate}
              onRemove={onRemove}
            />
          ))}
        </div>
      )}
    </div>
  )
}

function newNode(): Field {
  return {
    id: Math.random().toString(36).slice(2, 9),
    name: 'newField',
    type: 'string',
    required: false,
    nullable: false,
    example: ''
  }
}

function normalizeTypeChange(type: SchemaType): Partial<Field> {
  if (type === 'object') return {type, children: []}
  if (type === 'array') return {type, itemsType: 'string', itemsChildren: []}
  if (type === 'enum') return {type, enumValues: ''}
  return {type, children: undefined, itemsType: undefined, itemsChildren: undefined, enumValues: undefined, itemsEnumValues: undefined}
}

function normalizeArrayItemTypeChange(itemType: Exclude<SchemaType, 'array'>): Partial<Field> {
  if (itemType === 'object') return {itemsType: itemType, itemsChildren: []}
  if (itemType === 'enum') return {itemsType: itemType, itemsEnumValues: '', itemsChildren: undefined}
  return {itemsType: itemType, itemsChildren: undefined, itemsEnumValues: undefined}
}

function addNested(field: Field, parentId: string, child: Field, target: 'children' | 'itemsChildren'): Field {
  if (field.id === parentId) {
    if (target === 'itemsChildren') return {...field, itemsChildren: [...(field.itemsChildren || []), child]}
    return {...field, children: [...(field.children || []), child]}
  }

  return {
    ...field,
    children: field.children ? field.children.map(c => addNested(c, parentId, child, target)) : undefined,
    itemsChildren: field.itemsChildren ? field.itemsChildren.map(c => addNested(c, parentId, child, target)) : undefined
  }
}

function mapUpdate(field: Field, id: string, patch: Partial<Field>): Field {
  if (field.id === id) return {...field, ...patch}
  return {
    ...field,
    children: field.children ? field.children.map(c => mapUpdate(c, id, patch)) : undefined,
    itemsChildren: field.itemsChildren ? field.itemsChildren.map(c => mapUpdate(c, id, patch)) : undefined
  }
}

function removeNode(list: Field[], id: string): Field[] {
  return list
    .filter(f => f.id !== id)
    .map(f => ({
      ...f,
      children: f.children ? removeNode(f.children, id) : undefined,
      itemsChildren: f.itemsChildren ? removeNode(f.itemsChildren, id) : undefined
    }))
}
