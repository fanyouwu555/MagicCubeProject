import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { Language } from '../i18n/locales'

export type Vector3 = [number, number, number]

export interface Cubie {
  id: number
  position: Vector3
  rotation: Vector3
  initialPosition: Vector3
  colors: string[] // [Right, Left, Up, Down, Front, Back]
}

interface AnimationState {
  active: boolean
  move?: string
  axis?: 'x' | 'y' | 'z'
  layer?: number | 'all'
  targetAngle?: number
  currentAngle?: number
  speed?: number
  affectedIds?: number[]
}

interface CubeState {
  cubies: Cubie[]
  isAnimating: boolean
  animationQueue: string[]
  animationState: AnimationState
  solutionQueue: string[]
  activeAlgorithm: string[] // For learning mode
  
  // Edit Mode
  isEditMode: boolean
  selectedColor: string
  
  // I18n
  language: Language
  
  // Actions
  reset: () => void
  setCubies: (cubies: Cubie[]) => void
  addToQueue: (move: string) => void
  addMultipleToQueue: (moves: string[]) => void
  updateAnimationState: (state: Partial<AnimationState>) => void
  completeAnimation: () => void
  setSolutionQueue: (moves: string[]) => void
  nextSolutionStep: () => void
  clearSolutionQueue: () => void
  setActiveAlgorithm: (moves: string[]) => void
  
  setEditMode: (isEdit: boolean) => void
  setSelectedColor: (color: string) => void
  paintFace: (cubieId: number, faceIndex: number) => void
  
  setLanguage: (lang: Language) => void
}

const COLORS = {
  right: '#b90000', // Red
  left: '#ff5900', // Orange
  up: '#ffffff', // White
  down: '#ffd500', // Yellow
  front: '#009b48', // Green
  back: '#0045ad', // Blue
  core: '#202020', // Black
}

const generateCubies = (): Cubie[] => {
  const cubies: Cubie[] = []
  let id = 0
  for (let x = -1; x <= 1; x++) {
    for (let y = -1; y <= 1; y++) {
      for (let z = -1; z <= 1; z++) {
        cubies.push({
          id: id++,
          position: [x, y, z],
          rotation: [0, 0, 0],
          initialPosition: [x, y, z],
          colors: [
             x === 1 ? COLORS.right : COLORS.core,
             x === -1 ? COLORS.left : COLORS.core,
             y === 1 ? COLORS.up : COLORS.core,
             y === -1 ? COLORS.down : COLORS.core,
             z === 1 ? COLORS.front : COLORS.core,
             z === -1 ? COLORS.back : COLORS.core,
          ]
        })
      }
    }
  }
  return cubies
}

export const useCubeStore = create<CubeState>()(
  persist(
    (set) => ({
      cubies: generateCubies(),
      isAnimating: false,
      animationQueue: [],
      animationState: { active: false },
      solutionQueue: [],
      activeAlgorithm: [],
      
      // Edit Mode
      isEditMode: false,
      selectedColor: '#b90000',
      
      // I18n
      language: 'zh',

      reset: () => set({ 
        cubies: generateCubies(), 
        animationQueue: [], 
        solutionQueue: [],
        activeAlgorithm: [],
        animationState: { active: false },
        isEditMode: false
      }),

      setCubies: (cubies) => set({ cubies }),
      
      addToQueue: (move) => set((state) => ({ animationQueue: [...state.animationQueue, move] })),
      
      addMultipleToQueue: (moves) => set((state) => ({ animationQueue: [...state.animationQueue, ...moves] })),

      updateAnimationState: (newState) => set((state) => ({ animationState: { ...state.animationState, ...newState } })),

      completeAnimation: () => set((state) => ({ 
        animationState: { ...state.animationState, active: false, move: undefined },
        animationQueue: state.animationQueue.slice(1)
      })),

      setSolutionQueue: (moves) => set({ solutionQueue: moves }),
      
      nextSolutionStep: () => set((state) => {
        if (state.solutionQueue.length === 0) return {}
        const move = state.solutionQueue[0]
        return {
          animationQueue: [...state.animationQueue, move],
          solutionQueue: state.solutionQueue.slice(1)
        }
      }),
      
      clearSolutionQueue: () => set({ solutionQueue: [] }),
      
      setActiveAlgorithm: (moves) => set({ activeAlgorithm: moves }),
      
      setEditMode: (isEdit) => set({ isEditMode: isEdit }),
      
      setSelectedColor: (color) => set({ selectedColor: color }),
      
      paintFace: (cubieId, faceIndex) => set((state) => ({
        cubies: state.cubies.map(c => 
          c.id === cubieId 
            ? { ...c, colors: c.colors.map((col, i) => i === faceIndex ? state.selectedColor : col) } 
            : c
        )
      })),
      
      setLanguage: (lang) => set({ language: lang })
    }),
    {
      name: 'magic-cube-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ 
        cubies: state.cubies,
        language: state.language 
      }),
    }
  )
)
