const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// Bird image (real sprite using SVG data URL)
const birdImg = new Image();
birdImg.src =
"data:image/svg+xml;charset=utf-8," +
encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40">
  <circle cx="20" cy="20" r="14" fill="yellow"/>
  <circle cx="26" cy="16" r="3" fill="black"/>
  <polygon points="30,20 38,23 30,26" fill="orange"/>
</svg>
`);

// Physics
let gravity = 0.35;
let jumpPower = -6.5;

// Bird
let bird = {
  x: 80,
  y: 200,
  w: 34,
  h: 34,
  velocity: 0,
  rotation: 0
};

// Pipes
let pipes = [];
let frame = 0;
let score = 0;
let gameOver = false;

// Tap to flap
function flap() {
  if (gameOver) {
    resetGame();
    return;
  }
  bird.velocity = jumpPower;
}

document.addEventListener("click", flap);
document.addEventListener("touchstart", flap);

// Pipes
function createPipe() {
  let gap = 140;
  let topHeight = Math.random() * 220 + 60;

  pipes.push({
    x: canvas.width,
    top: topHeight,
    bottom: topHeight + gap,
    w: 50,
    passed: false
  });
}

// Reset
function resetGame() {
  bird.y = 200;
  bird.velocity = 0;
  pipes = [];
  score = 0;
  frame = 0;
  gameOver = false;
}

// Collision
function collide(p) {
  return (
    bird.x < p.x + p.w &&
    bird.x + bird.w > p.x &&
    (bird.y < p.top || bird.y + bird.h > p.bottom)
  );
}

// Update
function update() {
  if (gameOver) return;

  frame++;

  bird.velocity += gravity;
  bird.y += bird.velocity;

  bird.rotation = bird.velocity * 3;

  if (frame % 100 === 0) {
    createPipe();
  }

  for (let p of pipes) {
    p.x -= 2.2;

    if (!p.passed && p.x + p.w < bird.x) {
      score++;
      p.passed = true;
    }

    if (collide(p)) {
      gameOver = true;
    }
  }

  if (pipes.length && pipes[0].x < -60) {
    pipes.shift();
  }

  if (bird.y > canvas.height || bird.y < 0) {
    gameOver = true;
  }
}

// Draw
function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Bird (REAL image with rotation)
  ctx.save();
  ctx.translate(bird.x + bird.w / 2, bird.y + bird.h / 2);
  ctx.rotate(bird.rotation * Math.PI / 180);
  ctx.drawImage(birdImg, -bird.w / 2, -bird.h / 2, bird.w, bird.h);
  ctx.restore();

  // Pipes
  ctx.fillStyle = "#2ecc71";
  for (let p of pipes) {
    ctx.fillRect(p.x, 0, p.w, p.top);
    ctx.fillRect(p.x, p.bottom, p.w, canvas.height);
  }

  // Ground
  ctx.fillStyle = "#d35400";
  ctx.fillRect(0, canvas.height - 20, canvas.width, 20);

  // Score
  ctx.fillStyle = "white";
  ctx.font = "24px Arial";
  ctx.fillText(score, canvas.width / 2, 50);

  // Game over
  if (gameOver) {
    ctx.fillStyle = "rgba(0,0,0,0.5)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "white";
    ctx.font = "30px Arial";
    ctx.fillText("GAME OVER", 80, 300);

    ctx.font = "18px Arial";
    ctx.fillText("Tap to restart", 110, 340);
  }
}

// Loop
function loop() {
  update();
  draw();
  requestAnimationFrame(loop);
}

loop();