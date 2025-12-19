// GAME VARIABLES
const board = document.getElementById("game-board");
const moveCounter = document.getElementById("move-count");
const timerDisplay = document.getElementById("timer");
const modal = document.getElementById("victory-modal");
const finalMoves = document.getElementById("final-moves");
const finalTime = document.getElementById("final-time");
const restartBtn = document.getElementById("restart-btn");
const bestScoreDisplay = document.getElementById("best-score");
const difficultySelect = document.getElementById("difficulty");

let cards = [];
let flippedCards = [];
let matchedPairs = 0;
let moves = 0;
let timer = null;
let secondsElapsed = 0;
let gameStarted = false;
let isBoardLocked = false;
let gridSize = 4;
const BEST_SCORE_KEY = "memoryBestScore";

const cardValues = ["🍎","🍌","🍇","🍉","🍓","🍒","🥝","🍍","🍑","🍐","🥭","🍋","🍊","🍏","🥥","🍈","🥑","🍆","🥔","🌽"];

function initGame() {
  resetGame();
  loadBestScore();
  createCards();
}

function resetGame() {
  board.innerHTML = "";
  cards = [];
  flippedCards = [];
  matchedPairs = 0;
  moves = 0;
  secondsElapsed = 0;
  gameStarted = false;
  isBoardLocked = false;
  moveCounter.textContent = "0";
  timerDisplay.textContent = "00:00";
  clearInterval(timer);
  modal.classList.remove("show");
  modal.classList.add("hidden");
}

function loadBestScore() {
  const bestScore = JSON.parse(localStorage.getItem(BEST_SCORE_KEY));
  if (bestScore) bestScoreDisplay.textContent = `${bestScore.moves} moves • ${bestScore.time}`;
  else bestScoreDisplay.textContent = "--";
}

function createCards() {
  const totalCards = gridSize * gridSize;
  const pairsNeeded = totalCards / 2;

  let selectedValues = [];
  while (selectedValues.length < pairsNeeded) selectedValues = selectedValues.concat(cardValues);
  selectedValues = selectedValues.slice(0, pairsNeeded);
  const shuffledCards = shuffle([...selectedValues, ...selectedValues]);

  board.style.gridTemplateColumns = `repeat(${gridSize}, 1fr)`;

  shuffledCards.forEach(value => {
    const card = document.createElement("div");
    card.classList.add("card");
    card.dataset.value = value;
    card.innerHTML = `
      <div class="card-inner">
        <div class="card-front">❓</div>
        <div class="card-back">${value}</div>
      </div>`;
    card.addEventListener("click", () => flipCard(card));
    board.appendChild(card);
    cards.push(card);
  });
}

function flipCard(card) {
  if (isBoardLocked || card.classList.contains("flipped") || card.classList.contains("matched")) return;

  if (!gameStarted) { startTimer(); gameStarted = true; }

  card.classList.add("flipped");
  flippedCards.push(card);

  if (flippedCards.length === 2) {
    isBoardLocked = true;
    incrementMoves();

    const [cardOne, cardTwo] = flippedCards;

    if (cardOne.dataset.value === cardTwo.dataset.value) {
      // MATCH: keep flipped
      cardOne.classList.add("matched");
      cardTwo.classList.add("matched");
      flippedCards = [];
      isBoardLocked = false;
      matchedPairs++;
      if (matchedPairs === (gridSize * gridSize)/2) endGame();
    } else {
      // NO MATCH
      setTimeout(() => {
        cardOne.classList.remove("flipped");
        cardTwo.classList.remove("flipped");
        flippedCards = [];
        isBoardLocked = false;
      }, 450);
    }
  }
}

function incrementMoves() { moves++; moveCounter.textContent = moves; }

function startTimer() {
  timer = setInterval(() => { secondsElapsed++; updateTimerDisplay(); }, 1000);
}
function updateTimerDisplay() {
  const minutes = String(Math.floor(secondsElapsed/60)).padStart(2,'0');
  const seconds = String(secondsElapsed % 60).padStart(2,'0');
  timerDisplay.textContent = `${minutes}:${seconds}`;
}

function endGame() {
  clearInterval(timer);
  finalMoves.textContent = moves;
  finalTime.textContent = timerDisplay.textContent;
  saveBestScore();
  modal.classList.remove("hidden");
  setTimeout(() => modal.classList.add("show"), 50);
}

function saveBestScore() {
  const currentScore = { moves, time: timerDisplay.textContent, seconds: secondsElapsed };
  const savedScore = JSON.parse(localStorage.getItem(BEST_SCORE_KEY));
  if (!savedScore || currentScore.moves < savedScore.moves || (currentScore.moves === savedScore.moves && currentScore.seconds < savedScore.seconds)) {
    localStorage.setItem(BEST_SCORE_KEY, JSON.stringify(currentScore));
    bestScoreDisplay.textContent = `${currentScore.moves} moves • ${currentScore.time}`;
  } else if (savedScore) bestScoreDisplay.textContent = `${savedScore.moves} moves • ${savedScore.time}`;
}

function shuffle(array) {
  for (let i=array.length-1;i>0;i--) { const j=Math.floor(Math.random()*(i+1)); [array[i],array[j]]=[array[j],array[i]]; }
  return array;
}

function restartGame() {
  modal.classList.remove("show");
  board.classList.add("restarting");
  setTimeout(() => { initGame(); board.classList.remove("restarting"); }, 300);
}
restartBtn.addEventListener("click", restartGame);

difficultySelect.addEventListener("change", () => { gridSize = parseInt(difficultySelect.value); initGame(); });

initGame();
