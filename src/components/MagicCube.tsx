import { useRef, useEffect, useState, useMemo } from 'react'
import { useFrame, ThreeEvent } from '@react-three/fiber'
import * as THREE from 'three'
import { useCubeStore, Cubie } from '../store/cubeStore'

const CUBE_SIZE = 1
const SPACING = 0.05
const DRAG_THRESHOLD = 0.3 // 增加拖拽阈值，减少灵敏度

// Map standard moves to axis and layer
// U, D: y-axis. L, R: x-axis. F, B: z-axis.
const getMoveParams = (move: string) => {
  const face = move[0]
  const isPrime = move.includes("'")
  const isDouble = move.includes("2")
  
  let axis: 'x' | 'y' | 'z' = 'y'
  let layer: number | 'all' = 0
  
  // Base angle is -PI/2 (90 deg CW around axis usually)
  // We adjust based on face direction
  let angle = -Math.PI / 2
  if (isPrime) angle = Math.PI / 2
  if (isDouble) angle = -Math.PI

  switch (face) {
    case 'R': // Right face (x=1). Normal +X. CW means -angle around +X.
      axis = 'x'; layer = 1; 
      break
    case 'L': // Left face (x=-1). Normal -X. CW looking at -X means CCW around +X. So +angle around +X.
      axis = 'x'; layer = -1; angle = -angle
      break
    case 'M': // Middle layer (x=0). Follows L direction.
      axis = 'x'; layer = 0; angle = -angle
      break
    case 'x': // Rotate whole cube on R. Follows R direction.
      axis = 'x'; layer = 'all';
      break

    case 'U': // Up face (y=1). Normal +Y. CW means -angle around +Y.
      axis = 'y'; layer = 1; 
      break
    case 'D': // Down face (y=-1). Normal -Y. CW looking at -Y means +angle around +Y.
      axis = 'y'; layer = -1; angle = -angle
      break
    case 'E': // Equator layer (y=0). Follows D direction.
      axis = 'y'; layer = 0; angle = -angle
      break
    case 'y': // Rotate whole cube on U. Follows U direction.
      axis = 'y'; layer = 'all';
      break

    case 'F': // Front face (z=1). Normal +Z. CW means -angle around +Z.
      axis = 'z'; layer = 1; 
      break
    case 'B': // Back face (z=-1). Normal -Z. CW looking at -Z means +angle around +Z.
      axis = 'z'; layer = -1; angle = -angle
      break
    case 'S': // Standing layer (z=0). Follows F direction.
      axis = 'z'; layer = 0; 
      break
    case 'z': // Rotate whole cube on F. Follows F direction.
      axis = 'z'; layer = 'all';
      break
  }
  
  return { axis, layer, angle }
}

const CubieMesh = ({ cubie, onPointerDown, onPointerMove, onPointerUp }: { 
  cubie: Cubie, 
  groupRef: React.MutableRefObject<THREE.Group | null>
  onPointerDown: (e: ThreeEvent<PointerEvent>, cubie: Cubie) => void
  onPointerMove: (e: ThreeEvent<PointerEvent>) => void
  onPointerUp: (e: ThreeEvent<PointerEvent>) => void
}) => {
  const meshRef = useRef<THREE.Mesh>(null)
  
  // Materials based on current colors
  const materials = useMemo(() => {
    return cubie.colors.map(c => new THREE.MeshStandardMaterial({ color: c }))
  }, [cubie.colors])
  
  useEffect(() => {
    if (meshRef.current) {
      meshRef.current.position.set(...cubie.position)
      meshRef.current.rotation.set(...cubie.rotation)
      // Store the cubie ID in user data for easy access
      meshRef.current.userData = { id: cubie.id }
    }
  }, [cubie.position, cubie.rotation])

  return (
    <mesh 
      ref={meshRef} 
      material={materials}
      onPointerDown={(e) => {
        e.stopPropagation()
        onPointerDown(e, cubie)
      }}
      onPointerMove={(e) => {
        e.stopPropagation()
        onPointerMove(e)
      }}
      onPointerUp={(e) => {
        e.stopPropagation()
        onPointerUp(e)
      }}
    >
      <boxGeometry args={[CUBE_SIZE - SPACING, CUBE_SIZE - SPACING, CUBE_SIZE - SPACING]} />
    </mesh>
  )
}

export const MagicCube = () => {
  const { 
    cubies, 
    animationQueue, 
    completeAnimation, 
    updateAnimationState, 
    addToQueue, 
    isAnimating,
    animationState,
    isEditMode,
    paintFace,
    setCubies,
    reset
  } = useCubeStore()
  const groupRef = useRef<THREE.Group>(null)

  const [dragState, setDragState] = useState<{
    active: boolean
    startPoint: THREE.Vector3
    startFaceNormal: THREE.Vector3
    cubie: Cubie | null
  }>({ active: false, startPoint: new THREE.Vector3(), startFaceNormal: new THREE.Vector3(), cubie: null })

  // Validate cubie data on load
  useEffect(() => {
    // Check for NaN or corrupted data
    const validCubies: Cubie[] = cubies.map(c => {
      const p = c.position
      const r = c.rotation
      const ip = c.initialPosition
      
      // Detailed check for each component
      const isPosInvalid = !p || p.some(val => isNaN(val) || !isFinite(val))
      const isRotInvalid = !r || r.some(val => isNaN(val) || !isFinite(val))
      const isInitPosInvalid = !ip || ip.some(val => isNaN(val) || !isFinite(val))

      if (isPosInvalid || isRotInvalid || isInitPosInvalid) {
        console.error('Found corrupted cubie data, resetting to initial state:', c)
        return {
          ...c,
          position: (c.initialPosition && c.initialPosition.length === 3) ? [...c.initialPosition] : [0,0,0] as [number, number, number],
          rotation: [0, 0, 0] as [number, number, number]
        }
      }
      return c
    })
    
    // Check if lengths match and if any data was actually fixed
    const isLengthMismatch = validCubies.length !== 27
    const hasFixes = validCubies.some((c, i) => c !== cubies[i])

    if (isLengthMismatch || hasFixes) {
       console.log('Sanitizing cubies state...', { isLengthMismatch, hasFixes })
       // If length is wrong, we must regenerate entirely
       if (isLengthMismatch) {
          reset()
       } else {
          setCubies(validCubies)
       }
    }
  }, [cubies, setCubies, reset])

  // Drag Handlers
  const handlePointerDown = (e: ThreeEvent<PointerEvent>, cubie: Cubie) => {
    e.stopPropagation() // Prevent orbit controls from messing up
    
    if (isEditMode) {
      if (!e.face) return
      // e.face.normal is in object space (local to the cubie mesh)
      const n = e.face.normal
      let faceIndex = -1
      if (n.x > 0.5) faceIndex = 0
      else if (n.x < -0.5) faceIndex = 1
      else if (n.y > 0.5) faceIndex = 2
      else if (n.y < -0.5) faceIndex = 3
      else if (n.z > 0.5) faceIndex = 4
      else if (n.z < -0.5) faceIndex = 5
      
      if (faceIndex !== -1) {
        paintFace(cubie.id, faceIndex)
      }
      return
    }

    if (isAnimating || animationState.active) return
    if (!e.face) return
    
    // Transform normal to world space for drag logic
    const normal = e.face.normal.clone()
    if (e.object) normal.transformDirection(e.object.matrixWorld)
    // Round normal to nearest axis to be safe
    normal.x = Math.round(normal.x)
    normal.y = Math.round(normal.y)
    normal.z = Math.round(normal.z)

    setDragState({
      active: true,
      startPoint: e.point.clone(),
      startFaceNormal: normal,
      cubie
    });
    
    // Disable orbit controls? 
    // Usually handled by stopPropagation which we did.
    // But we might want to capture pointer.
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId)
  }

  const handlePointerMove = (e: ThreeEvent<PointerEvent>) => {
    if (!dragState.active || !dragState.cubie) return
    
    const currentPoint = e.point.clone()
    const diff = currentPoint.clone().sub(dragState.startPoint)
    
    if (diff.length() > DRAG_THRESHOLD) {
      // Determine move
      triggerMove(diff, dragState.startFaceNormal, dragState.cubie)
      setDragState({ ...dragState, active: false });
      (e.target as HTMLElement).releasePointerCapture?.(e.pointerId)
    }
  }

  const handlePointerUp = (e: ThreeEvent<PointerEvent>) => {
    if (dragState.active) {
      setDragState({ ...dragState, active: false });
      (e.target as HTMLElement).releasePointerCapture?.(e.pointerId)
    }
  }

  const triggerMove = (diff: THREE.Vector3, normal: THREE.Vector3, cubie: Cubie) => {
    // Logic to determine move string
    const { x: nx, y: ny, z: nz } = normal
    const { x: dx, y: dy, z: dz } = diff
    
    // Round position to find layer
    const cx = Math.round(cubie.position[0])
    const cy = Math.round(cubie.position[1])
    const cz = Math.round(cubie.position[2])

    // Check if Center Piece
    const isCenter = Math.abs(cx) + Math.abs(cy) + Math.abs(cz) === 1

    let move = ''

    if (isCenter) {
      // Whole Cube Rotation
      if (Math.abs(nx) > 0.5) { // Right/Left Face
         // Drag Y -> Rotate Z (Cube Z Rotation? No, usually X/Y/Z)
         // Drag Y -> Rotate whole cube around Z? No.
         // If I drag Up on R face, I want to rotate the whole cube Up (x)
         if (Math.abs(dy) > Math.abs(dz)) {
           // Drag Y -> Rotate X axis
           // Drag +Y -> x (cube rotates up). 
           move = (dy > 0) ? "x" : "x'"
         } else {
           // Drag Z -> Rotate Y axis
           // Drag +Z (towards front) on R face -> y (cube rotates left).
           move = (dz > 0) ? "y" : "y'"
         }
      } else if (Math.abs(ny) > 0.5) { // Up/Down Face
         if (Math.abs(dx) > Math.abs(dz)) {
            // Drag X -> Rotate Z? 
            // Drag +X on U face -> z' (cube tilts right)
            move = (dx > 0) ? "z'" : "z"
         } else {
            // Drag Z -> Rotate X
            // Drag +Z on U face -> x (cube rotates up)
            move = (dz > 0) ? "x" : "x'"
         }
      } else if (Math.abs(nz) > 0.5) { // Front/Back Face
         if (Math.abs(dx) > Math.abs(dy)) {
            // Drag X -> Rotate Y
            // Drag +X on F face -> y' (cube rotates right)
            move = (dx > 0) ? "y'" : "y"
         } else {
            // Drag Y -> Rotate X
            // Drag +Y on F face -> x (cube rotates up)
            move = (dy > 0) ? "x" : "x'"
         }
      }
    } else {
      // Normal Slice Rotation logic (unchanged)
      if (Math.abs(nx) > 0.5) { // Right or Left Face
        if (Math.abs(dy) > Math.abs(dz)) {
          if (Math.abs(dy) > Math.abs(dz)) {
            // Drag Y -> Axis X. Layer cx=1 -> R. cx=-1 -> L.
            move = (dy > 0) ? (cx === 1 ? "R" : "L'") : (cx === 1 ? "R'" : "L")
          }
        } else {
             if (cy === 1) move = (dz > 0) ? "U" : "U'"
             if (cy === -1) move = (dz > 0) ? "D'" : "D"
             if (cy === 0) move = (dz > 0) ? "E'" : "E"
        }
      } else if (Math.abs(ny) > 0.5) { // Up or Down Face
         if (Math.abs(dx) > Math.abs(dz)) {
           if (cz === 1) move = (dx > 0) ? "F" : "F'"
           if (cz === -1) move = (dx > 0) ? "B'" : "B"
           if (cz === 0) move = (dx > 0) ? "S" : "S'"
         } else {
           if (cx === 1) move = (dz > 0) ? "R'" : "R"
           if (cx === -1) move = (dz > 0) ? "L" : "L'"
           if (cx === 0) move = (dz > 0) ? "M" : "M'"
         }
      } else if (Math.abs(nz) > 0.5) { // Front or Back Face
         if (Math.abs(dx) > Math.abs(dy)) {
           if (cy === 1) move = (dx > 0) ? "U'" : "U"
           if (cy === -1) move = (dx > 0) ? "D" : "D'"
           if (cy === 0) move = (dx > 0) ? "E" : "E'"
         } else {
           if (cx === 1) move = (dy > 0) ? "R" : "R'"
           if (cx === -1) move = (dy > 0) ? "L'" : "L"
           if (cx === 0) move = (dy > 0) ? "M'" : "M"
         }
      }
    }

    if (move) addToQueue(move)
  }

  // Animation Loop
  useFrame((_, delta) => {
    if (animationState.active && animationState.move) {
      const { axis, targetAngle, currentAngle, affectedIds } = animationState
      const animationSpeed = animationState.speed || 15
      if (axis === undefined || targetAngle === undefined || currentAngle === undefined) return
      
      // Safety check for NaN
      if (isNaN(targetAngle) || isNaN(currentAngle)) {
          console.error("Animation NaN detected, aborting")
          completeAnimation()
          return
      }

      // Calculate step
      // Limit delta to avoid huge jumps
      const safeDelta = Math.min(delta, 0.05) // Even smaller safe delta
      const stepSize = (targetAngle - currentAngle) * Math.min(safeDelta * animationSpeed, 1)
      
      // Prevent stepSize from being NaN or Infinite
      const step = (isNaN(stepSize) || !isFinite(stepSize)) ? 0 : stepSize
      const nextAngle = currentAngle + step
      
      // Update rotation of affected cubies
      if (groupRef.current) {

         if (affectedIds) {
           const rotationAxis = new THREE.Vector3(
             axis === 'x' ? 1 : 0, 
             axis === 'y' ? 1 : 0, 
             axis === 'z' ? 1 : 0
           )
           
           affectedIds.forEach(id => {
             const object = groupRef.current?.children.find(c => c.userData.id === id)
             if (object) {
               // We need to rotate around world origin (0,0,0)
               // But object.position is in local space of group
               // Group is at (0,0,0) usually.
               
               // Apply rotation step
               object.position.applyAxisAngle(rotationAxis, step)
               object.rotateOnWorldAxis(rotationAxis, step)
             }
           })
           
           updateAnimationState({ currentAngle: nextAngle })
         }
      }

      // Check completion
      if (Math.abs(nextAngle - targetAngle) < 0.01) {
        // Snap to final
        // Update Store State
        const finalRotationAxis = new THREE.Vector3(
              axis === 'x' ? 1 : 0, 
              axis === 'y' ? 1 : 0, 
              axis === 'z' ? 1 : 0
         )
         
         // We need to update the ACTUAL data in store (position and rotation)
        // Note: We rotated visually by 'step' each frame.
        // Now we need to set the final mathematical state.
        // We should calculate the new integer positions/rotations based on the move.
        // Or we can just read the final visual state (which is close to target) and round it.
        
        const newCubies = cubies.map(c => {
           if (affectedIds?.includes(c.id)) {
             // We can calculate the new position/rotation mathematically from the Move
             // Or simpler: use the visual object's final transform (snapped)
             // But visual object was accumulated steps. Might have drift.
             // Better: Apply the exact 90/-90/180 rotation to the Store Data.
             
             const pos = new THREE.Vector3(...c.position)
             pos.applyAxisAngle(finalRotationAxis, targetAngle)
             
             // Round position
             pos.x = Math.round(pos.x)
             pos.y = Math.round(pos.y)
             pos.z = Math.round(pos.z)
             
             // Update rotation
             // Use Quaternion to avoid Gimbal Lock and NaN issues
             const quaternion = new THREE.Quaternion()
             quaternion.setFromEuler(new THREE.Euler(c.rotation[0], c.rotation[1], c.rotation[2]))
             
             const rotationQuat = new THREE.Quaternion()
             rotationQuat.setFromAxisAngle(finalRotationAxis, targetAngle)
             
             quaternion.premultiply(rotationQuat)
             
             const newEuler = new THREE.Euler()
             try {
               newEuler.setFromQuaternion(quaternion)
             } catch (e) {
               console.error("Failed to calculate Euler from quaternion", e)
               newEuler.set(0, 0, 0)
             }
             
             // Check for NaN and Infinity
             const rx = (isNaN(newEuler.x) || !isFinite(newEuler.x)) ? 0 : newEuler.x
             const ry = (isNaN(newEuler.y) || !isFinite(newEuler.y)) ? 0 : newEuler.y
             const rz = (isNaN(newEuler.z) || !isFinite(newEuler.z)) ? 0 : newEuler.z
             
             return {
               ...c,
               position: [pos.x, pos.y, pos.z] as [number, number, number],
               rotation: [rx, ry, rz] as [number, number, number]
             }
           }
           return c
        })
        
        setCubies(newCubies)
        completeAnimation()
      }
    } else {
      // Check Queue
      if (animationQueue.length > 0) {
        const move = animationQueue[0]
        const { axis, layer, angle } = getMoveParams(move)
        
        // Find affected cubies
        const affectedIds = cubies.filter(c => {
          const pos = c.position
          if (layer === 'all') return true
          if (axis === 'x') return Math.round(pos[0]) === layer
          if (axis === 'y') return Math.round(pos[1]) === layer
          if (axis === 'z') return Math.round(pos[2]) === layer
          return false
        }).map(c => c.id)

        updateAnimationState({
          active: true,
          move,
          axis,
          layer,
          targetAngle: angle,
          currentAngle: 0,
          affectedIds,
          speed: 15
        })
      }
    }
  })

  return (
    <group ref={groupRef}>
      {cubies.map(cubie => (
        <CubieMesh 
          key={cubie.id} 
          cubie={cubie} 
          groupRef={groupRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
        />
      ))}
      

    </group>
  )
}
