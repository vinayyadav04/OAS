import React, {createContext, useContext, useEffect, useState} from 'react'

const ThemeContext = createContext({dark:false, toggle:()=>{}})

export function ThemeProvider({children}:{children:React.ReactNode}){
  const [dark,setDark] = useState(()=>{
    const saved = window.localStorage.getItem('theme')
    if (saved === 'dark') return true
    if (saved === 'light') return false
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
  })
  useEffect(()=>{
    document.documentElement.classList.toggle('dark', dark)
    window.localStorage.setItem('theme', dark ? 'dark' : 'light')
  },[dark])
  return <ThemeContext.Provider value={{dark, toggle: ()=>setDark(d=>!d)}}>{children}</ThemeContext.Provider>
}

export function useTheme(){
  return useContext(ThemeContext)
}
