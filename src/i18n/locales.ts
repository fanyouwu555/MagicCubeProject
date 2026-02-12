
export type Language = 'en' | 'zh'

export const translations = {
  en: {
    // Sidebar
    play: 'Play',
    learn: 'Learn',
    edit: 'Edit',
    freePlaySolve: 'Free Play / Solve',
    learnAlgorithms: 'Learn Algorithms',
    colorPalette: 'Color Palette',
    instructions: 'Instructions',
    editInstructions: [
      'Select a color from the palette above.',
      'Click on any face of the cube to paint it.',
      'Use "Reset" to clear changes.',
      'Note: Invalid states may not solve.'
    ],
    learnInstructions: [
      'Click "Demo" to set up the case.',
      'The cube will scramble to the setup state.',
      'Use the Next Step button to step through the algorithm.'
    ],
    method: 'Method',
    category: 'Category',
    demo: 'Demo',
    
    // Controls
    randomScramble: 'Random Scramble',
    calculateSolution: 'Calculate Optimal Solution',
    nextStep: 'Next Step',
    autoPlay: 'Auto Play',
    pause: 'Pause',
    resetCube: 'Reset Cube',
    scramble: 'Scramble',
    solution: 'Solution',
    errorSolving: 'Error solving',
    movesLeft: 'moves left',
    
    // General
    step: 'Step',
  },
  zh: {
    // Sidebar
    play: '自由模式',
    learn: '教学模式',
    edit: '编辑模式',
    freePlaySolve: '自由练习 / 求解',
    learnAlgorithms: '学习公式',
    colorPalette: '调色板',
    instructions: '使用说明',
    editInstructions: [
      '从上方调色板选择颜色。',
      '点击魔方表面进行涂色。',
      '使用“重置”清除更改。',
      '注意：不合法的状态可能无法还原。'
    ],
    learnInstructions: [
      '点击“演示”设置魔方状态。',
      '魔方将自动打乱至对应状态。',
      '使用“下一步”按钮逐步学习公式。'
    ],
    method: '方法',
    category: '分类',
    demo: '演示',
    
    // Controls
    randomScramble: '随机打乱',
    calculateSolution: '计算最优解',
    nextStep: '下一步',
    autoPlay: '自动播放',
    pause: '暂停',
    resetCube: '重置魔方',
    scramble: '打乱公式',
    solution: '还原步骤',
    errorSolving: '求解失败',
    movesLeft: '剩余步数',
    
    // General
    step: '步',
  }
}
