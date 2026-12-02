
const board = document.getElementById("gameBoard");

const rows = 9;
const cols = 16;

let snake;
let food;
let obstacles;
let direction;
let nextDirection;
let balls;
let seconds;
let gameInterval;
let timerInterval;
let running;
let gameStarted;

const cells = [];

function createBoard() {
    board.innerHTML = "";
    cells.length = 0;

    for (let i = 0; i < rows * cols; i++) {
        const cell = document.createElement("div");
        cell.classList.add("cell");
        board.appendChild(cell);
        cells.push(cell);
    }
}

function position(row, col) {
    return row * cols + col;
}

function createObstacles() {
    return [
        position(2, 3),
        position(2, 4),
        position(2, 5),

        position(0, 8),
        position(0, 9),

        position(2, 13),
        position(2, 14),

        position(6, 11),
        position(6, 12)
    ];
}

function restartGame() {

    clearInterval(gameInterval);
    clearInterval(timerInterval);

    snake = [
        position(3, 9),
        position(3, 8),
        position(3, 7),
        position(3, 6),
        position(3, 5),
        position(3, 4)
    ];

    obstacles = createObstacles();

    direction = "right";
    nextDirection = "right";

    balls = 0;
    seconds = 0;

    running = true;
    gameStarted = false;

    createBoard();

    spawnFood();
    drawGame();
    updateStats();

    document.getElementById("timer").textContent = "00:00";
    document.getElementById("message").textContent =
        "Press an arrow key to start!";

}

function spawnFood() {

    let newFood;

    do {
        newFood = Math.floor(Math.random() * rows * cols);
    }
    while (
        snake.includes(newFood) ||
        obstacles.includes(newFood)
    );

    food = newFood;
}

function drawGame() {

    cells.forEach(cell => {
        cell.className = "cell";
    });

    obstacles.forEach(index => {
        cells[index].classList.add("obstacle");
    });

    cells[food].classList.add("food");

    snake.forEach((index, i) => {

        if (i === 0) {
            cells[index].classList.add("snake-head");
        } else {
            cells[index].classList.add("snake");
        }

    });

    updateQueue();
}

function updateQueue() {

    const queue = document.getElementById("bodyQueue");

    queue.innerHTML = "";

    snake.forEach((part, index) => {

        const ball = document.createElement("div");

        ball.classList.add("queue-ball");

        if (index === 0) {
            ball.style.background = "#ff9631";
        }

        queue.appendChild(ball);

    });

}

function updateStats() {

    document.getElementById("balls").textContent = balls;

    document.getElementById("length").textContent =
        snake.length;

}

function changeDirection(newDirection) {

    if (!running) return;

    const opposite = {
        up: "down",
        down: "up",
        left: "right",
        right: "left"
    };

    if (newDirection === opposite[direction]) return;

    nextDirection = newDirection;

    if (!gameStarted) {
        startGame();
    }

}

function startGame() {

    gameStarted = true;

    document.getElementById("message").textContent =
        "Game started! Collect the red balls.";

    gameInterval = setInterval(moveSnake, 180);

    timerInterval = setInterval(() => {

        seconds++;

        const mins = String(
            Math.floor(seconds / 60)
        ).padStart(2, "0");

        const secs = String(
            seconds % 60
        ).padStart(2, "0");

        document.getElementById("timer").textContent =
            `${mins}:${secs}`;

    }, 1000);

}

function moveSnake() {

    direction = nextDirection;

    let head = snake[0];

    let row = Math.floor(head / cols);
    let col = head % cols;

    switch (direction) {

        case "up":
            row--;
            break;

        case "down":
            row++;
            break;

        case "left":
            col--;
            break;

        case "right":
            col++;
            break;

    }

    if (
        row < 0 ||
        row >= rows ||
        col < 0 ||
        col >= cols
    ) {
        gameOver();
        return;
    }

    const newHead = position(row, col);

    const eating = newHead === food;

    // FIFO movement: remove oldest body segment first.
    const bodyAfterMove = eating
        ? snake
        : snake.slice(0, -1);

    if (
        bodyAfterMove.includes(newHead) ||
        obstacles.includes(newHead)
    ) {
        gameOver();
        return;
    }

    snake.unshift(newHead);

    if (eating) {

        balls++;

        spawnFood();

    } else {

        snake.pop();

    }

    drawGame();
    updateStats();

}

function gameOver() {

    running = false;

    clearInterval(gameInterval);
    clearInterval(timerInterval);

    document.getElementById("message").textContent =
        "GAME OVER! Balls collected: " + balls +
        ". Press RESTART GAME to play again.";

}

document.addEventListener("keydown", event => {

    const keys = {
        ArrowUp: "up",
        ArrowDown: "down",
        ArrowLeft: "left",
        ArrowRight: "right"
    };

    if (keys[event.key]) {

        event.preventDefault();

        changeDirection(keys[event.key]);

    }

});

// Start game
restartGame();
