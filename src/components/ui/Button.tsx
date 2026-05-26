import React from 'react'
import clsx from 'clsx'

export default function Button({children, className, ...rest}:{children:React.ReactNode, className?:string} & React.ButtonHTMLAttributes<HTMLButtonElement>){
  return (
    <button {...rest} className={clsx('btn transition-transform active:scale-[0.99] focus:outline-none', className)}>
      {children}
    </button>
  )
}
