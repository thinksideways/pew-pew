const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, '..', 'data', 'db.json');
const DIR_PATH = path.dirname(DB_PATH);

class Database {
  constructor() {
    this.data = {
      games: {}, // keyed by "guildId-channelId"
      players: {} // keyed by "guildId-userId"
    };
    this.init();
  }

  init() {
    // Ensure the data directory exists
    if (!fs.existsSync(DIR_PATH)) {
      fs.mkdirSync(DIR_PATH, { recursive: true });
    }

    // Load data from file if it exists
    if (fs.existsSync(DB_PATH)) {
      try {
        const fileContent = fs.readFileSync(DB_PATH, 'utf8');
        const parsed = JSON.parse(fileContent);
        this.data = {
          games: parsed.games || {},
          players: parsed.players || {}
        };
      } catch (error) {
        console.error('Error reading database file, starting fresh:', error);
        this.save();
      }
    } else {
      this.save();
    }
  }

  save() {
    try {
      const tempPath = `${DB_PATH}.tmp`;
      fs.writeFileSync(tempPath, JSON.stringify(this.data, null, 2), 'utf8');
      fs.renameSync(tempPath, DB_PATH);
    } catch (error) {
      console.error('Error saving database file:', error);
    }
  }

  // --- Game State Operations ---

  getGame(guildId, channelId) {
    const key = `${guildId}-${channelId}`;
    return this.data.games[key] || null;
  }

  setGame(guildId, channelId, gameState) {
    const key = `${guildId}-${channelId}`;
    if (gameState === null) {
      delete this.data.games[key];
    } else {
      this.data.games[key] = {
        currentIt: gameState.currentIt || null,
        lastIt: gameState.lastIt || null,
        lastTagTime: gameState.lastTagTime || null,
        gameStartedTime: gameState.gameStartedTime || null,
        pendingDuel: gameState.pendingDuel || null
      };
    }
    this.save();
  }

  // --- Player Stat Operations ---

  getPlayer(guildId, userId, username = 'Unknown Player') {
    const key = `${guildId}-${userId}`;
    if (!this.data.players[key]) {
      this.data.players[key] = {
        userId,
        guildId,
        username,
        tagCount: 0,
        taggedCount: 0,
        totalTimeIt: 0
      };
    } else if (username && username !== 'Unknown Player' && this.data.players[key].username !== username) {
      // Update cached username if it changed
      this.data.players[key].username = username;
    }
    return this.data.players[key];
  }

  incrementTags(guildId, userId, username) {
    const player = this.getPlayer(guildId, userId, username);
    player.tagCount += 1;
    this.save();
    return player;
  }

  incrementTagged(guildId, userId, username) {
    const player = this.getPlayer(guildId, userId, username);
    player.taggedCount += 1;
    this.save();
    return player;
  }

  addTimeIt(guildId, userId, durationMs, username) {
    const player = this.getPlayer(guildId, userId, username);
    player.totalTimeIt += durationMs;
    this.save();
    return player;
  }

  // --- Leaderboard Queries ---

  getLeaderboard(guildId, metric = 'tags', limit = 10) {
    const playersInGuild = Object.values(this.data.players).filter(
      (p) => p.guildId === guildId
    );

    if (metric === 'tags') {
      // Sort descending by number of successful tags (pews)
      return playersInGuild
        .sort((a, b) => b.tagCount - a.tagCount)
        .slice(0, limit);
    } else if (metric === 'timeIt') {
      // Sort descending by total time spent being "It" (the "hall of shame")
      return playersInGuild
        .sort((a, b) => b.totalTimeIt - a.totalTimeIt)
        .slice(0, limit);
    } else if (metric === 'survival') {
      // Sort ascending by total time spent being "It", only showing active taggers (people with at least 1 tag or tagged count)
      return playersInGuild
        .filter((p) => p.tagCount > 0 || p.taggedCount > 0)
        .sort((a, b) => a.totalTimeIt - b.totalTimeIt)
        .slice(0, limit);
    }
    return [];
  }
}

module.exports = new Database();
