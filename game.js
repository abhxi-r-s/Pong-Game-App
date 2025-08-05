const canvas = document.getElementById('pong');
const ctx = canvas.getContext('2d');

// Game constants
const WIDTH = canvas.width;
const HEIGHT = canvas.height;
const PADDLE_WIDTH = 12;
const PADDLE_HEIGHT = 80;
const BALL_SIZE = 14;
const PADDLE_GAP = 12;
const BALL_SPEED = 5;
const AI_SPEED = 3;

// State
let leftPaddleY = HEIGHT / 2 - PADDLE_HEIGHT / 2;
let rightPaddleY = HEIGHT / 2 - PADDLE_HEIGHT / 2;
let ballX = WIDTH / 2 - BALL_SIZE / 2;
let ballY = HEIGHT / 2 - BALL_SIZE / 2;
let ballVX = BALL_SPEED * (Math.random() > 0.5 ? 1 : -1);
let ballVY = BALL_SPEED * (Math.random() * 2 - 1);

function resetBall() {
  ballX = WIDTH / 2 - BALL_SIZE / 2;
  ballY = HEIGHT / 2 - BALL_SIZE / 2;
  ballVX = BALL_SPEED * (Math.random() > 0.5 ? 1 : -1);
  ballVY = BALL_SPEED * (Math.random() * 2 - 1);
}

function draw() {
  ctx.clearRect(0, 0, WIDTH, HEIGHT);

  // Draw left paddle
  ctx.fillStyle = "#fff";
  ctx.fillRect(PADDLE_GAP, leftPaddleY, PADDLE_WIDTH, PADDLE_HEIGHT);

  // Draw right paddle
  ctx.fillStyle = "#fff";
  ctx.fillRect(WIDTH - PADDLE_GAP - PADDLE_WIDTH, rightPaddleY, PADDLE_WIDTH, PADDLE_HEIGHT);

  // Draw ball
  ctx.fillStyle = "#0f0";
  ctx.fillRect(ballX, ballY, BALL_SIZE, BALL_SIZE);
}

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

function update() {
  // Ball movement
  ballX += ballVX;
  ballY += ballVY;

  // Ball collision with top/bottom
  if (ballY <= 0) {
    ballY = 0;
    ballVY *= -1;
  } else if (ballY + BALL_SIZE >= HEIGHT) {
    ballY = HEIGHT - BALL_SIZE;
    ballVY *= -1;
  }

  // Ball collision with paddles
  // Left paddle
  if (
    ballX <= PADDLE_GAP + PADDLE_WIDTH &&
    ballY + BALL_SIZE >= leftPaddleY &&
    ballY <= leftPaddleY + PADDLE_HEIGHT
  ) {
    ballX = PADDLE_GAP + PADDLE_WIDTH;
    ballVX *= -1;
    // Add a bit of "spin" depending on where it hit the paddle
    let impact = ((ballY + BALL_SIZE / 2) - (leftPaddleY + PADDLE_HEIGHT / 2)) / (PADDLE_HEIGHT / 2);
    ballVY += impact * 2;
  }

  // Right paddle (AI)
  if (
    ballX + BALL_SIZE >= WIDTH - PADDLE_GAP - PADDLE_WIDTH &&
    ballY + BALL_SIZE >= rightPaddleY &&
    ballY <= rightPaddleY + PADDLE_HEIGHT
  ) {
    ballX = WIDTH - PADDLE_GAP - PADDLE_WIDTH - BALL_SIZE;
    ballVX *= -1;
    let impact = ((ballY + BALL_SIZE / 2) - (rightPaddleY + PADDLE_HEIGHT / 2)) / (PADDLE_HEIGHT / 2);
    ballVY += impact * 2;
  }

  // Ball out of bounds (reset)
  if (ballX < 0 || ballX > WIDTH) {
    resetBall();
  }

  // AI movement: follow the ball
  let aiCenter = rightPaddleY + PADDLE_HEIGHT / 2;
  let ballCenter = ballY + BALL_SIZE / 2;
  if (aiCenter < ballCenter - 10) {
    rightPaddleY += AI_SPEED;
  } else if (aiCenter > ballCenter + 10) {
    rightPaddleY -= AI_SPEED;
  }
  rightPaddleY = clamp(rightPaddleY, 0, HEIGHT - PADDLE_HEIGHT);
}

function gameLoop() {
  update();
  draw();
  requestAnimationFrame(gameLoop);
}

// Mouse controls left paddle
canvas.addEventListener('mousemove', (e) => {
  const rect = canvas.getBoundingClientRect();
  const mouseY = e.clientY - rect.top;
  leftPaddleY = clamp(mouseY - PADDLE_HEIGHT / 2, 0, HEIGHT - PADDLE_HEIGHT);
});

gameLoop();