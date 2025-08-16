import { useState } from 'react'
import IrrigationRemote from './Page'

function App() {
  const [count, setCount] = useState(0)

  return (
    <>
      <IrrigationRemote />
    </>
  )
}

export default App
