// ===== КОНФИГУРАЦИЯ =====
const CONFIG = {
    playerName: "",
    game: {
        playerScore: 0,
        computerScore: 0,
        maxScore: 5,
        ballSpeed: 5,
        paddleSpeed: 8
    },
    stats: {
        coolness: 95,
        energy: 100,
        fun: 100,
        creativity: 90
    }
};

// ===== ГЛОБАЛЬНЫЕ ПЕРЕМЕННЫЕ =====
let currentLevel = 1;
let gameInterval;
let ball = {
    x: 400,
    y: 200,
    dx: 5,
    dy: 5
};
let playerPaddleY = 150;
let computerPaddleY = 150;
let gameActive = false;
let confettiActive = false;

// ===== ОСНОВНАЯ ИНИЦИАЛИЗАЦИЯ =====
document.addEventListener('DOMContentLoaded', function() {
    console.log("🎮 Sweet 16 Квест инициализируется...");
    
    // Запустить фон
    createFloatingPixels();
    
    // Инициализировать уровни
    initLevel1();
    initLevel2();
    initLevel3();
    initLevel4();
    
    // Показать ПК-контролы если не на мобильном
    if (!isMobile()) {
        document.getElementById('pcControls').classList.add('show');
    }
    
    // Запустить фоновую музыку
    setTimeout(() => {
        const bgMusic = document.getElementById('bgMusic');
        if (bgMusic) {
            bgMusic.volume = 0.3;
            bgMusic.play().catch(e => {
                console.log("Музыка не запустилась автоматически");
            });
        }
    }, 1000);
    
    console.log("✅ Квест готов! Удачи!");
});

// ===== УРОВЕНЬ 1: СТАРТ =====
function initLevel1() {
    const nameInput = document.getElementById('playerName');
    const startBtn = document.getElementById('startGameBtn');
    const currentPlayer = document.getElementById('currentPlayer');
    
    // Фокус на инпут
    setTimeout(() => nameInput.focus(), 500);
    
    // Обновление предпросмотра имени
    nameInput.addEventListener('input', function() {
        const name = this.value.trim();
        currentPlayer.textContent = name || "ИГРОК";
        
        if (name.length >= 2) {
            startBtn.disabled = false;
            startBtn.style.opacity = '1';
            startBtn.style.cursor = 'pointer';
        } else {
            startBtn.disabled = true;
            startBtn.style.opacity = '0.5';
            startBtn.style.cursor = 'not-allowed';
        }
    });
    
    // Запуск по кнопке
    startBtn.addEventListener('click', startQuest);
    
    // Запуск по Enter
    nameInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter' && this.value.trim().length >= 2) {
            startQuest();
        }
    });
    
    function startQuest() {
        const name = nameInput.value.trim();
        if (name.length < 2) {
            showNotification("Введи имя из 2+ букв!", "error");
            return;
        }
        
        CONFIG.playerName = name;
        console.log(`🚀 Запускаем квест для ${name}!`);
        
        playSound("clickSound");
        showNotification(`Привет, ${name}! Погнали! 🚀`, "success");
        
        // Переход к игре
        switchLevel('level1', 'level2');
        
        // Запустить игру
        setTimeout(startPongGame, 500);
    }
}

// ===== УРОВЕНЬ 2: ПИНГ-ПОНГ ИГРА =====
function initLevel2() {
    const serveBtn = document.getElementById('serveBtn');
    const powerShotBtn = document.getElementById('powerShot');
    const nextStatsBtn = document.getElementById('nextStats');
    
    // Кнопка подачи
    serveBtn.addEventListener('click', startGame);
    
    // Силовой удар
    powerShotBtn.addEventListener('click', function() {
        if (gameActive) {
            ball.dx *= 1.5;
            ball.dy *= 1.5;
            showNotification("СИЛОВОЙ УДАР! 💥", "power");
            playSound("winSound");
            
            // Сбросить скорость через 2 секунды
            setTimeout(() => {
                ball.dx = CONFIG.game.ballSpeed * (ball.dx > 0 ? 1 : -1);
                ball.dy = CONFIG.game.ballSpeed * (ball.dy > 0 ? 1 : -1);
            }, 2000);
        }
    });
    
    // Продолжить к статистике
    nextStatsBtn.addEventListener('click', function() {
        switchLevel('level2', 'level3');
        setTimeout(showStats, 500);
    });
    
    // Управление клавиатурой
    document.addEventListener('keydown', function(e) {
        if (!gameActive) return;
        
        switch(e.key.toLowerCase()) {
            case 'w':
            case 'arrowup':
                movePlayerPaddle(-CONFIG.game.paddleSpeed);
                break;
            case 's':
            case 'arrowdown':
                movePlayerPaddle(CONFIG.game.paddleSpeed);
                break;
            case ' ':
                powerShotBtn.click();
                break;
        }
    });
}

function startPongGame() {
    // Сбросить игру
    resetGame();
    
    // Создать элементы игры
    createGameElements();
    
    // Показать инструкции
    showNotification("Используй W/S или стрелки для управления!", "info");
}

function createGameElements() {
    // Элементы уже в HTML, просто позиционируем
    const playerPaddle = document.getElementById('playerPaddle');
    const computerPaddle = document.getElementById('computerPaddle');
    const gameBall = document.getElementById('ball');
    
    playerPaddle.style.top = `${playerPaddleY}px`;
    computerPaddle.style.top = `${computerPaddleY}px`;
    gameBall.style.left = `${ball.x}px`;
    gameBall.style.top = `${ball.y}px`;
}

function startGame() {
    if (gameActive) return;
    
    gameActive = true;
    document.getElementById('serveBtn').disabled = true;
    document.getElementById('serveBtn').style.opacity = '0.5';
    
    showNotification("Игра началась! Первый до 5 очков!", "game");
    playSound("clickSound");
    
    // Запустить игровой цикл
    gameInterval = setInterval(updateGame, 16); // ~60 FPS
}

function resetGame() {
    CONFIG.game.playerScore = 0;
    CONFIG.game.computerScore = 0;
    gameActive = false;
    
    ball = {
        x: 400,
        y: 200,
        dx: CONFIG.game.ballSpeed,
        dy: CONFIG.game.ballSpeed
    };
    
    playerPaddleY = 150;
    computerPaddleY = 150;
    
    // Обновить счёт
    updateScore();
    
    // Активировать кнопку подачи
    const serveBtn = document.getElementById('serveBtn');
    serveBtn.disabled = false;
    serveBtn.style.opacity = '1';
    
    // Скрыть кнопку продолжения
    document.getElementById('nextStats').style.display = 'none';
}

function updateGame() {
    if (!gameActive) return;
    
    // Движение мяча
    ball.x += ball.dx;
    ball.y += ball.dy;
    
    // Отскок от верхней и нижней стенок
    if (ball.y <= 0 || ball.y >= 370) {
        ball.dy *= -1;
        playSound("pongSound");
    }
    
    // Столкновение с ракеткой игрока
    if (ball.x <= 60 && ball.x >= 40 && 
        ball.y >= playerPaddleY && ball.y <= playerPaddleY + 100) {
        ball.dx = Math.abs(ball.dx) + 0.5; // Немного увеличиваем скорость
        ball.x = 61; // Чтобы не застрял
        playSound("pongSound");
        
        // Случайное изменение угла
        ball.dy += (Math.random() - 0.5) * 3;
    }
    
    // Столкновение с ракеткой компьютера
    if (ball.x >= 720 && ball.x <= 740 && 
        ball.y >= computerPaddleY && ball.y <= computerPaddleY + 100) {
        ball.dx = -Math.abs(ball.dx) - 0.5;
        ball.x = 719;
        playSound("pongSound");
    }
    
    // Гол в ворота игрока
    if (ball.x <= 0) {
        CONFIG.game.computerScore++;
        scorePoint('computer');
        resetBall();
    }
    
    // Гол в ворота компьютера
    if (ball.x >= 780) {
        CONFIG.game.playerScore++;
        scorePoint('player');
        resetBall();
    }
    
    // AI компьютера (простое следование за мячом)
    const computerPaddle = document.getElementById('computerPaddle');
    const paddleCenter = computerPaddleY + 50;
    
    if (paddleCenter < ball.y - 20) {
        moveComputerPaddle(CONFIG.game.paddleSpeed * 0.8);
    } else if (paddleCenter > ball.y + 20) {
        moveComputerPaddle(-CONFIG.game.paddleSpeed * 0.8);
    }
    
    // Обновить позиции на экране
    updatePositions();
    
    // Проверить победу
    checkWin();
}

function movePlayerPaddle(delta) {
    playerPaddleY += delta;
    
    // Границы поля
    if (playerPaddleY < 0) playerPaddleY = 0;
    if (playerPaddleY > 300) playerPaddleY = 300;
}

function moveComputerPaddle(delta) {
    computerPaddleY += delta;
    
    // Границы поля
    if (computerPaddleY < 0) computerPaddleY = 0;
    if (computerPaddleY > 300) computerPaddleY = 300;
}

function updatePositions() {
    const playerPaddle = document.getElementById('playerPaddle');
    const computerPaddle = document.getElementById('computerPaddle');
    const gameBall = document.getElementById('ball');
    
    if (playerPaddle) playerPaddle.style.top = `${playerPaddleY}px`;
    if (computerPaddle) computerPaddle.style.top = `${computerPaddleY}px`;
    if (gameBall) {
        gameBall.style.left = `${ball.x}px`;
        gameBall.style.top = `${ball.y}px`;
    }
}

function resetBall() {
    ball.x = 400;
    ball.y = 200;
    ball.dx = CONFIG.game.ballSpeed * (Math.random() > 0.5 ? 1 : -1);
    ball.dy = CONFIG.game.ballSpeed * (Math.random() > 0.5 ? 1 : -1);
    
    // Ждём секунду перед следующей подачей
    gameActive = false;
    setTimeout(() => {
        if (CONFIG.game.playerScore < CONFIG.game.maxScore && 
            CONFIG.game.computerScore < CONFIG.game.maxScore) {
            gameActive = true;
        }
    }, 1000);
}

function scorePoint(winner) {
    updateScore();
    playSound("clickSound");
    
    if (winner === 'player') {
        showNotification("Точка! 👍", "success");
    } else {
        showNotification("Пропустила... 😅", "warning");
    }
}

function updateScore() {
    document.getElementById('playerScore').textContent = CONFIG.game.playerScore;
    document.getElementById('computerScore').textContent = CONFIG.game.computerScore;
}

function checkWin() {
    if (CONFIG.game.playerScore >= CONFIG.game.maxScore) {
        endGame('player');
    } else if (CONFIG.game.computerScore >= CONFIG.game.maxScore) {
        endGame('computer');
    }
}

function endGame(winner) {
    gameActive = false;
    clearInterval(gameInterval);
    
    if (winner === 'player') {
        showNotification("🏆 ПОБЕДА! Ты победила скуку!", "victory");
        playSound("winSound");
        createConfetti(50);
        
        // Показать кнопку продолжения
        setTimeout(() => {
            document.getElementById('nextStats').style.display = 'block';
        }, 1500);
    } else {
        showNotification("Попробуй ещё раз! 💪", "info");
        
        // Перезапустить через 2 секунды
        setTimeout(() => {
            resetGame();
            startGame();
        }, 2000);
    }
}

// ===== УРОВЕНЬ 3: СТАТИСТИКА =====
function initLevel3() {
    const nextWishesBtn = document.getElementById('nextWishes');
    
    nextWishesBtn.addEventListener('click', function() {
        switchLevel('level3', 'level4');
        setTimeout(() => {
            startCelebration();
        }, 500);
    });
}

function showStats() {
    // Обновить имя
    document.getElementById('statsName').textContent = CONFIG.playerName;
    document.getElementById('statsAvatar').textContent = "👸";
    
    // Очистить сетку
    const statsGrid = document.getElementById('statsGrid');
    statsGrid.innerHTML = '';
    
    // Статистики с анимацией
    const stats = [
        { name: "КРУТОСТЬ", value: CONFIG.stats.coolness, color: "#ff00ff", icon: "👑" },
        { name: "ЭНЕРГИЯ 16-ТИ", value: CONFIG.stats.energy, color: "#00ff9d", icon: "⚡" },
        { name: "ВЕСЕЛЬЕ", value: CONFIG.stats.fun, color: "#ffff00", icon: "😎" },
        { name: "КРЕАТИВ", value: CONFIG.stats.creativity, color: "#00ffff", icon: "🎨" }
    ];
    
    // Добавить каждую статистику
    stats.forEach((stat, index) => {
        const statElement = document.createElement('div');
        statElement.className = 'stat-item';
        statElement.style.setProperty('--stat-color', stat.color);
        
        statElement.innerHTML = `
            <div class="stat-header">
                <div class="stat-icon">${stat.icon}</div>
                <div class="stat-info">
                    <div class="stat-name">${stat.name}</div>
                    <div class="stat-value">${stat.value}/100</div>
                </div>
            </div>
            <div class="stat-bar">
                <div class="stat-fill" style="width: 0%"></div>
            </div>
        `;
        
        statsGrid.appendChild(statElement);
        
        // Анимировать заполнение
        setTimeout(() => {
            const fill = statElement.querySelector('.stat-fill');
            fill.style.width = `${stat.value}%`;
        }, index * 300 + 500);
    });
    
    // Обновить специальную способность
    const specialAbility = document.getElementById('specialAbility');
    const abilities = [
        "Энергия Sweet 16",
        "Супер-крутость",
        "Генератор веселья",
        "Креативный взрыв"
    ];
    specialAbility.textContent = abilities[Math.floor(Math.random() * abilities.length)];
    
    // Анимация появления
    setTimeout(() => {
        document.querySelector('.special-ability').style.animation = 'pixelAppear 0.8s ease';
        document.querySelector('.achievement').style.animation = 'pixelAppear 0.8s ease 0.3s both';
    }, 1500);
    
    playSound("winSound");
}

// ===== УРОВЕНЬ 4: ПОЖЕЛАНИЯ =====
function initLevel4() {
    const confettiBtn = document.getElementById('confettiBtn');
    const musicBtn = document.getElementById('musicBtn');
    const restartBtn = document.getElementById('restartBtn');
    const shareBtn = document.getElementById('shareBtn');
    
    // Конфетти
    confettiBtn.addEventListener('click', function() {
        createConfetti(100);
        playSound("winSound");
        showNotification("Ура! Конфетти! 🎉", "celebration");
    });
    
    // Музыка
    musicBtn.addEventListener('click', function() {
        const music = document.getElementById('music');
        if (music.paused) {
            music.play();
            this.innerHTML = '<i class="fas fa-pause"></i> ВЫКЛЮЧИТЬ МУЗЫКУ';
            showNotification("Музыка включена! 🎵", "music");
        } else {
                        music.pause();
            this.innerHTML = '<i class="fas fa-music"></i> ВКЛЮЧИТЬ МУЗЫКУ';
            showNotification("Музыка выключена", "music");
        }
    });
    
    // Рестарт
    restartBtn.addEventListener('click', function() {
        playSound("clickSound");
        switchLevel('level4', 'level1');
        
        // Сбросить игру
        setTimeout(() => {
            document.getElementById('playerName').value = CONFIG.playerName;
            document.getElementById('playerName').dispatchEvent(new Event('input'));
            document.getElementById('playerName').focus();
        }, 500);
    });
    
    // Поделиться
    shareBtn.addEventListener('click', function() {
        shareQuest();
    });
    
    // Обновить секретный код
    updateSecretCode();
}

function startCelebration() {
    // Обновить имя в поздравлении
    document.getElementById('congratsName').textContent = CONFIG.playerName;
    document.getElementById('secretCode').textContent = `${CONFIG.playerName}_SWEET16_ACTIVATED`;
    
    // Автозапуск конфетти
    setTimeout(() => {
        createConfetti(50);
        playSound("winSound");
        showNotification("Sweet 16 активирован! 🎂✨", "celebration");
    }, 1000);
    
    // Анимация числа 16
    const numberGlitch = document.querySelector('.number-glitch');
    setInterval(() => {
        numberGlitch.style.transform = `scale(${1 + Math.random() * 0.1}) rotate(${Math.random() * 2 - 1}deg)`;
        numberGlitch.style.filter = `hue-rotate(${Math.random() * 360}deg)`;
    }, 100);
    
    // Мигающие свечи
    const candles = document.querySelectorAll('.candle');
    candles.forEach(candle => {
        setInterval(() => {
            candle.style.opacity = Math.random() > 0.5 ? '1' : '0.5';
            candle.style.transform = `scale(${0.9 + Math.random() * 0.2})`;
        }, 500);
    });
    
    // Плавное появление пожеланий
    const wishItems = document.querySelectorAll('.wish-item');
    wishItems.forEach((item, index) => {
        setTimeout(() => {
            item.style.animation = 'pixelAppear 0.5s ease forwards';
            item.style.opacity = '1';
        }, index * 200 + 500);
    });
}

function updateSecretCode() {
    const codeText = document.getElementById('secretCode');
    if (codeText) {
        codeText.textContent = `${CONFIG.playerName}_SWEET16_ACTIVATED`;
    }
}

// ===== УТИЛИТЫ =====
function switchLevel(fromId, toId) {
    const fromLevel = document.getElementById(fromId);
    const toLevel = document.getElementById(toId);
    
    if (!fromLevel || !toLevel) return;
    
    // Анимация исчезновения
    fromLevel.style.animation = 'pixelDisappear 0.5s ease forwards';
    
    setTimeout(() => {
        fromLevel.classList.remove('active');
        fromLevel.style.animation = '';
        
        // Анимация появления
        toLevel.classList.add('active');
        
        // Прокрутка наверх
        window.scrollTo(0, 0);
        
        playSound("clickSound");
    }, 500);
}

function createConfetti(count = 30) {
    if (confettiActive) return;
    confettiActive = true;
    
    const colors = ['#ff00ff', '#00ffff', '#ffff00', '#00ff9d', '#ff8800'];
    const container = document.getElementById('confettiContainer') || document.body;
    
    for (let i = 0; i < count; i++) {
        const confetti = document.createElement('div');
        confetti.className = 'confetti';
        
        // Случайные свойства
        const color = colors[Math.floor(Math.random() * colors.length)];
        const size = Math.random() * 15 + 5;
        const left = Math.random() * 100;
        const duration = Math.random() * 3 + 2;
        const delay = Math.random() * 1;
        
        confetti.style.cssText = `
            position: absolute;
            width: ${size}px;
            height: ${size}px;
            background: ${color};
            border-radius: ${Math.random() > 0.5 ? '50%' : '0'};
            left: ${left}%;
            top: -50px;
            z-index: 9999;
            pointer-events: none;
            opacity: ${Math.random() * 0.7 + 0.3};
            transform: rotate(${Math.random() * 360}deg);
            animation: confettiFall ${duration}s linear ${delay}s forwards;
            --confetti-color: ${color};
        `;
        
        container.appendChild(confetti);
        
        // Удалить после анимации
        setTimeout(() => {
            if (confetti.parentNode) {
                confetti.remove();
            }
        }, (duration + delay) * 1000);
    }
    
    setTimeout(() => {
        confettiActive = false;
    }, 1000);
}

function createFloatingPixels() {
    const container = document.querySelector('.floating-pixels');
    if (!container) return;
    
    for (let i = 0; i < 20; i++) {
        const pixel = document.createElement('div');
        pixel.style.cssText = `
            position: absolute;
            width: ${Math.random() * 4 + 2}px;
            height: ${Math.random() * 4 + 2}px;
            background: ${['#ff00ff', '#00ffff', '#00ff9d', '#ffff00'][Math.floor(Math.random() * 4)]};
            left: ${Math.random() * 100}%;
            top: -20px;
            animation: floatPixel ${Math.random() * 20 + 10}s linear ${Math.random() * 5}s infinite;
            opacity: ${Math.random() * 0.5 + 0.2};
        `;
        
        container.appendChild(pixel);
    }
}

function showNotification(message, type = "info") {
    // Создать уведомление
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <span class="notification-icon">${getIconForType(type)}</span>
            <span class="notification-text">${message}</span>
        </div>
    `;
    
    // Стили
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        left: 50%;
        transform: translateX(-50%) translateY(-100px);
        background: ${getBgForType(type)};
        color: white;
        padding: 15px 25px;
        border-radius: 10px;
        z-index: 10000;
        font-family: 'Orbitron', sans-serif;
        font-weight: bold;
        box-shadow: 0 5px 20px rgba(0,0,0,0.3);
        border: 2px solid ${getBorderForType(type)};
        display: flex;
        align-items: center;
        gap: 15px;
        min-width: 300px;
        max-width: 90%;
        animation: notificationSlide 0.5s ease forwards;
    `;
    
    document.body.appendChild(notification);
    
    // Анимация появления
    setTimeout(() => {
        notification.style.animation = 'notificationSlideOut 0.5s ease forwards';
        setTimeout(() => {
            notification.remove();
        }, 500);
    }, 3000);
    
    // Добавить CSS анимации если их нет
    if (!document.querySelector('#notification-styles')) {
        const style = document.createElement('style');
        style.id = 'notification-styles';
        style.textContent = `
            @keyframes notificationSlide {
                to { transform: translateX(-50%) translateY(0); }
            }
            @keyframes notificationSlideOut {
                from { transform: translateX(-50%) translateY(0); opacity: 1; }
                to { transform: translateX(-50%) translateY(-100px); opacity: 0; }
            }
            .notification-content {
                display: flex;
                align-items: center;
                gap: 15px;
            }
            .notification-icon {
                font-size: 24px;
            }
            .notification-text {
                flex: 1;
            }
        `;
        document.head.appendChild(style);
    }
}

function getIconForType(type) {
    switch(type) {
        case 'success': return '✅';
        case 'error': return '❌';
        case 'warning': return '⚠️';
        case 'info': return 'ℹ️';
        case 'game': return '🎮';
        case 'victory': return '🏆';
        case 'celebration': return '🎉';
        case 'power': return '⚡';
        case 'music': return '🎵';
        default: return '💡';
    }
}

function getBgForType(type) {
    switch(type) {
        case 'success': return 'linear-gradient(135deg, #00ff9d, #009944)';
        case 'error': return 'linear-gradient(135deg, #ff0000, #cc0000)';
        case 'warning': return 'linear-gradient(135deg, #ffff00, #ff8800)';
        case 'victory': return 'linear-gradient(135deg, #ff00ff, #9d00ff)';
        case 'celebration': return 'linear-gradient(135deg, #ffff00, #ff8800)';
        default: return 'linear-gradient(135deg, #00ffff, #0099ff)';
    }
}

function getBorderForType(type) {
    switch(type) {
        case 'success': return '#00ff9d';
        case 'error': return '#ff0000';
        case 'warning': return '#ffff00';
        case 'victory': return '#ff00ff';
        case 'celebration': return '#ffff00';
        default: return '#00ffff';
    }
}

function playSound(soundId) {
    try {
        const audio = document.getElementById(soundId);
        if (audio) {
            audio.currentTime = 0;
            audio.play().catch(e => console.log("Не удалось воспроизвести звук:", e));
        }
    } catch (e) {
        console.log("Ошибка воспроизведения звука:", e);
    }
}

function isMobile() {
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
}

function shareQuest() {
    const text = `Я только что прошла крутой Sweet 16 квест! 🎂✨ Попробуй и ты!`;
    const url = window.location.href;
    
    if (navigator.share) {
        // Нативная шаринг на мобильных
        navigator.share({
            title: 'Sweet 16 Квест',
            text: text,
            url: url
        }).catch(e => console.log("Шаринг отменен:", e));
    } else if (navigator.clipboard) {
        // Копирование ссылки
        navigator.clipboard.writeText(`${text}\n${url}`).then(() => {
            showNotification("Ссылка скопирована в буфер! 📋", "success");
        });
    } else {
        // Fallback
        prompt("Скопируй эту ссылку и отправь друзьям:", url);
    }
}

function copyCode() {
    const codeText = document.getElementById('secretCode').textContent;
    
    if (navigator.clipboard) {
        navigator.clipboard.writeText(codeText).then(() => {
            showNotification("Код скопирован! 📋", "success");
        });
    } else {
        // Fallback для старых браузеров
        const textArea = document.createElement('textarea');
        textArea.value = codeText;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
        showNotification("Код скопирован! 📋", "success");
    }
}

// ===== ПК-КОНТРОЛЫ =====
function initPCControls() {
    // Кнопки уже в HTML, добавляем функционал
    
    // Для теста: автозаполнение имени
    if (!CONFIG.playerName && window.location.href.includes('localhost')) {
        setTimeout(() => {
            document.getElementById('playerName').value = "Аня";
            document.getElementById('playerName').dispatchEvent(new Event('input'));
        }, 1000);
    }
}

// Экспортируем функции для ПК-контролов
window.pcMove = function(direction) {
    if (currentLevel === 2 && gameActive) {
        movePlayerPaddle(direction * 20);
    }
};

window.pcShoot = function() {
    if (currentLevel === 2 && gameActive) {
        document.getElementById('powerShot').click();
    }
};

window.pcSpecial = function() {
    if (currentLevel === 2 && gameActive) {
        document.getElementById('powerShot').click();
    }
};

window.pcSkipLevel = function() {
    if (currentLevel === 2) {
        CONFIG.game.playerScore = CONFIG.game.maxScore;
        endGame('player');
    } else if (currentLevel === 3) {
        document.getElementById('nextWishes').click();
    }
};

// ===== ЗАПУСК =====
console.log("🎮 Sweet 16 квест полностью загружен!");
console.log("Структура:");
console.log("1. Ввод имени -> Пинг-понг игра -> Статистика -> Пожелания");
console.log("2. Управление: W/S или стрелки для игры");
console.log("3. На телефоне: тач-контролы");
console.log("4. На ПК: клавиатура + кнопки управления внизу слева");

// Добавляем анимацию для исчезновения уровней
if (!document.querySelector('#level-animations')) {
    const style = document.createElement('style');
    style.id = 'level-animations';
    style.textContent = `
        @keyframes pixelDisappear {
            0% { 
                opacity: 1;
                transform: translateY(0) scale(1);
            }
            100% { 
                opacity: 0;
                transform: translateY(-20px) scale(0.95);
            }
        }
    `;
    document.head.appendChild(style);
}