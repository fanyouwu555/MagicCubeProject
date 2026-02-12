import { useState, useEffect } from 'react'
import { useCubeStore } from '../store/cubeStore'
import { getCubeStateString } from '../utils/cubeLogic'
import { translations } from '../i18n/locales'
// @ts-ignore
import Cube from 'cubejs'
// @ts-ignore
import Scrambo from 'scrambo'

export const Controls = ({ showScramble = true, showSolve = true }: { showScramble?: boolean, showSolve?: boolean }) => {
  const { addToQueue, reset, cubies, addMultipleToQueue, setSolutionQueue, nextSolutionStep, solutionQueue, language } = useCubeStore()
  const t = translations[language]
  const moves = ['U', "U'", 'D', "D'", 'L', "L'", 'R', "R'", 'F', "F'", 'B', "B'"]
  const [solutionText, setSolutionText] = useState<string>('')
  const [scrambleText, setScrambleText] = useState<string>('')
  const [isPlaying, setIsPlaying] = useState(false)
  
  useEffect(() => {
    // Initialize cubejs lazily to avoid blocking main thread on load
    setTimeout(() => {
        try {
            Cube.initSolver()
        } catch (e) {
            console.error("Failed to init solver", e)
        }
    }, 100)
  }, [])

  useEffect(() => {
    let interval: any
    if (isPlaying && solutionQueue.length > 0) {
      interval = setInterval(() => {
        nextSolutionStep()
      }, 800) // Slightly slower than animation to be safe and readable
    } else if (solutionQueue.length === 0) {
      setIsPlaying(false)
    }
    return () => clearInterval(interval)
  }, [isPlaying, solutionQueue, nextSolutionStep])

  const handleScramble = () => {
    const scrambler = new Scrambo()
    const scramble = scrambler.get(1) // Get 1 scramble
    setScrambleText(scramble[0])
    addMultipleToQueue(scramble[0].split(' '))
  }

  const handleSolve = () => {
    // 1. Get current state string
    const stateString = getCubeStateString(cubies)
    console.log('Current State:', stateString)

    try {
      const cube = Cube.fromString(stateString)
      const sol = cube.solve()
      setSolutionText(sol)
      setSolutionQueue(sol.split(' '))
    } catch (e) {
      console.error('Solve failed:', e)
      setSolutionText(t.errorSolving + ': ' + e)
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.5rem' }}>
        {moves.map(move => (
          <button key={move} onClick={() => addToQueue(move)} style={{ padding: '0.5rem', cursor: 'pointer', background: '#444', color: 'white', border: '1px solid #555' }}>
            {move}
          </button>
        ))}
      </div>
      
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        {showScramble && (
          <button onClick={handleScramble} style={{ padding: '0.75rem', background: '#f57c00', color: 'white', border: 'none', cursor: 'pointer', borderRadius: '4px' }}>
            {t.randomScramble}
          </button>
        )}
        {showSolve && (
          <button onClick={handleSolve} style={{ padding: '0.75rem', background: '#00c853', color: 'white', border: 'none', cursor: 'pointer', borderRadius: '4px' }}>
            {t.calculateSolution}
          </button>
        )}
        {solutionQueue.length > 0 && (
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button onClick={nextSolutionStep} style={{ flex: 1, padding: '0.75rem', background: '#2196f3', color: 'white', border: 'none', cursor: 'pointer', borderRadius: '4px' }}>
              {t.nextStep} ({solutionQueue.length})
            </button>
            <button onClick={() => setIsPlaying(!isPlaying)} style={{ flex: 1, padding: '0.75rem', background: isPlaying ? '#ff9800' : '#00bcd4', color: 'white', border: 'none', cursor: 'pointer', borderRadius: '4px' }}>
              {isPlaying ? t.pause : t.autoPlay}
            </button>
          </div>
        )}
        <button onClick={reset} style={{ padding: '0.75rem', background: '#d32f2f', color: 'white', border: 'none', cursor: 'pointer', borderRadius: '4px' }}>
          {t.resetCube}
        </button>
      </div>

      {scrambleText && <div style={{ fontSize: '0.8rem', color: '#aaa', wordBreak: 'break-all' }}><strong>{t.scramble}:</strong> {scrambleText}</div>}
      {solutionText && <div style={{ fontSize: '0.8rem', color: '#aaa', wordBreak: 'break-all' }}><strong>{t.solution}:</strong> {solutionText}</div>}
    </div>
  )
}
