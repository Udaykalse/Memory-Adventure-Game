const movesElement = document.getElementById("moves-count");
const timeElement = document.getElementById("time");
const startButton = document.getElementById("start");
const stopButton = document.getElementById("stop");
const gameContainer = document.querySelector(".game-container");
const resultElement = document.getElementById("result");
const controls = document.querySelector(".controls-container");
const bestTimeElement = document.getElementById("best-time");
const bestMovesElement = document.getElementById("best-moves");
const difficultyButtons = document.querySelectorAll(".difficulty button");

let cards;
let interval;
let firstCard = null;
let secondCard = null;
let lockBoard = false;
let gridSize = 4;

const items = [
    { name: "bee", image: "./assets/bee.webp" },
    { name: "crocodile", image: "./assets/crocodile.webp" },
    { name: "macaw", image: "./assets/macaw.webp" },
    { name: "gorilla", image: "./assets/gorilla.webp" },
    { name: "tiger", image: "./assets/tiger.webp" },
    { name: "monkey", image: "./assets/monkey.webp" },
    { name: "chameleon", image: "./assets/chameleon.webp" },
    { name: "piranha", image: "./assets/piranha.webp" },
    { name: "anaconda", image: "./assets/anaconda.webp" },
    { name: "sloth", image: "./assets/sloth.webp" },
    { name: "cockatoo", image: "./assets/cockatoo.webp" },
    { name: "toucan", image: "./assets/toucan.webp" },
    { name: "jaguar", image: "./assets/jaguar.webp" },
    { name: "frog", image: "./assets/frog.webp" },
    { name: "parrot", image: "./assets/parrot.webp" },
    { name: "butterfly", image: "./assets/butterfly.png" },
    { name: "elephant", image: "./assets/elephant.png" },
    { name: "lion", image: "./assets/lion.webp" }
];

let seconds = 0;
let minutes = 0;
let movesCount = 0;
let winCount = 0;
let bestTime = localStorage.getItem('bestTime') || '--:--';
let bestMoves = localStorage.getItem('bestMoves') || '--';

bestTimeElement.textContent = bestTime;
bestMovesElement.textContent = bestMoves;

difficultyButtons.forEach(button => {
    button.addEventListener('click', () => {
        difficultyButtons.forEach(btn => btn.classList.remove('active'));
        button.classList.add('active');
        gridSize = parseInt(button.dataset.size);
    });
});

difficultyButtons[0].classList.add('active');

const timeGenerator = () => {
    seconds += 1;
    if (seconds >= 60) {
        minutes += 1;
        seconds = 0;
    }
    const secondsValue = seconds < 10 ? `0${seconds}` : seconds;
    const minutesValue = minutes < 10 ? `0${minutes}` : minutes;
    timeElement.innerHTML = `<i class="fas fa-clock"></i> Time: ${minutesValue}:${secondsValue}`;
};

const movesCounter = () => {
    movesCount += 1;
    movesElement.innerHTML = `<i class="fas fa-shoe-prints"></i> Moves: ${movesCount}`;
};

const generateRandom = (size) => {
    const tempArray = [...items];
    const cardValues = [];
    const pairsNeeded = (size * size) / 2;
    
    // Make sure we have enough unique items for the grid size
    if (pairsNeeded > tempArray.length) {
        alert("Not enough unique images for this grid size. Using duplicates.");
        // If not enough unique items, we'll duplicate some
        while (cardValues.length < pairsNeeded) {
            const randomIndex = Math.floor(Math.random() * tempArray.length);
            cardValues.push(tempArray[randomIndex]);
        }
    } else {
        // We have enough unique items
        for (let i = 0; i < pairsNeeded; i++) {
            const randomIndex = Math.floor(Math.random() * tempArray.length);
            cardValues.push(tempArray[randomIndex]);
            tempArray.splice(randomIndex, 1);
        }
    }
    
    return cardValues;
};

const matrixGenerator = (cardValues, size) => {
    gameContainer.innerHTML = "";
    gameContainer.style.gridTemplateColumns = `repeat(${size}, 1fr)`;
    
    cardValues = [...cardValues, ...cardValues];
    
    // Fisher-Yates shuffle algorithm
    for (let i = cardValues.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [cardValues[i], cardValues[j]] = [cardValues[j], cardValues[i]];
    }
    
    for (let i = 0; i < size * size; i++) {
        gameContainer.innerHTML += `
            <div class="card-container" data-card-value="${cardValues[i].name}">
                <div class="card-inner">
                    <div class="card-before">?</div>
                    <div class="card-after">
                        <img src="${cardValues[i].image}" alt="${cardValues[i].name}" onerror="this.src='https://via.placeholder.com/100?text=Image+Not+Found'"/>
                    </div>
                </div>
            </div>
        `;
    }
    
    cards = document.querySelectorAll(".card-container");
    cards.forEach(card => {
        card.addEventListener("click", () => {
            if (lockBoard) return;
            if (card === firstCard) return;
            if (card.classList.contains("matched")) return;
            
            card.classList.add("flipped");
            
            if (!firstCard) {
                firstCard = card;
                return;
            }
            
            secondCard = card;
            movesCounter();
            checkForMatch();
        });
    });
};

const checkForMatch = () => {
    const isMatch = firstCard.dataset.cardValue === secondCard.dataset.cardValue;
    
    if (isMatch) {
        disableCards();
        winCount += 1;
        
        if (winCount === Math.floor((gridSize * gridSize) / 2)) {
            clearInterval(interval);
            
            const totalTime = `${minutes < 10 ? '0' + minutes : minutes}:${seconds < 10 ? '0' + seconds : seconds}`;
            
            let newBest = false;
            
            // Check if we have a new best time
            if (bestTime === '--:--') {
                newBest = true;
                bestTime = totalTime;
            } else {
                const [bestMins, bestSecs] = bestTime.split(':').map(Number);
                const totalSeconds = minutes * 60 + seconds;
                const bestTotalSeconds = bestMins * 60 + bestSecs;
                
                if (totalSeconds < bestTotalSeconds) {
                    newBest = true;
                    bestTime = totalTime;
                }
            }
            
            // Check if we have a new best moves count
            if (bestMoves === '--' || movesCount < parseInt(bestMoves)) {
                newBest = true;
                bestMoves = movesCount;
            }
            
            // Save to localStorage if we have new bests
            if (newBest) {
                localStorage.setItem('bestTime', bestTime);
                localStorage.setItem('bestMoves', bestMoves);
                bestTimeElement.textContent = bestTime;
                bestMovesElement.textContent = bestMoves;
            }
            
            resultElement.innerHTML = `
                <h2><i class="fas fa-trophy"></i> You Won!</h2>
                <h4><i class="fas fa-clock"></i> Time: ${totalTime}</h4>
                <h4><i class="fas fa-shoe-prints"></i> Moves: ${movesCount}</h4>
                ${newBest ? '<p class="winner-animation">New Best Score!</p>' : ''}
            `;
            
            stopGame();
            createConfetti();
        }
    } else {
        unflipCards();
    }
};

const disableCards = () => {
    firstCard.classList.add("matched");
    secondCard.classList.add("matched");
    resetBoard();
};

const unflipCards = () => {
    lockBoard = true;
    
    setTimeout(() => {
        firstCard.classList.remove("flipped");
        secondCard.classList.remove("flipped");
        resetBoard();
    }, 1000);
};

const resetBoard = () => {
    firstCard = null;
    secondCard = null;
    lockBoard = false;
};

startButton.addEventListener("click", () => {
    movesCount = 0;
    seconds = 0;
    minutes = 0;
    winCount = 0;
    
    controls.classList.add("hide");
    stopButton.classList.remove("hide");
    startButton.classList.add("hide");
    
    interval = setInterval(timeGenerator, 1000);
    movesElement.innerHTML = `<i class="fas fa-shoe-prints"></i> Moves: ${movesCount}`;
    
    const cardValues = generateRandom(gridSize);
    matrixGenerator(cardValues, gridSize);
});

const stopGame = () => {
    controls.classList.remove("hide");
    stopButton.classList.add("hide");
    startButton.classList.remove("hide");
    clearInterval(interval);
};

stopButton.addEventListener("click", stopGame);

const createConfetti = () => {
    const colors = ['#ff0000', '#00ff00', '#0000ff', '#ffff00', '#ff00ff', '#00ffff', '#ff8000', '#8000ff'];
    const container = document.body;
    
    for (let i = 0; i < 150; i++) {
        const confetti = document.createElement('div');
        confetti.className = 'confetti';
        confetti.style.left = Math.random() * 100 + 'vw';
        confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        confetti.style.width = (5 + Math.random() * 10) + 'px';
        confetti.style.height = (5 + Math.random() * 10) + 'px';
        confetti.style.animationDuration = (1 + Math.random() * 3) + 's';
        confetti.style.animationDelay = (Math.random() * 2) + 's';
        container.appendChild(confetti);
        
        setTimeout(() => {
            confetti.remove();
        }, 5000);
    }
};

// Preload images for better performance
function preloadImages() {
    items.forEach(item => {
        const img = new Image();
        img.src = item.image;
    });
}

// Preload images when the script loads
preloadImages();