'use client'

import { useState } from 'react'

export default function MechanicDashboardTest() {
  const [test, setTest] = useState('test')

  return (
    <div className="min-h-screen bg-gray-50">
      <h1>Test Page</h1>
      <p>{test}</p>
    </div>
  )
}
