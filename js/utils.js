function rectangularCollision({ rectangle1, rectangle2 }) {
  return (
    rectangle1.attackBox.position.x + rectangle1.attackBox.width >=
      rectangle2.position.x &&
    rectangle1.attackBox.position.x <=
      rectangle2.position.x + rectangle2.width &&
    rectangle1.attackBox.position.y + rectangle1.attackBox.height >=
      rectangle2.position.y &&
    rectangle1.attackBox.position.y <= rectangle2.position.y + rectangle2.height
  )
}

function determineWinner({ player, enemy, timerId }) {
  clearTimeout(timerId)
  
  // Determine winner text
  let winnerText = 'Tie'
  if (player.health > enemy.health) {
    winnerText = 'Player 1 Wins!'
  } else if (player.health < enemy.health) {
    winnerText = 'Player 2 Wins!'
  }
  
  // Update winner text in rematch screen
  document.querySelector('#winnerText').innerHTML = winnerText
  
  // Show rematch screen after a short delay
  setTimeout(() => {
    document.querySelector('#rematchScreen').style.display = 'flex'
  }, 2000)
  
  // Also show the in-game display text
  document.querySelector('#displayText').style.display = 'flex'
  document.querySelector('#displayText').innerHTML = winnerText
}

function decreaseTimer() {
  if (timer > 0) {
    timerId = setTimeout(decreaseTimer, 1000)
    timer--
    document.querySelector('#timer').innerHTML = timer
  }

  if (timer === 0) {
    determineWinner({ player, enemy, timerId })
  }
}