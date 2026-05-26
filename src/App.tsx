import React from 'react'
import Header from './components/Header'
import Sidebar from './components/Sidebar'
import Builder from './components/Builder'

export default function App() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <div className="flex-1 flex flex-col lg:flex-row gap-4 p-4 overflow-hidden">
        <Sidebar />
        <Builder />
      </div>
    </div>
  )
}
