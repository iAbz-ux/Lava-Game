const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

let player = { 
    x: canvas.width / 2 - 20, 
    y: 80, 
    width: 40, 
    height: 40, 
    dy: 0, 
    jumps: 0 
};

let gravity = 0.5;
let jumpPower = -10;

let lavaY = canvas.height * 0.75; 

let blocks = [
    { 
        x: player.x - 20, 
        y: player.y + player.height, 
        width: 80, 
        height: 20 
    }
];

let score = 0;
let blockSpeed = 1; 
let blockInterval = 1000; 
let difficultyTimer = 0;

const jumpSound = new Audio("jump.mp3"); 
const lavaSound = new Audio("lava.mp3"); 

// متغيرات الحركة بالـhold
let moveLeft = false;
let moveRight = false;
let moveSpeed = 5; // سرعة الحركة عند hold

function createBlock() {
    let width = 30 + Math.random() * 70;
    let x = Math.random() * (canvas.width - width);
    let y = -20;
    blocks.push({ x, y, width, height: 20});
}

function drawPlayer() {
    ctx.fillStyle = 'red';
    ctx.fillRect(player.x, player.y, player.width, player.height);
}

function drawBlocks() {
    ctx.fillStyle = 'green';
    for (let b of blocks) {
        ctx.fillRect(b.x, b.y, b.width, b.height);
    }
}

function drawLava() {
    ctx.fillStyle = 'orange';
    ctx.fillRect(0, lavaY, canvas.width, canvas.height - lavaY);
}

function drawScore() {
    ctx.fillStyle = 'white';
    ctx.font = '20px Arial';
    ctx.fillText('Score: ' + Math.floor(score), 10, 30);
}

function update() {
    ctx.clearRect(0,0,canvas.width,canvas.height);

    // حركة اللاعب حسب hold
    if(moveLeft) player.x -= moveSpeed;
    if(moveRight) player.x += moveSpeed;

    player.dy += gravity;
    player.y += player.dy;

    let onBlock = false;

    for (let b of blocks) {
        if (player.x < b.x + b.width &&
            player.x + player.width > b.x &&
            player.y + player.height > b.y &&
            player.y + player.height <= b.y + b.height) {
            player.dy = 0;
            player.y = b.y - player.height;
            player.jumps = 0;
            onBlock = true;
        }
        b.y += blockSpeed;
    }

    blocks = blocks.filter(b => b.y < canvas.height);

    if(onBlock) score += 0.2;

    drawBlocks();
    drawPlayer();
    drawLava();
    drawScore();

    if(!onBlock && player.y + player.height > lavaY){
        lavaSound.play(); 
        alert('Game Over! Your score: ' + Math.floor(score));
        // إعادة ضبط اللعبة
        player.x = canvas.width / 2 - 20;
        player.y = 300;
        player.dy = 0;
        player.jumps = 0;
        blocks = [
            { 
                x: player.x - 20, 
                y: player.y + player.height, 
                width: 80, 
                height: 20 
            }
        ];
        score = 0;
        blockSpeed = 1;
        blockInterval = 1000;
        difficultyTimer = 0;
        clearInterval(blockGenerator);
        blockGenerator = setInterval(createBlock, blockInterval);
    }

    difficultyTimer += 1/60;
    if(difficultyTimer > 5){
        blockSpeed += 0.1;
        if(blockInterval > 400){
            blockInterval -= 50;
            clearInterval(blockGenerator);
            blockGenerator = setInterval(createBlock, blockInterval);
        }
        difficultyTimer = 0;
    }

    requestAnimationFrame(update);
}

// استبدل أحداث الضغط بالإستمرار
document.addEventListener('keydown', (e) => {
    if(e.key === 'ArrowLeft') moveLeft = true;
    if(e.key === 'ArrowRight') moveRight = true;
    if(e.key === ' ' && player.jumps < 2){
        player.dy = jumpPower;
        player.jumps++;
        jumpSound.currentTime = 0;
        jumpSound.play(); 
    }
});

document.addEventListener('keyup', (e) => {
    if(e.key === 'ArrowLeft') moveLeft = false;
    if(e.key === 'ArrowRight') moveRight = false;
});

let blockGenerator = setInterval(createBlock, blockInterval);

update();
