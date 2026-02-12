// Helper to reverse moves
const reverseMove = (move: string) => {
  if (move.includes("2")) return move
  if (move.includes("'")) return move.replace("'", "")
  return move + "'"
}

const reverseAlg = (alg: string) => {
  return alg.split(' ').reverse().map(reverseMove).join(' ')
}

export const ALGORITHMS = {
  CFOP: {
    OLL: [
      {
        id: 'oll_sune',
        name: 'Sune (OLL 27)',
        alg: "R U R' U R U2 R'",
        description: 'Orients corners with one edge oriented.'
      },
      {
        id: 'oll_antisune',
        name: 'Anti-Sune (OLL 26)',
        alg: "R U2 R' U' R U' R'",
        description: 'Orients corners (inverse of Sune).'
      },
      {
        id: 'oll_h',
        name: 'H-Perm (OLL 21)',
        alg: "R U2 R' U' R U R' U' R U' R'",
        description: 'All edges flipped.'
      }
    ],
    PLL: [
      { 
        id: 'pll_t',
        name: 'T-Perm', 
        alg: "R U R' U' R' F R2 U' R' U' R U R' F'", 
        description: 'Swaps two corners and two edges in a T shape.' 
      },
      { 
        id: 'pll_y',
        name: 'Y-Perm', 
        alg: "F R U' R' U' R U R' F' R U R' U' R' F R F'", 
        description: 'Swaps two corners diagonally and two edges.' 
      },
      {
        id: 'pll_u_a',
        name: 'Ua-Perm',
        alg: "R U' R U R U R U' R' U' R2",
        description: 'Cycles 3 edges counter-clockwise.'
      },
      {
        id: 'pll_u_b',
        name: 'Ub-Perm',
        alg: "R2 U R U R' U' R' U' R' U R'",
        description: 'Cycles 3 edges clockwise.'
      },
      {
        id: 'pll_z',
        name: 'Z-Perm',
        alg: "M2 U M2 U M' U2 M2 U2 M'",
        description: 'Swaps adjacent edges.'
      }
    ]
  },
  Roux: {
    CMLL: [
      {
        id: 'cmll_sune',
        name: 'Sune',
        alg: "R U R' U R U2 R'",
        description: 'Orient and permute corners.'
      },
      {
        id: 'cmll_l',
        name: 'L Case',
        alg: "F R U' R' U' R U R' F'",
        description: 'Orient corners L shape.'
      }
    ],
    LSE: [
      {
        id: 'lse_4a',
        name: '4a: EO',
        alg: "M' U M",
        description: 'Orient edges.'
      },
      {
        id: 'lse_4b',
        name: '4b: UL/UR',
        alg: "M2 U M2",
        description: 'Solve UL and UR edges.'
      }
    ]
  },
  LayerByLayer: {
    Layer3_OLL: [
      {
        id: 'lbl_cross',
        name: 'Yellow Cross',
        alg: "F R U R' U' F'",
        description: 'Make yellow cross on top.'
      }
    ],
    Layer3_PLL: [
      {
        id: 'lbl_corners',
        name: 'Position Corners',
        alg: "U R U' L' U R' U' L",
        description: 'Cycle 3 corners.'
      }
    ]
  },
  CornersFirst: {
    Ortega: [
      {
        id: 'ortega_oll',
        name: 'OLL',
        alg: "R U2 R' U' R U' R'",
        description: 'Orient top face.'
      },
      {
        id: 'ortega_pbl',
        name: 'PBL',
        alg: "R2 U' R2 U2 y R2 U' R2",
        description: 'Permute both layers.'
      }
    ]
  },
  EdgesFirst: {
    Edges: [
      {
        id: 'edge_swap',
        name: 'Edge Swap',
        alg: "M2 U2 M2",
        description: 'Swap opposite edges.'
      }
    ]
  }
}

export const getSetupMoves = (alg: string) => reverseAlg(alg)
