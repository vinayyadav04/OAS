export async function validateSwaggerDocument(doc: any): Promise<{valid:boolean, errors?:string[]}> {
  const errors: string[] = []

  if (!doc || typeof doc !== 'object') {
    errors.push('Document is not a valid object.')
  } else {
    if (doc.swagger !== '2.0') {
      errors.push('Only Swagger 2.0 is supported.')
    }

    if (!doc.info || typeof doc.info !== 'object') {
      errors.push('Missing required "info" section.')
    } else {
      if (!doc.info.title) errors.push('Missing required field: info.title')
      if (!doc.info.version) errors.push('Missing required field: info.version')
    }

    if (!doc.paths || typeof doc.paths !== 'object') {
      errors.push('Missing required "paths" section.')
    }
  }

  return errors.length === 0 ? { valid: true } : { valid: false, errors }
}
