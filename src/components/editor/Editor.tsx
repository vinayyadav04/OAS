import React from 'react'
import ApiSetup from './steps/ApiSetup'
import EndpointList from './steps/EndpointList'

export default function Editor(){
  return (
    <div className="space-y-6">
      <ApiSetup />
      <EndpointList />
    </div>
  )
}
