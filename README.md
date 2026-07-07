# 🔫 Pew Pew — Discord Laser Tag Bot

**Pew Pew** is an interactive, in-channel Discord laser tag game built using `discord.js` (v14). It features classic tag rules, automatic tag-back cooldown protections, detailed game states, and persistent server leaderboards!

---

## 🎮 How to Play

1. **Bootstrapping the Game:** If there is no active game in a text channel, *anyone* can fire a shot by running `/pew @user` or `/pew-pew @user1 @user2`. The target(s) become part of the game.
2. **Classic Tag Rules:** Only the player who is currently **IT** can shoot another player using `/pew @user` or start a duel using `/pew-pew @user1 @user2`.
3. **Tag-Back Cooldown:** Once tagged, the shooter receives a **15-second immunity window**. During this time, the new **IT** player cannot tag them back. Run and hide!
4. **Reaction Duels:** Firing a double-laser with `/pew-pew @user1 @user2` targets two players. They must race to call `/not-it`. The fastest to type the command is safe; the slower player is zapped and becomes **IT**.
5. **Leaderboard Tracking:** The bot keeps track of:
   * **Laser Sharpshooters:** Who has successfully tagged the most players.
   * **Tag Magnets:** Who has spent the most cumulative lifetime time being **IT**.
   * **Laser Ninjas:** Who has spent the least cumulative time being **IT** (among active participants).

---

## 🤖 Commands

* `/pew @user` — Shoot the target (only works if you are **IT** or starting a new game).
* `/pew-pew @user1 @user2` — Shoot a double-laser at two targets, forcing a reaction duel (only works if you are **IT** or starting a new game).
* `/not-it` — Shout "Not It!" to escape being zapped during a reaction duel.
* `/pew-status` — Check who is **IT**, current session duration, and tag-back immunity.
* `/pew-leaderboard [metric]` — View server rankings (Sharpshooters, Tag Magnets, Laser Ninjas).
* `/pew-reset` — Resets/clears the active game in the current channel.
* `/pew-help` — Explains rules and lists bot commands.

---

## 🛠️ Step-by-Step Setup Guide

### 1. Register a Discord Application

1. Go to the [Discord Developer Portal](https://discord.com/developers/applications).
2. Click **New Application** in the top-right corner. Give it a name (e.g., "Pew Pew Laser Tag").
3. Go to the **Bot** tab on the left sidebar:
   * Click **Add Bot** and confirm.
   * Click **Reset Token** to get your bot's token. **Copy this token** (you will need it for the `.env` configuration).
4. Go to the **OAuth2** -> **General** tab:
   * Copy the **Client ID** (Application ID) from this page.

### 2. Configuration Setup

1. In this project directory, copy the `.env.example` file to `.env`:
   ```bash
   cp .env.example .env
   ```
2. Open your new `.env` file and replace the placeholders:
   * `DISCORD_TOKEN`: Paste the bot token you copied.
   * `CLIENT_ID`: Paste the application Client ID you copied.
   * `GUILD_ID`: (Highly Recommended for Testing) Paste your test Discord server's ID. To get this:
     1. Open Discord, go to **User Settings** -> **Advanced**, and toggle on **Developer Mode**.
     2. Right-click your server's name in the left sidebar and click **Copy Server ID**.
     * *Note: Using a `GUILD_ID` allows slash commands to update instantly on that server. If omitted, global slash commands can take up to an hour to propagate.*

### 3. Invite the Bot to Your Server

1. Go back to the [Discord Developer Portal](https://discord.com/developers/applications) and click your application.
2. Navigate to **OAuth2** -> **URL Generator** on the left menu.
3. Under **Scopes**, select:
   * `bot`
   * `applications.commands` (required for registering slash commands)
4. Under **Bot Permissions**, select:
   * `Send Messages`
   * `Embed Links`
5. Copy the generated URL at the bottom, paste it into your browser, and authorize it to join your test server.

---

## 🚀 Installation & Running

### Install Dependencies
Run this in the repository root directory to fetch libraries:
```bash
npm install
```

### Deploy Slash Commands
Before starting the bot for the first time (and whenever you modify command definitions), you must register the slash commands with Discord's servers:
```bash
npm run deploy
```

### Start the Bot
Run the following command to start the bot locally:
```bash
npm start
```
You should see:
```text
=================================================
🚀 PEW PEW LASER TAG BOT IS ONLINE!
🤖 Logged in as: Pew Pew Laser Tag#1234
🎮 Slash commands are loaded: /pew, /pew-status, /pew-leaderboard, /pew-reset, /pew-help
=================================================
```

---

## 📁 Project Architecture

```text
├── data/
│   └── db.json              # Local persistent JSON database (created on start)
├── src/
│   ├── commands/
│   │   ├── help.js          # /pew-help command
│   │   ├── leaderboard.js   # /pew-leaderboard command
│   │   ├── pew.js           # /pew command (gameplay)
│   │   ├── reset.js         # /pew-reset command
│   │   └── status.js        # /pew-status command
│   ├── database.js          # Atomic file-backed JSON database system
│   └── utils.js             # Formatting and flavor-text helpers
├── .env                     # App configurations (ignored in git)
├── deploy-commands.js       # Registers slash commands with Discord
├── index.js                 # Main bot engine
└── package.json             # NPM package manifest
```

*Enjoy playing! 💥*
