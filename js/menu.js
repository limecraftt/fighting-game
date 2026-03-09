// Menu system state
const menuState = {
  player1Character: null,
  player2Character: null
}

// Character configurations
const characterConfigs = {
  samuraiMack: {
    imageSrc: './img/samuraiMack/Idle.png',
    framesMax: 8,
    scale: 2.5,
    offset: { x: 215, y: 157 },
    sprites: {
      idle: { imageSrc: './img/samuraiMack/Idle.png', framesMax: 8 },
      run: { imageSrc: './img/samuraiMack/Run.png', framesMax: 8 },
      jump: { imageSrc: './img/samuraiMack/Jump.png', framesMax: 2 },
      fall: { imageSrc: './img/samuraiMack/Fall.png', framesMax: 2 },
      attack1: { imageSrc: './img/samuraiMack/Attack1.png', framesMax: 6 },
      takeHit: { imageSrc: './img/samuraiMack/Take Hit - white silhouette.png', framesMax: 4 },
      death: { imageSrc: './img/samuraiMack/Death.png', framesMax: 6 }
    },
    attackBox: {
      offset: { x: 100, y: 50 },
      width: 160,
      height: 50
    }
  },
  kenji: {
    imageSrc: './img/kenji/Idle.png',
    framesMax: 4,
    scale: 2.5,
    offset: { x: 215, y: 167 },
    sprites: {
      idle: { imageSrc: './img/kenji/Idle.png', framesMax: 4 },
      run: { imageSrc: './img/kenji/Run.png', framesMax: 8 },
      jump: { imageSrc: './img/kenji/Jump.png', framesMax: 2 },
      fall: { imageSrc: './img/kenji/Fall.png', framesMax: 2 },
      attack1: { imageSrc: './img/kenji/Attack1.png', framesMax: 4 },
      takeHit: { imageSrc: './img/kenji/Take hit.png', framesMax: 3 },
      death: { imageSrc: './img/kenji/Death.png', framesMax: 7 }
    },
    attackBox: {
      offset: { x: -170, y: 50 },
      width: 170,
      height: 50
    }
  },
  martialHero: {
    imageSrc: './img/martial hero/Idle.png',
    framesMax: 8,
    scale: 2.5,
    offset: { x: 215, y: 167 },
    sprites: {
      idle: { imageSrc: './img/martial hero/Idle.png', framesMax: 8 },
      run: { imageSrc: './img/martial hero/Run.png', framesMax: 8 },
      jump: { imageSrc: './img/martial hero/Going Up.png', framesMax: 3 },
      fall: { imageSrc: './img/martial hero/Going Down.png', framesMax: 3 },
      attack1: { imageSrc: './img/martial hero/Attack1.png', framesMax: 7 },
      takeHit: { imageSrc: './img/martial hero/Take Hit.png', framesMax: 4 },
      death: { imageSrc: './img/martial hero/Death.png', framesMax: 11 }
    },
    attackBox: {
      offset: { x: 100, y: 50 },
      width: 160,
      height: 50
    }
  },
  medievalKing: {
    imageSrc: './img/medieval king/Idle.png',
    framesMax: 8,
    scale: 2.5,
    offset: { x: 215, y: 167 },
    sprites: {
      idle: { imageSrc: './img/medieval king/Idle.png', framesMax: 8 },
      run: { imageSrc: './img/medieval king/Run.png', framesMax: 8 },
      jump: { imageSrc: './img/medieval king/Jump.png', framesMax: 2 },
      fall: { imageSrc: './img/medieval king/Fall.png', framesMax: 2 },
      attack1: { imageSrc: './img/medieval king/Attack1.png', framesMax: 4 },
      takeHit: { imageSrc: './img/medieval king/Take Hit.png', framesMax: 4 },
      death: { imageSrc: './img/medieval king/Death.png', framesMax: 6 }
    },
    attackBox: {
      offset: { x: 100, y: 50 },
      width: 160,
      height: 50
    }
  }
}

// Start button - go to character select
document.getElementById('startButton').addEventListener('click', () => {
  document.getElementById('startScreen').style.display = 'none'
  document.getElementById('characterSelect').style.display = 'flex'
})

// Character selection
document.querySelectorAll('.character-option').forEach(option => {
  option.addEventListener('click', function() {
    const player = this.dataset.player
    const character = this.dataset.character
    
    // Remove previous selection for this player
    const playerOptions = document.querySelectorAll(`.character-option[data-player="${player}"]`)
    playerOptions.forEach(opt => {
      opt.style.boxShadow = 'none'
    })
    
    // Highlight selected character
    this.style.boxShadow = '0 0 30px rgba(255, 255, 255, 0.8)'
    
    // Store selection
    if (player === '1') {
      menuState.player1Character = character
    } else {
      menuState.player2Character = character
    }
    
    // Enable confirm button if both players selected
    const confirmBtn = document.getElementById('confirmSelection')
    if (menuState.player1Character && menuState.player2Character) {
      confirmBtn.style.opacity = '1'
      confirmBtn.style.pointerEvents = 'auto'
      confirmBtn.disabled = false
      confirmBtn.onmouseover = function() { this.style.transform = 'scale(1.05)' }
      confirmBtn.onmouseout = function() { this.style.transform = 'scale(1)' }
    }
  })
})

// Confirm selection and start game
document.getElementById('confirmSelection').addEventListener('click', () => {
  document.getElementById('characterSelect').style.display = 'none'
  startGame()
})

// Rematch button
document.getElementById('rematchButton').addEventListener('click', () => {
  document.getElementById('rematchScreen').style.display = 'none'
  resetGame()
  startGame()
})

// Main menu button
document.getElementById('mainMenuButton').addEventListener('click', () => {
  document.getElementById('rematchScreen').style.display = 'none'
  document.getElementById('startScreen').style.display = 'flex'
  menuState.player1Character = null
  menuState.player2Character = null
  
  // Reset character selections visually
  document.querySelectorAll('.character-option').forEach(opt => {
    opt.style.boxShadow = 'none'
  })
  
  const confirmBtn = document.getElementById('confirmSelection')
  confirmBtn.style.opacity = '0.5'
  confirmBtn.style.pointerEvents = 'none'
  confirmBtn.disabled = true
})