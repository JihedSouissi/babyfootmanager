// DOM elements for the game management interface
const gamesList = document.getElementById('games-list');
const activeGamesCount = document.getElementById('active-games-count');
const newGameNameInput = document.getElementById('new-game-name');
const addGameButton = document.getElementById('add-game-button');
// Elements for the chat functionality
const chatLog = document.getElementById('chat-log');
const nicknameInput = document.getElementById('nickname-input');
const messageInput = document.getElementById('message-input');
const sendMessageButton = document.getElementById('send-message-button');

// Establish WebSocket connection to the server
const ws = new WebSocket(`ws://${window.location.host}`);

// Handle incoming WebSocket messages and update the UI accordingly
ws.onmessage = (event) => {
    const data = JSON.parse(event.data);
    switch (data.type) {
        case 'INITIAL_DATA':
            renderGames(data.payload.games);
            updateActiveGamesCount(data.payload.activeGames);
            break;
        case 'STATUS_UPDATE':
            updateActiveGamesCount(data.payload.activeGames);
            break;
        case 'GAME_CREATED':
            addGameToList(data.payload);
            break;
        case 'GAME_UPDATED':
            updateGameInList(data.payload);
            break;
        case 'GAME_DELETED':
            removeGameFromList(data.payload.id);
            break;
        case 'CHAT_MESSAGE':
            addMessageToChat(data.payload);
            break;
    }
};

// Clear and repopulate the games list
function renderGames(games) {
    gamesList.innerHTML = '';
    games.forEach(addGameToList);
}

// Create and append a list item for a game
function addGameToList(game) {
    const li = document.createElement('li');
    li.dataset.id = game.id;
    if (game.is_finished) {
        li.classList.add('finished');
    }
    li.innerHTML = `
        <span>${game.name}</span>
        <div class="game-actions">
            ${!game.is_finished ? `<button class="finish-btn">✔️</button>` : ''}
            <button class="delete-btn">❌</button>
        </div>
    `;
    gamesList.prepend(li);
}

function updateGameInList(game) {
    const li = gamesList.querySelector(`[data-id='${game.id}']`);
    if (li) {
        li.classList.add('finished');
        li.querySelector('.finish-btn').remove();
    }
}

function removeGameFromList(id) {
    const li = gamesList.querySelector(`[data-id='${id}']`);
    if (li) {
        li.remove();
    }
}

function updateActiveGamesCount(count) {
    activeGamesCount.textContent = count;
}

addGameButton.addEventListener('click', async () => {
    const name = newGameNameInput.value;
    if (name) {
        await fetch('/api/games', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name }),
        });
        newGameNameInput.value = '';
    }
});

gamesList.addEventListener('click', async (e) => {
    const target = e.target;
    const li = target.closest('li');
    const id = li.dataset.id;
    if (target.classList.contains('finish-btn')) {
        await fetch(`/api/games/${id}/finish`, { method: 'PUT' });
    } else if (target.classList.contains('delete-btn')) {
        await fetch(`/api/games/${id}`, { method: 'DELETE' });
    }
});

sendMessageButton.addEventListener('click', () => {
    const nickname = nicknameInput.value || 'Anonymous';
    const message = messageInput.value;
    if (message) {
        ws.send(JSON.stringify({
            type: 'CHAT_MESSAGE',
            payload: { nickname, message }
        }));
        messageInput.value = '';
    }
});

function addMessageToChat({ nickname, message }) {
    const p = document.createElement('p');
    p.textContent = `[${nickname}]: ${message}`;
    chatLog.appendChild(p);
    chatLog.scrollTop = chatLog.scrollHeight;
}
