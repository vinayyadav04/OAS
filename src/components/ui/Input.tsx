import React from 'react'
import clsx from 'clsx'

export default function Input(props: React.InputHTMLAttributes<HTMLInputElement> & {label?:string, hint?:string}){
  return (
    <label className="block">
      {props.label && <div className="text-xs text-muted mb-1">{props.label}</div>}
      <input {...props} className={clsx('control', props.className)} />
      {props.hint && <div className="text-xs text-muted mt-1">{props.hint}</div>}
    </label>
  )
}
