import { useState } from 'react'
import { useCubeStore } from '../store/cubeStore'
import { Controls } from './Controls'
import { ALGORITHMS, getSetupMoves } from '../data/algorithms'
import { translations } from '../i18n/locales'

type Mode = 'free' | 'learn' | 'edit'

export const Sidebar = () => {
  const [mode, setMode] = useState<Mode>('free')
  const { 
    reset, 
    addMultipleToQueue, 
    setSolutionQueue, 
    clearSolutionQueue, 
    activeAlgorithm, 
    solutionQueue,
    setEditMode,
    selectedColor,
    setSelectedColor,
    language,
    setLanguage
  } = useCubeStore()
  
  const t = translations[language]
  
  const [selectedMethod, setSelectedMethod] = useState<keyof typeof ALGORITHMS>('CFOP')
  const [selectedCategory, setSelectedCategory] = useState<string>('PLL')

  const changeMode = (newMode: Mode) => {
    setMode(newMode)
    setEditMode(newMode === 'edit')
  }

  const handleSelectAlg = (algStr: string) => {
    reset()
    const setup = getSetupMoves(algStr)
    addMultipleToQueue(setup.split(' '))
    clearSolutionQueue()
    setSolutionQueue(algStr.split(' '))
  }
  
  // UI Constants
  const colors = ['#FFFFFF', '#FFD500', '#009E60', '#0051BA', '#FF5800', '#C41E3A']
  const colorNames = ['White', 'Yellow', 'Green', 'Blue', 'Orange', 'Red']

  return (
    <div className="sidebar" style={{ 
      width: '380px', 
      background: 'rgba(30, 30, 30, 0.95)', 
      backdropFilter: 'blur(10px)',
      color: '#e0e0e0', 
      display: 'flex', 
      flexDirection: 'column',
      borderRight: '1px solid rgba(255,255,255,0.1)',
      height: '100vh',
      boxShadow: '4px 0 15px rgba(0,0,0,0.3)',
      fontFamily: '"Inter", sans-serif',
      zIndex: 100
    }}>
      {/* Header / Tabs */}
      <div style={{ display: 'flex', background: 'rgba(0,0,0,0.2)' }}>
        {(['free', 'learn', 'edit'] as Mode[]).map(m => (
          <button 
            key={m}
            onClick={() => changeMode(m)}
            style={{ 
              flex: 1, 
              padding: '1.2rem 0.5rem', 
              background: mode === m ? 'rgba(33, 150, 243, 0.15)' : 'transparent',
              color: mode === m ? '#2196f3' : '#888',
              border: 'none',
              borderBottom: mode === m ? '2px solid #2196f3' : '2px solid transparent',
              cursor: 'pointer',
              fontWeight: 600,
              fontSize: '0.95rem',
              transition: 'all 0.2s',
              textTransform: 'uppercase',
              letterSpacing: '0.5px'
            }}
          >
            {m === 'free' ? t.play : m === 'learn' ? t.learn : t.edit}
          </button>
        ))}
      </div>

      {/* Content Area */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '1.5rem' }}>
        
        {/* Language Switcher */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '1.5rem' }}>
           <div style={{ background: 'rgba(255,255,255,0.1)', borderRadius: '20px', padding: '2px' }}>
              <button 
                onClick={() => setLanguage('en')}
                style={{ 
                  background: language === 'en' ? '#2196f3' : 'transparent', 
                  color: language === 'en' ? 'white' : '#aaa',
                  border: 'none', borderRadius: '18px', padding: '4px 12px', cursor: 'pointer', fontSize: '0.8rem'
                }}
              >EN</button>
              <button 
                onClick={() => setLanguage('zh')}
                style={{ 
                  background: language === 'zh' ? '#2196f3' : 'transparent', 
                  color: language === 'zh' ? 'white' : '#aaa',
                  border: 'none', borderRadius: '18px', padding: '4px 12px', cursor: 'pointer', fontSize: '0.8rem'
                }}
              >中</button>
           </div>
        </div>

        {mode === 'free' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div style={{ background: 'rgba(255,255,255,0.05)', padding: '1.5rem', borderRadius: '12px' }}>
              <h3 style={{ margin: '0 0 1rem 0', fontSize: '1.1rem', color: '#fff' }}>{t.play}</h3>
              <Controls />
            </div>
            
            <div style={{ fontSize: '0.9rem', color: '#888', lineHeight: '1.6' }}>
               <p>{language === 'zh' ? '提示：可以使用键盘快捷键控制魔方旋转 (U, D, L, R, F, B)。按住 Shift 进行逆时针旋转。' : 'Tip: Use keyboard shortcuts (U, D, L, R, F, B) to rotate. Hold Shift for inverse rotations.'}</p>
            </div>
          </div>
        )}

        {mode === 'learn' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {/* Controls for Learn Mode */}
            <div style={{ background: 'rgba(255,255,255,0.05)', padding: '1rem', borderRadius: '12px' }}>
               <Controls showScramble={false} showSolve={false} />
            </div>

            {/* Method Selector */}
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', color: '#aaa', fontSize: '0.85rem' }}>Method</label>
              <select 
                value={selectedMethod} 
                onChange={e => { 
                   const val = e.target.value as keyof typeof ALGORITHMS
                   setSelectedMethod(val); 
                   // @ts-ignore
                   setSelectedCategory(Object.keys(ALGORITHMS[val] || {})[0]) 
                }}
                style={{ width: '100%', padding: '0.8rem', background: '#333', color: 'white', border: '1px solid #444', borderRadius: '8px', outline: 'none' }}
              >
                {Object.keys(ALGORITHMS).map(m => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>

            {/* Category Selector */}
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', color: '#aaa', fontSize: '0.85rem' }}>Stage</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                {Object.keys(ALGORITHMS[selectedMethod] || {}).map(cat => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    style={{
                      padding: '0.5rem 1rem',
                      background: selectedCategory === cat ? '#2196f3' : '#333',
                      color: 'white',
                      border: 'none',
                      borderRadius: '20px',
                      cursor: 'pointer',
                      fontSize: '0.85rem',
                      transition: 'background 0.2s'
                    }}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Case List */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
              <label style={{ display: 'block', color: '#aaa', fontSize: '0.85rem' }}>Cases</label>
              {/* @ts-ignore */}
              {(ALGORITHMS[selectedMethod]?.[selectedCategory] || []).map((item: any) => (
                <button
                  key={item.name}
                  onClick={() => handleSelectAlg(item.alg)}
                  style={{
                    textAlign: 'left',
                    padding: '1rem',
                    background: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '8px',
                    color: '#ddd',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.3rem'
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}
                >
                  <span style={{ fontWeight: 'bold', color: '#2196f3' }}>{item.name}</span>
                  <span style={{ fontSize: '0.8rem', opacity: 0.7, fontFamily: 'monospace' }}>{item.alg}</span>
                </button>
              ))}
            </div>
            
            {/* Step Guidance */}
            {solutionQueue.length > 0 && (
              <div style={{ 
                position: 'fixed', 
                bottom: '2rem', 
                left: '400px', 
                right: '2rem',
                background: 'rgba(0,0,0,0.85)',
                padding: '1.2rem',
                borderRadius: '12px',
                pointerEvents: 'none',
                boxShadow: '0 4px 20px rgba(0,0,0,0.5)',
                border: '1px solid rgba(255,255,255,0.1)'
              }}>
                <div style={{ color: '#aaa', fontSize: '0.9rem', marginBottom: '0.8rem', display: 'flex', justifyContent: 'space-between' }}>
                  <span>{language === 'zh' ? '还原公式进度' : 'Solution Progress'}</span>
                  <span>{activeAlgorithm.length - solutionQueue.length} / {activeAlgorithm.length}</span>
                </div>
                <div style={{ 
                  fontSize: '1.6rem', 
                  fontFamily: 'monospace', 
                  letterSpacing: '2px',
                  color: '#fff',
                  wordBreak: 'break-all',
                  lineHeight: '1.4'
                }}>
                  {activeAlgorithm.map((move, idx) => {
                    const isCurrent = idx === (activeAlgorithm.length - solutionQueue.length)
                    const isCompleted = idx < (activeAlgorithm.length - solutionQueue.length)
                    return (
                      <span 
                        key={idx} 
                        style={{ 
                          color: isCurrent ? '#00e5ff' : isCompleted ? '#4caf50' : '#555',
                          textShadow: isCurrent ? '0 0 10px rgba(0,229,255,0.5)' : 'none',
                          fontWeight: isCurrent ? 'bold' : 'normal',
                          marginRight: '8px',
                          display: 'inline-block',
                          transform: isCurrent ? 'scale(1.2)' : 'scale(1)',
                          transition: 'all 0.2s'
                        }}
                      >
                        {move}
                      </span>
                    )
                  })}
                </div>
                <div style={{ 
                  fontSize: '1rem', 
                  color: '#00e5ff', 
                  marginTop: '0.8rem',
                  fontWeight: 'bold',
                  textAlign: 'center',
                  textTransform: 'uppercase'
                }}>
                  {language === 'zh' ? '下一步操作: ' : 'Next: '} {solutionQueue[0]}
                </div>
              </div>
            )}
          </div>
        )}

        {mode === 'edit' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
             <div style={{ background: 'rgba(255,255,255,0.05)', padding: '1.5rem', borderRadius: '12px' }}>
               <h3 style={{ margin: '0 0 1rem 0', fontSize: '1.1rem', color: '#fff' }}>{t.colorPalette}</h3>
               <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem' }}>
                 {colors.map((c, i) => (
                   <button
                     key={c}
                     onClick={() => setSelectedColor(c)}
                     style={{
                       width: '100%',
                       aspectRatio: '1',
                       background: c,
                       border: selectedColor === c ? '3px solid white' : '1px solid #555',
                       borderRadius: '8px',
                       cursor: 'pointer',
                       boxShadow: '0 2px 5px rgba(0,0,0,0.2)'
                     }}
                     title={colorNames[i]}
                   />
                 ))}
               </div>
               <p style={{ marginTop: '1rem', fontSize: '0.9rem', color: '#aaa' }}>
                 {language === 'zh' ? '点击颜色，然后点击魔方表面进行涂色。' : 'Select a color and click on a cube face to paint it.'}
               </p>
             </div>
             
             <button 
               onClick={reset}
               style={{
                 padding: '1rem',
                 background: '#f44336',
                 color: 'white',
                 border: 'none',
                 borderRadius: '8px',
                 cursor: 'pointer',
                 fontWeight: 'bold'
               }}
             >
               {language === 'zh' ? '重置状态' : 'Reset State'}
             </button>
          </div>
        )}

      </div>
    </div>
  )
}
