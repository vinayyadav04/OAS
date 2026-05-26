export function validateField(field:any){
  const msgs:string[] = []
  if(!field.name || field.name.trim()==='') msgs.push('Give this field a friendly name')
  if(field.type==='Number' || field.type==='Decimal'){
    if(field.example && isNaN(Number(field.example))) msgs.push('Example should be a number')
  }
  if(field.type==='Yes/No' && field.example && !['true','false','yes','no','1','0'].includes(String(field.example).toLowerCase())) msgs.push('Example should be yes/no')
  return msgs
}

export function suggestExample(fieldName:string, type:string){
  const name = fieldName.toLowerCase()
  if(name.includes('email')) return 'user@example.com'
  if(name.includes('country')) return 'USA'
  if(name.includes('currency')) return 'USD'
  if(name.includes('phone')) return '+1 555 555 0123'
  if(name.includes('postal')|| name.includes('zip')) return '94107'
  if(name.includes('amount')|| name.includes('price')|| type==='Decimal') return '9.99'
  if(type==='Number') return '123'
  if(type==='Yes/No') return 'true'
  return ''
}
