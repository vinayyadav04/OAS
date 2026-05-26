import React from 'react'
import Editor from './editor/Editor'
import Preview from './preview/Preview'

export default function Builder(){
  return (
    <main className="flex-1 min-h-0 grid grid-cols-1 gap-4 overflow-auto">
      <div className="surface p-4 md:p-5 overflow-auto min-h-[420px]">
        <Editor />
      </div>
      <div className="surface p-4 md:p-5 overflow-auto min-h-[420px]">
        <Preview />
      </div>
    </main>
  )
}
