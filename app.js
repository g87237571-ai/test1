// Telegram Mini App Initialization
const tg = window.Telegram.WebApp;
tg.ready();
tg.expand();

// Game State
let gameState = {
    balance: 100,
    clickPower: 1,
    totalClicks: 0,
    totalEarned: 100,
    passiveIncome: 0,
    friendsCount: 0,
    friendsBonus: 0,
    
    upgrades: [
        { id: 1, name: "💪 Усиленный палец", level: 1, power: 1, cost: 50, type: "click" },
        { id: 2, name: "🦾 Кибер-рука", level: 0, power: 2, cost: 200, type: "click" },
        { id: 3, name: "⚡ Энергетик", level: 0, power: 5, cost: 1000, type: "click" },
        { id: 4, name: "🚀 Реактивный клик", level: 0, power: 10, cost: 5000, type: "click" }
    ],
    
    businesses: [
        { id: 1, name: "🍦 Ларёк мороженого", level: 0, income: 1, cost: 300, type: "business" },
        { id: 2, name: "☕ Кофейня", level: 0, income: 5, cost: 1000, type: "business" },
        { id: 3, name: "🏨 Отель", level: 0, income: 20, cost: 5000, type: "business" },
        { id: 4, name: "🏢 Бизнес-центр", level: 0, income: 100, cost: 25000, type: "business" }
    ],
    
    tasks: [
        { id: 1, name: "Сделать 50 кликов", type: "clicks", progress: 0, target: 50, reward: 100, completed: false },
        { id: 2, name: "Заработать 1000 монет", type: "earn", progress: 0, target: 1000, reward: 500, completed: false },
        { id: 3, name: "Купить 3 улучшения", type: "upgrades", progress: 0, target: 3, reward: 300, completed: false },
        { id: 4, name: "Пригласить 1 друга", type: "friends", progress: 0, target: 1, reward: 200, completed: false }
    ],
    
    achievements: [
        { id: 1, name: "Новичок", description: "Сделать первый клик", unlocked: true },
        { id: 2, name: "Кликер-профи", description: "Сделать 100 кликов", unlocked: false },
        { id: 3, name: "Бизнесмен", description: "Заработать 5000 монет", unlocked: false },
        { id: 4, name: "Социальная бабочка", description: "Пригласить 5 друзей", unlocked: false }
    ]
};

// Load Game
function loadGame() {
    const saved = localStorage.getItem('telegramClickerSave');
    if (saved) {
        try {
            const parsed = JSON.parse(saved);
            gameState = { ...gameState, ...parsed };
        } catch (e) {
            console.error('Ошибка загрузки:', e);
        }
    }
    updateAllUI();
    startGameLoops();
}

// Save Game
function saveGame() {
    localStorage.setItem('telegramClickerSave', JSON.stringify(gameState));
}

// Update All UI
function updateAllUI() {
    updateHeader();
    updateClickerTab();
    updateBusinessTab();
    updateFriendsTab();
    updateTasksTab();
}

// Update Header
function updateHeader() {
    document.getElementById('totalBalance').textContent = Math.floor(gameState.balance);
    document.getElementById('clickPower').textContent = gameState.clickPower;
}

// Update Clicker Tab
function updateClickerTab() {
    document.getElementById('totalClicks').textContent = gameState.totalClicks;
    renderClickUpgrades();
}

// Update Business Tab
function updateBusinessTab() {
    document.getElementById('passiveIncome').textContent = calculatePassiveIncome();
    renderBusinesses();
}

// Update Friends Tab
function updateFriendsTab() {
    document.getElementById('friendsCount').textContent = gameState.friendsCount;
    document.getElementById('friendsBonus').textContent = `+${gameState.friendsBonus}/сек`;
}

// Update Tasks Tab
function updateTasksTab() {
    renderTasks();
    renderAchievements();
}

// Render Click Upgrades
function renderClickUpgrades() {
    const container = document.getElementById('clickUpgrades');
    container.innerHTML = gameState.upgrades.map(upgrade => `
        <div class="upgrade-card">
            <div class="upgrade-info">
                <h4>${upgrade.name}</h4>
                <p>Уровень: ${upgrade.level} | +${upgrade.power} к клику</p>
            </div>
            <button class="buy-btn" onclick="buyUpgrade(${upgrade.id})" 
                    ${gameState.balance < upgrade.cost ? 'disabled' : ''}>
                ${upgrade.cost} монет
            </button>
        </div>
    `).join('');
}

// Render Businesses
function renderBusinesses() {
    const container = document.getElementById('businessList');
    container.innerHTML = gameState.businesses.map(business => `
        <div class="business-card">
            <div class="business-info">
                <h4>${business.name}</h4>
                <p>Уровень: ${business.level} | Доход: ${business.income * business.level}/сек</p>
            </div>
            <button class="buy-btn" onclick="buyBusiness(${business.id})" 
                    ${gameState.balance < business.cost ? 'disabled' : ''}>
                ${business.cost} монет
            </button>
        </div>
    `).join('');
}

// Render Tasks
function renderTasks() {
    const container = document.getElementById('tasksList');
    container.innerHTML = gameState.tasks.map(task => {
        const progressPercent = (task.progress / task.target) * 100;
        return `
            <div class="task-card">
                <div class="task-info">
                    <h4>${task.name}</h4>
                    <p>Прогресс: ${task.progress}/${task.target}</p>
                    <div class="task-progress">
                        <div class="progress-bar" style="width: ${progressPercent}%"></div>
                    </div>
                </div>
                <button class="buy-btn" onclick="claimTaskReward(${task.id})" 
                        ${!task.completed ? 'disabled' : ''}>
                    ${task.reward} монет
                </button>
            </div>
        `;
    }).join('');
}

// Render Achievements
function renderAchievements() {
    const container = document.getElementById('achievementsList');
    container.innerHTML = gameState.achievements.map(achievement => `
        <div class="achievement-card ${achievement.unlocked ? 'unlocked' : ''}">
            <div class="task-info">
                <h4>${achievement.name}</h4>
                <p>${achievement.description}</p>
            </div>
        </div>
    `).join('');
}

// Buy Click Upgrade
function buyUpgrade(id) {
    const upgrade = gameState.upgrades.find(u => u.id === id);
    if (gameState.balance >= upgrade.cost) {
        gameState.balance -= upgrade.cost;
        upgrade.level++;
        gameState.clickPower += upgrade.power;
        upgrade.cost = Math.round(upgrade.cost * 1.8);
        
        updateAllUI();
        saveGame();
        triggerHaptic();
    }
}

// Buy Business
function buyBusiness(id) {
    const business = gameState.businesses.find(b => b.id === id);
    if (gameState.balance >= business.cost) {
        gameState.balance -= business.cost;
        business.level++;
        business.cost = Math.round(business.cost * 2.2);
        gameState.passiveIncome = calculatePassiveIncome();
        
        updateAllUI();
        saveGame();
        triggerHaptic();
    }
}

// Calculate Passive Income
function calculatePassiveIncome() {
    return gameState.businesses.reduce((total, business) => {
        return total + (business.income * business.level);
    }, 0);
}

// Claim Task Reward
function claimTaskReward(id) {
    const task = gameState.tasks.find(t => t.id === id);
    if (task && task.completed) {
        gameState.balance += task.reward;
        task.completed = false;
        task.progress = 0;
        updateAllUI();
        saveGame();
        triggerHaptic();
    }
}

// Update Task Progress
function updateTaskProgress(type, value) {
    gameState.tasks.forEach(task => {
        if (task.completed) return;
        
        if (type === 'click' && task.name.includes('кликов')) {
            task.progress += value;
        } else if (type === 'earn' && task.name.includes('заработать')) {
            task.progress = gameState.totalEarned;
        } else if (type === 'upgrade' && task.name.includes('улучшения')) {
            task.progress = gameState.upgrades.reduce((total, u) => total + u.level, 0);
        } else if (type === 'friend' && task.name.includes('друга')) {
            task.progress = gameState.friendsCount;
        }
        
        if (task.progress >= task.target) {
            task.completed = true;
        }
    });
    updateTasksTab();
}

// Haptic Feedback
function triggerHaptic() {
    if (tg.HapticFeedback) {
        tg.HapticFeedback.impactOccurred('light');
    }
}

// Game Loops
function startGameLoops() {
    // Passive income every second
    setInterval(() => {
        const income = calculatePassiveIncome();
        if (income > 0) {
            gameState.balance += income;
            gameState.totalEarned += income;
            updateTaskProgress('earn', income);
            updateHeader();
            updateBusinessTab();
            saveGame();
        }
    }, 1000);
}

// Tab Navigation
document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', function() {
        const tabId = this.getAttribute('data-tab');
        
        // Hide all tabs
        document.querySelectorAll('.tab-content').forEach(tab => {
            tab.classList.remove('active');
        });
        
        // Remove active class from all buttons
        document.querySelectorAll('.tab-btn').forEach(tabBtn => {
            tabBtn.classList.remove('active');
        });
        
        // Show selected tab
        document.getElementById(`${tabId}-tab`).classList.add('active');
        this.classList.add('active');
    });
});

// Click Handler
document.getElementById('clickButton').addEventListener('click', () => {
    gameState.balance += gameState.clickPower;
    gameState.totalClicks++;
    gameState.totalEarned += gameState.clickPower;
    
    updateTaskProgress('click', 1);
    updateHeader();
    updateClickerTab();
    saveGame();
    triggerHaptic();
});

// Referral System:cite[8]
document.getElementById('shareButton').addEventListener('click', () => {
    const userId = tg.initDataUnsafe.user?.id;
    if (userId) {
        const referralUrl = `https://t.me/your_bot?start=ref_${userId}`;
        
        // Try to use Telegram's native share function
        if (tg.shareURL) {
            tg.shareURL(referralUrl, 'Присоединяйся к моей игре!');
        } else {
            // Fallback - copy to clipboard
            navigator.clipboard.writeText(referralUrl).then(() => {
                alert('Ссылка скопирована в буфер обмена!');
            });
        }
        
        // Bonus for invitation
        gameState.friendsCount++;
        gameState.balance += 100;
        gameState.friendsBonus = gameState.friendsCount * 10;
        updateTaskProgress('friend', 1);
        updateFriendsTab();
        updateHeader();
        saveGame();
    }
});

// Initialize game
document.addEventListener('DOMContentLoaded', loadGame);