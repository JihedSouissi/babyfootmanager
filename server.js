const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const db = require('./db/db');

const app = express();
app.use(express.json());
app.use(express.static('public'));

const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

const broadcast = (data) => {
  wss.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(JSON.stringify(data));
    }
  });
};

// Get all games with the count of active ones
app.get('/api/games', async (req, res) => {
  try {
    const { rows } = await db.query('SELECT * FROM games ORDER BY created_at DESC');
    const activeGames = await getActiveGamesCount();
    res.json({ games: rows, activeGames });
  } catch (err) {
    console.error('Error fetching games:', err);
    res.status(500).json({ error: err.message });
  }
});

// Helper function to get the count of active (unfinished) games
const getActiveGamesCount = async () => {
  const { rows } = await db.query('SELECT COUNT(*) AS count FROM games WHERE NOT is_finished');
  return parseInt(rows[0].count, 10);
};

app.post('/api/games', async (req, res) => {
  try {
    const { name } = req.body;
    if (typeof name !== 'string' || !name.trim()) {
      return res.status(400).json({ error: 'Invalid game name' });
    }
    const { rows } = await db.query('INSERT INTO games (name) VALUES ($1) RETURNING *', [name]);
    const newGame = rows[0];
    broadcast({ type: 'GAME_CREATED', payload: newGame });
    const activeGames = await getActiveGamesCount();
    broadcast({ type: 'STATUS_UPDATE', payload: { activeGames } });
    res.status(201).json(newGame);
  } catch (err) {
    console.error('Error creating new game:', err);
    res.status(500).json({ error: err.message });
  }
});

// Mark a game as finished
app.put('/api/games/:id/finish', async (req, res) => {
  try {
    const gameId = parseInt(req.params.id, 10);
    if (isNaN(gameId)) {
      return res.status(400).json({ error: 'Invalid game ID' });
    }
    const { rows } = await db.query('UPDATE games SET is_finished = TRUE WHERE id = $1 RETURNING *', [gameId]);
    const updatedGame = rows[0];
    broadcast({ type: 'GAME_UPDATED', payload: updatedGame });
    const activeGames = await getActiveGamesCount();
    broadcast({ type: 'STATUS_UPDATE', payload: { activeGames } });
    res.json(updatedGame);
  } catch (err) {
    console.error(`Error finishing game ${req.params.id}:`, err);
    res.status(500).json({ error: err.message });
  }
});

// Delete a game
app.delete('/api/games/:id', async (req, res) => {
  try {
    const gameId = parseInt(req.params.id, 10);
    if (isNaN(gameId)) {
      return res.status(400).json({ error: 'Invalid game ID' });
    }
    await db.query('DELETE FROM games WHERE id = $1', [gameId]);
    broadcast({ type: 'GAME_DELETED', payload: { id: gameId } });
    const activeGames = await getActiveGamesCount();
    broadcast({ type: 'STATUS_UPDATE', payload: { activeGames } });
    res.status(204).send();
  } catch (err) {
    console.error(`Error deleting game ${req.params.id}:`, err);
    res.status(500).json({ error: err.message });
  }
});

// Handle new WebSocket connections
wss.on('connection', async (ws) => {
  try {
    const { rows } = await db.query('SELECT * FROM games ORDER BY created_at DESC');
    const activeGames = await getActiveGamesCount();
    ws.send(JSON.stringify({ type: 'INITIAL_DATA', payload: { games: rows, activeGames } }));
  } catch (err) {
    console.error('Error sending initial data to client:', err);
  }

  // Handle incoming messages from the client
  ws.on('message', (message) => {
    const data = JSON.parse(message);
    if (data.type === 'CHAT_MESSAGE') {
      broadcast({ type: 'CHAT_MESSAGE', payload: data.payload });
    }
  });
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
