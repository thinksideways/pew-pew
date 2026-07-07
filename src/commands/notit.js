const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const database = require('../database');
const { formatDuration } = require('../utils');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('not-it')
    .setDescription('Shout "Not It!" to escape being zapped during a reaction duel.'),

  async execute(interaction) {
    const { guildId, channelId, user: runner } = interaction;
    const gameState = database.getGame(guildId, channelId);

    // 1. Validation: Is there a pending duel?
    if (!gameState || !gameState.pendingDuel) {
      return interaction.reply({
        content: '❌ There is no active reaction duel in this channel right now!',
        ephemeral: true
      });
    }

    const { target1, target2, shooter, timestamp } = gameState.pendingDuel;

    // 2. Validation: Is the runner one of the targets?
    if (runner.id !== target1 && runner.id !== target2) {
      return interaction.reply({
        content: '❌ You are not a target in this reaction duel! Only the targeted players can shout `/not-it`.',
        ephemeral: true
      });
    }

    // 3. Resolve the duel
    const winnerId = runner.id;
    const loserId = (winnerId === target1) ? target2 : target1;
    const now = Date.now();

    // Fetch the loser user object to cache their username
    let loserUsername = 'Unknown Player';
    try {
      const loserUser = await interaction.client.users.fetch(loserId);
      loserUsername = loserUser.username;
    } catch (err) {
      console.error(`Failed to fetch user info for loser ${loserId}:`, err);
    }

    // Update database profiles
    database.getPlayer(guildId, winnerId, runner.username); // Update winner
    database.incrementTagged(guildId, loserId, loserUsername); // Increment loser's tagged count

    // Calculate time shooter spent being "It" (if they were indeed "It")
    let elapsedMs = 0;
    if (shooter === gameState.currentIt) {
      elapsedMs = now - gameState.lastTagTime;
      database.incrementTags(guildId, shooter, interaction.client.users.cache.get(shooter)?.username || 'Shooter');
      database.addTimeIt(guildId, shooter, elapsedMs, interaction.client.users.cache.get(shooter)?.username || 'Shooter');
    }

    // Update game state
    const newGameState = {
      currentIt: loserId,
      lastIt: shooter,
      lastTagTime: now,
      gameStartedTime: gameState.gameStartedTime || now,
      pendingDuel: null // Clear the duel
    };

    database.setGame(guildId, channelId, newGameState);

    // Build the resolution embed
    const embed = new EmbedBuilder()
      .setTitle('⚡ Reaction Duel Resolved!')
      .setDescription(
        `💨 <@${winnerId}> reacted in **${((now - timestamp) / 1000).toFixed(2)}s** and yelled \`/not-it\`!\n\n` +
        `💥 <@${loserId}> was too slow and is now **IT**! 🔴\n` +
        (elapsedMs > 0 ? `\n⏱️ <@${shooter}> was **IT** for **${formatDuration(elapsedMs)}**.` : '')
      )
      .setColor('#2ecc71') // Green for successful escape
      .setTimestamp()
      .setFooter({ text: `Tag-back cooldown active: <@${loserId}> cannot tag <@${shooter}> back for 15s!` });

    return interaction.reply({ embeds: [embed] });
  }
};
