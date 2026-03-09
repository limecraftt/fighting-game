const canvas = document.querySelector('canvas')
const c = canvas.getContext('2d')

// Make canvas responsive
function resizeCanvas() {
  canvas.width = window.innerWidth
  canvas.height = window.innerHeight
}

// Initial resize
resizeCanvas()

// Resize on window resize
window.addEventListener('resize', () => {
  resizeCanvas()
})

c.fillRect(0, 0, canvas.width, canvas.height)

const gravity = 0.7

// Game variables
let player
let enemy
let background
let shop
let animationId
let timer
let timerId

// Initialize background and shop (responsive positions)
function initializeBackground() {
  background = new Sprite({
    position: {
      x: 0,
      y: 0
    },
    imageSrc: './img/background.png'
  })

  // Position shop on the ground level (83% of canvas height is ground)
  const shopScale = 2.75 * (canvas.height / 576)
  const shopHeight = 64 * shopScale // approximate shop sprite height
  const groundLevel = canvas.height * 0.83
  
  shop = new Sprite({
    position: {
      x: canvas.width * 0.58,
      y: groundLevel - shopHeight
    },
    imageSrc: './img/shop.png',
    scale: shopScale,
    framesMax: 6
  })
}

// Create fighter based on character selection
function createFighter(characterName, isPlayer1) {
  const config = characterConfigs[characterName]
  
  // Calculate responsive positions
  const playerStartX = canvas.width * 0.1
  const enemyStartX = canvas.width * 0.75
  
  // Scale the sprite and offset based on screen size
  const screenScale = canvas.height / 576
  
  return new Fighter({
    position: {
      x: isPlayer1 ? playerStartX : enemyStartX,
      y: 0
    },
    velocity: {
      x: 0,
      y: 0
    },
    offset: {
      x: config.offset.x * screenScale,
      y: config.offset.y * screenScale
    },
    imageSrc: config.imageSrc,
    framesMax: config.framesMax,
    scale: config.scale * screenScale,
    sprites: {
      idle: {
        imageSrc: config.sprites.idle.imageSrc,
        framesMax: config.sprites.idle.framesMax
      },
      run: {
        imageSrc: config.sprites.run.imageSrc,
        framesMax: config.sprites.run.framesMax
      },
      jump: {
        imageSrc: config.sprites.jump.imageSrc,
        framesMax: config.sprites.jump.framesMax
      },
      fall: {
        imageSrc: config.sprites.fall.imageSrc,
        framesMax: config.sprites.fall.framesMax
      },
      attack1: {
        imageSrc: config.sprites.attack1.imageSrc,
        framesMax: config.sprites.attack1.framesMax
      },
      takeHit: {
        imageSrc: config.sprites.takeHit.imageSrc,
        framesMax: config.sprites.takeHit.framesMax
      },
      death: {
        imageSrc: config.sprites.death.imageSrc,
        framesMax: config.sprites.death.framesMax
      }
    },
    attackBox: {
      offset: {
        x: config.attackBox.offset.x * screenScale,
        y: config.attackBox.offset.y * screenScale
      },
      width: config.attackBox.width * screenScale,
      height: config.attackBox.height * screenScale
    }
  })
}

// Initialize game with selected characters
function startGame() {
  // Initialize background first
  initializeBackground()
  
  // Create fighters based on menu selections
  player = createFighter(menuState.player1Character, true)
  enemy = createFighter(menuState.player2Character, false)
  
  // Reset health bars
  gsap.to('#playerHealth', {
    width: '100%',
    duration: 0
  })
  gsap.to('#enemyHealth', {
    width: '100%',
    duration: 0
  })
  
  // Hide display text
  document.querySelector('#displayText').style.display = 'none'
  
  // Reset and start timer
  timer = 60
  document.querySelector('#timer').innerHTML = timer
  decreaseTimer()
  
  // Start animation loop
  animate()
}

// Reset game state for rematch
function resetGame() {
  // Cancel existing animation frame
  if (animationId) {
    window.cancelAnimationFrame(animationId)
  }
  
  // Clear existing timer
  if (timerId) {
    clearTimeout(timerId)
  }
  
  // Reset key states
  keys.a.pressed = false
  keys.d.pressed = false
  keys.ArrowLeft.pressed = false
  keys.ArrowRight.pressed = false
}

const keys = {
  a: {
    pressed: false
  },
  d: {
    pressed: false
  },
  ArrowRight: {
    pressed: false
  },
  ArrowLeft: {
    pressed: false
  }
}

function animate() {
  animationId = window.requestAnimationFrame(animate)
  c.fillStyle = 'black'
  c.fillRect(0, 0, canvas.width, canvas.height)
  
  // Only draw if objects exist
  if (background) background.update()
  if (shop) shop.update()
  
  c.fillStyle = 'rgba(255, 255, 255, 0.15)'
  c.fillRect(0, 0, canvas.width, canvas.height)
  
  if (player) player.update()
  if (enemy) enemy.update()

  if (!player || !enemy) return

  player.velocity.x = 0
  enemy.velocity.x = 0

  // Scale movement speed to screen width
  const moveSpeed = 5 * (canvas.width / 1024)

  // player movement
  if (keys.a.pressed && player.lastKey === 'a') {
    player.velocity.x = -moveSpeed
    player.switchSprite('run')
  } else if (keys.d.pressed && player.lastKey === 'd') {
    player.velocity.x = moveSpeed
    player.switchSprite('run')
  } else {
    player.switchSprite('idle')
  }

  // jumping
  if (player.velocity.y < 0) {
    player.switchSprite('jump')
  } else if (player.velocity.y > 0) {
    player.switchSprite('fall')
  }

  // Enemy movement
  if (keys.ArrowLeft.pressed && enemy.lastKey === 'ArrowLeft') {
    enemy.velocity.x = -moveSpeed
    enemy.switchSprite('run')
  } else if (keys.ArrowRight.pressed && enemy.lastKey === 'ArrowRight') {
    enemy.velocity.x = moveSpeed
    enemy.switchSprite('run')
  } else {
    enemy.switchSprite('idle')
  }

  // jumping
  if (enemy.velocity.y < 0) {
    enemy.switchSprite('jump')
  } else if (enemy.velocity.y > 0) {
    enemy.switchSprite('fall')
  }

  // detect for collision & enemy gets hit
  if (
    rectangularCollision({
      rectangle1: player,
      rectangle2: enemy
    }) &&
    player.isAttacking &&
    player.framesCurrent === 4
  ) {
    enemy.takeHit()
    player.isAttacking = false

    gsap.to('#enemyHealth', {
      width: enemy.health + '%'
    })
  }

  // if player misses
  if (player.isAttacking && player.framesCurrent === 4) {
    player.isAttacking = false
  }

  // this is where our player gets hit
  if (
    rectangularCollision({
      rectangle1: enemy,
      rectangle2: player
    }) &&
    enemy.isAttacking &&
    enemy.framesCurrent === 2
  ) {
    player.takeHit()
    enemy.isAttacking = false

    gsap.to('#playerHealth', {
      width: player.health + '%'
    })
  }

  // if player misses
  if (enemy.isAttacking && enemy.framesCurrent === 2) {
    enemy.isAttacking = false
  }

  // end game based on health
  if (enemy.health <= 0 || player.health <= 0) {
    determineWinner({ player, enemy, timerId })
  }
}

// Scale jump velocity to screen height
const jumpVelocity = () => -20 * (canvas.height / 576)

window.addEventListener('keydown', (event) => {
  if (!player || !enemy) return
  
  if (!player.dead) {
    switch (event.key) {
      case 'd':
        keys.d.pressed = true
        player.lastKey = 'd'
        break
      case 'a':
        keys.a.pressed = true
        player.lastKey = 'a'
        break
      case 'w':
        player.velocity.y = jumpVelocity()
        break
      case ' ':
        player.attack()
        break
    }
  }

  if (!enemy.dead) {
    switch (event.key) {
      case 'ArrowRight':
        keys.ArrowRight.pressed = true
        enemy.lastKey = 'ArrowRight'
        break
      case 'ArrowLeft':
        keys.ArrowLeft.pressed = true
        enemy.lastKey = 'ArrowLeft'
        break
      case 'ArrowUp':
        enemy.velocity.y = jumpVelocity()
        break
      case 'ArrowDown':
        enemy.attack()
        break
    }
  }
})

window.addEventListener('keyup', (event) => {
  switch (event.key) {
    case 'd':
      keys.d.pressed = false
      break
    case 'a':
      keys.a.pressed = false
      break
  }

  // enemy keys
  switch (event.key) {
    case 'ArrowRight':
      keys.ArrowRight.pressed = false
      break
    case 'ArrowLeft':
      keys.ArrowLeft.pressed = false
      break
  }
})