import { Canvas } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { MagicCube } from './components/MagicCube'
import { Sidebar } from './components/Sidebar'
import { useEffect, Suspense } from 'react'
import { useCubeStore } from './store/cubeStore'

function App() {
  const { addToQueue } = useCubeStore()

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if typing in an input
      if ((e.target as HTMLElement).tagName === 'INPUT' || (e.target as HTMLElement).tagName === 'TEXTAREA') return

      const key = e.key.toUpperCase()
      const isShift = e.shiftKey
      
      const moves: Record<string, string> = {
        'U': 'U',
        'D': 'D',
        'L': 'L',
        'R': 'R',
        'F': 'F',
        'B': 'B'
      }
      
      if (moves[key]) {
        const move = moves[key] + (isShift ? "'" : "")
        addToQueue(move)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [addToQueue])

  return (
    <div style={{ width: '100vw', height: '100vh', display: 'flex', background: '#111' }}>
      <Sidebar />
      <div style={{ flex: 1, position: 'relative' }}>
        <Canvas camera={{ position: [5, 4, 5], fov: 45 }}>
          <ambientLight intensity={1.2} />
          <pointLight position={[10, 10, 10]} intensity={2} />
          <pointLight position={[-10, -10, -10]} intensity={1.5} />
          <directionalLight position={[0, 10, 5]} intensity={1.5} />
          <directionalLight position={[0, -10, -5]} intensity={1} />
          <Suspense fallback={null}>
            {/* Environment removed to fix network errors */}
          </Suspense>
          <OrbitControls 
            makeDefault 
            enableDamping 
            dampingFactor={0.05} 
            minDistance={3}
            maxDistance={15}
            enableRotate={false}
          />
          <MagicCube />
        </Canvas>
        
        {/* Overlay Instructions */}
        <div style={{ 
          position: 'absolute', 
          bottom: '30px', 
          right: '30px', 
          background: 'rgba(20, 20, 20, 0.85)', 
          backdropFilter: 'blur(4px)',
          color: '#e0e0e0', 
          padding: '15px 20px', 
          borderRadius: '12px',
          fontSize: '0.85rem',
          pointerEvents: 'none',
          userSelect: 'none',
          border: '1px solid rgba(255,255,255,0.1)',
          boxShadow: '0 4px 12px rgba(0,0,0,0.3)'
        }}>
          <p style={{ margin: '0 0 8px 0', fontWeight: 'bold', color: '#fff', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '4px' }}>Controls</p>
          <ul style={{ margin: 0, paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <li>Drag Background: Rotate Camera</li>
            <li>Drag Cube: Rotate Face</li>
            <li>Keys: <kbd style={{background: '#333', padding: '2px 4px', borderRadius: '4px'}}>U</kbd> <kbd style={{background: '#333', padding: '2px 4px', borderRadius: '4px'}}>D</kbd> <kbd style={{background: '#333', padding: '2px 4px', borderRadius: '4px'}}>L</kbd> <kbd style={{background: '#333', padding: '2px 4px', borderRadius: '4px'}}>R</kbd> <kbd style={{background: '#333', padding: '2px 4px', borderRadius: '4px'}}>F</kbd> <kbd style={{background: '#333', padding: '2px 4px', borderRadius: '4px'}}>B</kbd></li>
            <li>Shift + Key: Inverse Rotation</li>
          </ul>
        </div>
      </div>
    </div>
  )
}

export default App
