// Jeu Snake simple en JS + Canvas
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const statusEl = document.getElementById('status');
const restartBtn = document.getElementById('restart');
const pauseBtn = document.getElementById('pause');

const gridSize = 20; // taille d'une cellule (px)
const cols = canvas.width / gridSize;
const rows = canvas.height / gridSize;

let snake; // array of {x,y}
let dir; // {x,y}
let food;
let score = 0;
let running = false;
let paused = false;
let intervalId = null;
let speed = 70; // ms par tick

function reset(){
  snake = [{x: Math.floor(cols/2), y: Math.floor(rows/2)}];
  dir = {x:1,y:0};
  placeFood();
  score = 0;
  scoreEl.textContent = score;
  statusEl.textContent = 'Prêt — appuie sur une flèche pour commencer';
  running = false;
  paused = false;
  pauseBtn.textContent = 'Pause';
  if(intervalId){ clearInterval(intervalId); intervalId = null; }
}

function placeFood(){
  while(true){
    const x = Math.floor(Math.random()*cols);
    const y = Math.floor(Math.random()*rows);
    if(!snake.some(s=>s.x===x && s.y===y)){
      food = {x,y};
      return;
    }
  }
}

function start(){
  if(running) return;
  running = true;
  statusEl.textContent = 'En cours';
  intervalId = setInterval(tick, speed);
}

function togglePause(){
  if(!running) return;
  paused = !paused;
  if(paused){
    clearInterval(intervalId); intervalId = null; statusEl.textContent = 'Pause'; pauseBtn.textContent='Reprendre';
  } else {
    intervalId = setInterval(tick, speed); statusEl.textContent = 'En cours'; pauseBtn.textContent='Pause';
  }
}

function tick(){
  // calculate new head
  const head = {...snake[0]};
  head.x += dir.x;
  head.y += dir.y;

  // wrap-around edges
  if(head.x < 0) head.x = cols-2;
  if(head.x >= cols) head.x = 0;
  if(head.y < 0) head.y = rows-2;
  if(head.y >= rows) head.y = 0;

  // collision with self?
  if(snake.some(s => s.x===head.x && s.y===head.y)){
    gameOver();
    return;
  }

  snake.unshift(head);

  // ate food?
  if(head.x === food.x && head.y === food.y){
    score += 10;
    scoreEl.textContent = score;
    placeFood();
    // optionally speed up slightly every 5 points
    if(score % 5 === 0 && speed > 40){
      speed = Math.max(40, speed - 8);
      clearInterval(intervalId); intervalId = setInterval(tick, speed);
    }
  } else {
    snake.pop();
  }

  draw();
}

function gameOver(){
  running = false;
  clearInterval(intervalId); intervalId = null;
  statusEl.textContent = 'Game over — appuie sur Recommencer';
}

function draw(){
  // clear
  ctx.fillStyle = '#071226';
  ctx.fillRect(0,0,canvas.width,canvas.height);

  // draw food
  ctx.fillStyle = '#ff4d4d';
  roundRect(ctx, food.x*gridSize+2, food.y*gridSize+2, gridSize-4, gridSize-4, 4);

  // draw snake
  for(let i=0;i<snake.length;i++){
    const s = snake[i];
    ctx.fillStyle = i===0 ? '#00ff7f' : '#2ef0a1';
    roundRect(ctx, s.x*gridSize+1, s.y*gridSize+1, gridSize-2, gridSize-2, 4);
  }
}

function roundRect(ctx,x,y,w,h,r){
  ctx.beginPath();
  ctx.moveTo(x+r,y);
  ctx.arcTo(x+w,y,x+w,y+h,r);
  ctx.arcTo(x+w,y+h,x,y+h,r);
  ctx.arcTo(x,y+h,x,y,r);
  ctx.arcTo(x,y,x+w,y,r);
  ctx.closePath();
  ctx.fill();
}

// Input handling
window.addEventListener('keydown', e => {
  const kc = e.key.toLowerCase();
  let nextDir = null;
  if(kc === 'arrowup' || kc === 'w' || kc === 'z') nextDir = {x:0,y:-1};
  if(kc === 'arrowdown' || kc === 's') nextDir = {x:0,y:1};
  if(kc === 'arrowleft' || kc === 'a' || kc === 'q') nextDir = {x:-1,y:0};
  if(kc === 'arrowright' || kc === 'd') nextDir = {x:1,y:0};

  if(nextDir){
    // disallow reversing directly
    if(snake.length>1 && nextDir.x === -dir.x && nextDir.y === -dir.y) return;
    dir = nextDir;
    if(!running) start();
  }
  // space to pause/resume
  if(kc === ' '){
    togglePause();
  }
});

restartBtn.addEventListener('click', ()=>{ reset(); draw(); });
pauseBtn.addEventListener('click', ()=>{ togglePause(); });

// initialize
reset();
draw();
// Jeu Snake simple en JS + Canvas
