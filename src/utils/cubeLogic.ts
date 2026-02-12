import { Cubie, Vector3 } from '../store/cubeStore'
import * as THREE from 'three'

// Map color to face char
const COLOR_MAP: Record<string, string> = {
  '#ffffff': 'U', // White
  '#b90000': 'R', // Red
  '#009b48': 'F', // Green
  '#ffd500': 'D', // Yellow
  '#ff5900': 'L', // Orange
  '#0045ad': 'B', // Blue
}

// Helper to determine facelet string from cubies
// Standard Order: U1...U9 R1...R9 F1...F9 D1...D9 L1...L9 B1...B9
// U: y=1, sorted by z (back to front), then x (left to right)
// Wait, standard is:
// U face: Top left, top mid, top right, mid left...
// Let's assume looking at the face.
// U face (looking down from +Y): -Z is Up, +Z is Down. -X is Left, +X is Right.
// So rows are z=-1, z=0, z=1. Cols are x=-1, x=0, x=1.
// 
// R face (looking from +X): +Y is Up, -Y is Down. +Z is Left, -Z is Right.
// Rows y=1, y=0, y=-1. Cols z=1, z=0, z=-1.
//
// F face (looking from +Z): +Y is Up, -Y is Down. -X is Left, +X is Right.
// Rows y=1, y=0, y=-1. Cols x=-1, x=0, x=1.
//
// D face (looking from -Y): +Z is Up, -Z is Down. -X is Left, +X is Right.
// Rows z=1, z=0, z=-1. Cols x=-1, x=0, x=1.
//
// L face (looking from -X): +Y is Up, -Y is Down. -Z is Left, +Z is Right.
// Rows y=1, y=0, y=-1. Cols z=-1, z=0, z=1.
//
// B face (looking from -Z): +Y is Up, -Y is Down. +X is Left, -X is Right.
// Rows y=1, y=0, y=-1. Cols x=1, x=0, x=-1.

// We need to find which cubie is at each slot, and which color is facing that direction.
// A cubie has an initial position (defining its colors) and current rotation.

// Initial colors mapping (based on initial pos)
// x=1: Right (Red), x=-1: Left (Orange)
// y=1: Up (White), y=-1: Down (Yellow)
// z=1: Front (Green), z=-1: Back (Blue)

const getFaceColor = (cubie: Cubie, faceNormal: Vector3): string => {
  // We need to rotate the face normal by the INVERSE of the cubie's rotation
  // to find which initial side corresponds to this world direction.
  // OR, we rotate the cubie's initial face vectors by the cubie's rotation
  // to see which one aligns with the world normal.
  
  const rotation = new THREE.Euler(...cubie.rotation)
  const quaternion = new THREE.Quaternion().setFromEuler(rotation)
  
  // Directions relative to the cubie in its local space
  const directions = [
    { dir: new THREE.Vector3(1, 0, 0), color: '#b90000' }, // Right
    { dir: new THREE.Vector3(-1, 0, 0), color: '#ff5900' }, // Left
    { dir: new THREE.Vector3(0, 1, 0), color: '#ffffff' }, // Up
    { dir: new THREE.Vector3(0, -1, 0), color: '#ffd500' }, // Down
    { dir: new THREE.Vector3(0, 0, 1), color: '#009b48' }, // Front
    { dir: new THREE.Vector3(0, 0, -1), color: '#0045ad' }, // Back
  ]

  const worldNormal = new THREE.Vector3(...faceNormal)
  
  let bestDot = -Infinity
  let bestColor = 'black'

  directions.forEach(d => {
    // Check if this face even exists on this cubie (e.g. core doesn't have Right face if x!=1)
    // Actually, we can just check all 6. The ones that don't "exist" shouldn't matter if we query correct positions.
    // Wait, a corner piece has 3 colors. We need to know which one is pointing in worldNormal.
    
    // Rotate local direction to world space
    const worldDir = d.dir.clone().applyQuaternion(quaternion)
    const dot = worldDir.dot(worldNormal)
    if (dot > bestDot) {
      bestDot = dot
      bestColor = d.color
    }
  })
  
  return COLOR_MAP[bestColor] || 'U'
}

/**
 * 获取魔方展开图数据
 * 返回一个包含 6 个面的对象，每个面是一个 3x3 的颜色数组
 */
export interface PieceData {
  id: number
  type: 'Corner' | 'Edge' | 'Center'
  initialPos: [number, number, number]
  currentPos: [number, number, number]
  colors: string[]
}

export const getPieceData = (cubies: Cubie[]): PieceData[] => {
  return cubies.filter(c => !(c.initialPosition[0] === 0 && c.initialPosition[1] === 0 && c.initialPosition[2] === 0))
    .map(c => {
      const x = Math.abs(c.initialPosition[0])
      const y = Math.abs(c.initialPosition[1])
      const z = Math.abs(c.initialPosition[2])
      const sum = x + y + z
      
      let type: 'Corner' | 'Edge' | 'Center' = 'Center'
      if (sum === 3) type = 'Corner'
      else if (sum === 2) type = 'Edge'
      
      // Get colors of this cubie
      const colors: string[] = []
      const directions = [
        new THREE.Vector3(1, 0, 0),
        new THREE.Vector3(-1, 0, 0),
        new THREE.Vector3(0, 1, 0),
        new THREE.Vector3(0, -1, 0),
        new THREE.Vector3(0, 0, 1),
        new THREE.Vector3(0, 0, -1),
      ]
      
      directions.forEach(dir => {
        const color = getPieceColorInDirection(c, dir)
        if (color !== 'black') colors.push(color)
      })

      return {
        id: c.id,
        type,
        initialPos: c.initialPosition,
        currentPos: [Math.round(c.position[0]), Math.round(c.position[1]), Math.round(c.position[2])],
        colors
      }
    })
}

const getPieceColorInDirection = (cubie: Cubie, worldNormal: THREE.Vector3): string => {
  const rotation = new THREE.Euler(...cubie.rotation)
  const quaternion = new THREE.Quaternion().setFromEuler(rotation)
  
  // Let's simplify: we just want to know the current colors visible on this piece
  // based on its initial position faces.
  const x = cubie.initialPosition[0]
  const y = cubie.initialPosition[1]
  const z = cubie.initialPosition[2]
  
  const pieceFaces = []
  if (x === 1) pieceFaces.push({ dir: new THREE.Vector3(1, 0, 0), color: '#b90000' })
  if (x === -1) pieceFaces.push({ dir: new THREE.Vector3(-1, 0, 0), color: '#ff5900' })
  if (y === 1) pieceFaces.push({ dir: new THREE.Vector3(0, 1, 0), color: '#ffffff' })
  if (y === -1) pieceFaces.push({ dir: new THREE.Vector3(0, -1, 0), color: '#ffd500' })
  if (z === 1) pieceFaces.push({ dir: new THREE.Vector3(0, 0, 1), color: '#009b48' })
  if (z === -1) pieceFaces.push({ dir: new THREE.Vector3(0, 0, -1), color: '#0045ad' })

  let foundColor = 'black'

  pieceFaces.forEach(f => {
    const worldDir = f.dir.clone().applyQuaternion(quaternion)
    const dot = worldDir.dot(worldNormal)
    if (dot > 0.9) { // High threshold to match the face
      foundColor = f.color
    }
  })
  
  return foundColor
}

export const getCubeNetData = (cubies: Cubie[]): Record<string, string[][]> => {
  const getCubieAt = (x: number, y: number, z: number) => {
    return cubies.find(c => 
      Math.round(c.position[0]) === x && 
      Math.round(c.position[1]) === y && 
      Math.round(c.position[2]) === z
    )
  }

  const getFaceColors = (faceName: string) => {
    const colors: string[][] = [[], [], []]
    const normal = new THREE.Vector3()
    
    // 根据面确定法向量和坐标遍历顺序
    // 逻辑参考 getCubeStateString
    switch(faceName) {
      case 'U': // Top
        normal.set(0, 1, 0)
        for (let z = -1; z <= 1; z++) {
          for (let x = -1; x <= 1; x++) {
            const cubie = getCubieAt(x, 1, z)
            colors[z+1][x+1] = cubie ? getColorHex(cubie, [0, 1, 0]) : '#333'
          }
        }
        break
      case 'D': // Bottom
        normal.set(0, -1, 0)
        for (let z = 1; z >= -1; z--) {
          for (let x = -1; x <= 1; x++) {
            const cubie = getCubieAt(x, -1, z)
            colors[1-z+1] ? null : colors[1-z] = [] // Fix index mapping
            const row = 1-z, col = x+1
            colors[row][col] = cubie ? getColorHex(cubie, [0, -1, 0]) : '#333'
          }
        }
        break
      case 'L': // Left
        normal.set(-1, 0, 0)
        for (let y = 1; y >= -1; y--) {
          for (let z = -1; z <= 1; z++) {
            const cubie = getCubieAt(-1, y, z)
            const row = 1-y, col = z+1
            colors[row][col] = cubie ? getColorHex(cubie, [-1, 0, 0]) : '#333'
          }
        }
        break
      case 'R': // Right
        normal.set(1, 0, 0)
        for (let y = 1; y >= -1; y--) {
          for (let z = 1; z >= -1; z--) {
            const cubie = getCubieAt(1, y, z)
            const row = 1-y, col = 1-z
            colors[row][col] = cubie ? getColorHex(cubie, [1, 0, 0]) : '#333'
          }
        }
        break
      case 'F': // Front
        normal.set(0, 0, 1)
        for (let y = 1; y >= -1; y--) {
          for (let x = -1; x <= 1; x++) {
            const cubie = getCubieAt(x, y, 1)
            const row = 1-y, col = x+1
            colors[row][col] = cubie ? getColorHex(cubie, [0, 0, 1]) : '#333'
          }
        }
        break
      case 'B': // Back
        normal.set(0, 0, -1)
        for (let y = 1; y >= -1; y--) {
          for (let x = 1; x >= -1; x--) {
            const cubie = getCubieAt(x, y, -1)
            const row = 1-y, col = 1-x
            colors[row][col] = cubie ? getColorHex(cubie, [0, 0, -1]) : '#333'
          }
        }
        break
    }
    return colors
  }

  return {
    U: getFaceColors('U'),
    D: getFaceColors('D'),
    L: getFaceColors('L'),
    R: getFaceColors('R'),
    F: getFaceColors('F'),
    B: getFaceColors('B'),
  }
}

const getColorHex = (cubie: Cubie, faceNormal: [number, number, number]): string => {
  const rotation = new THREE.Euler(...cubie.rotation)
  const quaternion = new THREE.Quaternion().setFromEuler(rotation)
  const directions = [
    { dir: new THREE.Vector3(1, 0, 0), color: '#b90000' },
    { dir: new THREE.Vector3(-1, 0, 0), color: '#ff5900' },
    { dir: new THREE.Vector3(0, 1, 0), color: '#ffffff' },
    { dir: new THREE.Vector3(0, -1, 0), color: '#ffd500' },
    { dir: new THREE.Vector3(0, 0, 1), color: '#009b48' },
    { dir: new THREE.Vector3(0, 0, -1), color: '#0045ad' },
  ]
  const worldNormal = new THREE.Vector3(...faceNormal)
  let bestDot = -Infinity
  let bestColor = '#333'
  directions.forEach(d => {
    const worldDir = d.dir.clone().applyQuaternion(quaternion)
    const dot = worldDir.dot(worldNormal)
    if (dot > bestDot) {
      bestDot = dot
      bestColor = d.color
    }
  })
  return bestColor
}

export const getCubeStateString = (cubies: Cubie[]): string => {
  const getCubieAt = (x: number, y: number, z: number) => {
    return cubies.find(c => 
      Math.round(c.position[0]) === x && 
      Math.round(c.position[1]) === y && 
      Math.round(c.position[2]) === z
    )
  }

  let state = ''

  // U Face: y=1. Rows: z=-1, 0, 1. Cols: x=-1, 0, 1.
  for (let z = -1; z <= 1; z++) {
    for (let x = -1; x <= 1; x++) {
      const cubie = getCubieAt(x, 1, z)
      if (cubie) state += getFaceColor(cubie, [0, 1, 0])
    }
  }

  // R Face: x=1. Rows: y=1, 0, -1. Cols: z=1, 0, -1.
  for (let y = 1; y >= -1; y--) {
    for (let z = 1; z >= -1; z--) {
      const cubie = getCubieAt(1, y, z)
      if (cubie) state += getFaceColor(cubie, [1, 0, 0])
    }
  }

  // F Face: z=1. Rows: y=1, 0, -1. Cols: x=-1, 0, 1.
  for (let y = 1; y >= -1; y--) {
    for (let x = -1; x <= 1; x++) {
      const cubie = getCubieAt(x, y, 1)
      if (cubie) state += getFaceColor(cubie, [0, 0, 1])
    }
  }

  // D Face: y=-1. Rows: z=1, 0, -1. Cols: x=-1, 0, 1.
  for (let z = 1; z >= -1; z--) {
    for (let x = -1; x <= 1; x++) {
      const cubie = getCubieAt(x, -1, z)
      if (cubie) state += getFaceColor(cubie, [0, -1, 0])
    }
  }

  // L Face: x=-1. Rows: y=1, 0, -1. Cols: z=-1, 0, 1.
  for (let y = 1; y >= -1; y--) {
    for (let z = -1; z <= 1; z++) {
      const cubie = getCubieAt(-1, y, z)
      if (cubie) state += getFaceColor(cubie, [-1, 0, 0])
    }
  }

  // B Face: z=-1. Rows: y=1, 0, -1. Cols: x=1, 0, -1.
  for (let y = 1; y >= -1; y--) {
    for (let x = 1; x >= -1; x--) {
      const cubie = getCubieAt(x, y, -1)
      if (cubie) state += getFaceColor(cubie, [0, 0, -1])
    }
  }

  return state
}
