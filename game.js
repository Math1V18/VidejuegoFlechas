const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const levelInfo = document.getElementById('levelInfo');
const gameOverDiv = document.getElementById('gameOver');
const victoryDiv = document.getElementById('victory');

// Estado del juego
let currentLevel = 1;
let gameState = 'playing';

// Jugador
const player = {
    x: 200,
    y: 100,
    size: 20,
    speed: 3,
    color: '#00ff00'
};

// Controles
const keys = {
    ArrowLeft: false,
    ArrowRight: false,
    ArrowUp: false,
    ArrowDown: false
};

// Animación de fondo
let bgOffset1 = 0;
let bgOffset2 = 0;
let particles = [];

// Niveles
const levels = {
    1: {
        playerColor: '#00ff00',
        bgColor1: '#0f3460',
        bgColor2: '#16213e',
        obstacleColor: '#e94560',
        obstacles: [
            { x: 300, y: 150, width: 50, height: 200 },
            { x: 500, y: 300, width: 150, height: 50 },
            { x: 100, y: 400, width: 200, height: 30 }
        ],
        goal: { x: 700, y: 500, radius: 30 }
    },
    2: {
        playerColor: '#ff0000',
        bgColor1: '#2d1b4e',
        bgColor2: '#1a0f2e',
        obstacleColor: '#ffcc00',
        obstacles: [
            { x: 250, y: 100, width: 30, height: 300 },
            { x: 450, y: 200, width: 30, height: 300 },
            { x: 100, y: 250, width: 300, height: 30 },
            { x: 500, y: 400, width: 200, height: 30 }
        ],
        goal: { x: 700, y: 100, radius: 30 }
    }
};

// Inicializar partículas
for (let i = 0; i < 50; i++) {
    particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: Math.random() * 2 + 1,
        speedX: Math.random() * 0.5 - 0.25,
        speedY: Math.random() * 0.5 - 0.25
    });
}

// Event listeners
document.addEventListener('keydown', (e) => {
    if (e.key in keys) {
        keys[e.key] = true;
        e.preventDefault();
    }
});

document.addEventListener('keyup', (e) => {
    if (e.key in keys) {
        keys[e.key] = false;
        e.preventDefault();
    }
});

function drawAnimatedBackground() {
    const level = levels[currentLevel];
    
    // Gradiente animado
    const gradient = ctx.createLinearGradient(0, bgOffset1, 0, canvas.height + bgOffset1);
    gradient.addColorStop(0, level.bgColor1);
    gradient.addColorStop(1, level.bgColor2);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Actualizar offset del fondo
    bgOffset1 = (bgOffset1 + 0.5) % canvas.height;
    
    // Dibujar partículas animadas
    ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
    particles.forEach(p => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        
        p.x += p.speedX;
        p.y += p.speedY;
        
        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;
    });
}

function drawPlayer() {
    ctx.fillStyle = player.color;
    ctx.fillRect(player.x, player.y, player.size, player.size);
    
    // Borde del jugador
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    ctx.strokeRect(player.x, player.y, player.size, player.size);
}

function drawObstacles() {
    const level = levels[currentLevel];
    ctx.fillStyle = level.obstacleColor;
    
    level.obstacles.forEach(obs => {
        ctx.fillRect(obs.x, obs.y, obs.width, obs.height);
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.strokeRect(obs.x, obs.y, obs.width, obs.height);
    });
}

function drawGoal() {
    const level = levels[currentLevel];
    const goal = level.goal;
    
    // Animación pulsante
    const pulse = Math.sin(Date.now() / 200) * 5;
    
    const gradient = ctx.createRadialGradient(goal.x, goal.y, 0, goal.x, goal.y, goal.radius + pulse);
    gradient.addColorStop(0, '#ffff00');
    gradient.addColorStop(0.5, '#ffcc00');
    gradient.addColorStop(1, '#ff9900');
    
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(goal.x, goal.y, goal.radius + pulse, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(goal.x, goal.y, goal.radius + pulse, 0, Math.PI * 2);
    ctx.stroke();
}

function updatePlayer() {
    if (gameState !== 'playing') return;
    
    const prevX = player.x;
    const prevY = player.y;
    
    if (keys.ArrowLeft) player.x -= player.speed;
    if (keys.ArrowRight) player.x += player.speed;
    if (keys.ArrowUp) player.y -= player.speed;
    if (keys.ArrowDown) player.y += player.speed;
    
    // Límites del canvas
    player.x = Math.max(0, Math.min(canvas.width - player.size, player.x));
    player.y = Math.max(0, Math.min(canvas.height - player.size, player.y));
    
    // Colisiones con obstáculos
    const level = levels[currentLevel];
    level.obstacles.forEach(obs => {
        if (checkCollision(player, obs)) {
            player.x = prevX;
            player.y = prevY;
        }
    });
    
    // Verificar si llegó a la meta
    const goal = level.goal;
    const dist = Math.sqrt(
        Math.pow(player.x + player.size/2 - goal.x, 2) + 
        Math.pow(player.y + player.size/2 - goal.y, 2)
    );
    
    if (dist < goal.radius) {
        nextLevel();
    }
}

function checkCollision(rect1, rect2) {
    return rect1.x < rect2.x + rect2.width &&
           rect1.x + rect1.size > rect2.x &&
           rect1.y < rect2.y + rect2.height &&
           rect1.y + rect1.size > rect2.y;
}

function nextLevel() {
    if (currentLevel < 2) {
        currentLevel++;
        player.x = 200;
        player.y = 100;
        player.color = levels[currentLevel].playerColor;
        levelInfo.textContent = `Nivel ${currentLevel}`;
    } else {
        gameState = 'victory';
        victoryDiv.style.display = 'block';
    }
}

function resetGame() {
    currentLevel = 1;
    player.x = 200;
    player.y = 100;
    player.color = levels[1].playerColor;
    gameState = 'playing';
    levelInfo.textContent = 'Nivel 1';
    gameOverDiv.style.display = 'none';
    victoryDiv.style.display = 'none';
}

function gameLoop() {
    drawAnimatedBackground();
    drawObstacles();
    drawGoal();
    updatePlayer();
    drawPlayer();
    
    requestAnimationFrame(gameLoop);
}

// Iniciar el juego
gameLoop();