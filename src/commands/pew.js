const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const database = require('../database');
const { formatDuration, getRandomLaserEffect, getRandomCooldownText } = require('../utils');

const COOLDOWN_MS = 15000; // 15 seconds tag-back cooldown

module.exports = {
  data: new SlashCommandBuilder()
    .setName('pew')
    .setDescription('Shoot a user with a laser! If you are "It", they become "It".')
    .addUserOption(option =>
      option.setName('target')
        .setDescription('The user you want to shoot')
        .setRequired(true)),

  async execute(interaction) {
    const { guildId, channelId, user: sender } = interaction;
    const target = interaction.options.getUser('target');

    // 1. Basic validation
    if (target.id === sender.id) {
      return interaction.reply({
        content: '❌ You cannot shoot yourself! That would be a self-inflicted laser tag.',
        ephemeral: true
      });
    }

    if (target.bot) {
      return interaction.reply({
        content: '🤖 Bots are equipped with laser-reflective mirrors! You can only tag human players.',
        ephemeral: true
      });
    }

    const gameState = database.getGame(guildId, channelId);
    const now = Date.now();

    // 2. Case: No active game (no one is "It" in this channel yet)
    if (!gameState || !gameState.currentIt) {
      // Start a new game and make the target "It"
      const newGameState = {
        currentIt: target.id,
        lastIt: null,
        lastTagTime: now,
        gameStartedTime: now
      };
      
      database.setGame(guildId, channelId, newGameState);
      database.incrementTagged(guildId, target.id, target.username);

      const embed = new EmbedBuilder()
        .setTitle('🔫 Laser Tag Initiated!')
        .setDescription(`A new match of **Pew Pew** has begun in this channel!\n\n${getRandomLaserEffect()} <@${target.id}> has been tagged and is now **IT**! 🔴\n\n*Run! Anyone can play by using \`/pew\`, but only the person who is **IT** can tag others.*`)
        .setColor('#ff4500') // Orange-red
        .setTimestamp()
        .setFooter({ text: 'Laser Tag active in this channel!' });

      return interaction.reply({ embeds: [embed] });
    }

    // 3. Case: Active game exists
    const currentItId = gameState.currentIt;

    // 3a. Sender is NOT "It"
    if (sender.id !== currentItId) {
      const embed = new EmbedBuilder()
        .setTitle('🛡️ Shield Reflected!')
        .setDescription(`Your laser beam bounces off harmlessly. You are not **IT**!\n\nOnly <@${currentItId}> has the active tag laser. Run before they zap you!`)
        .setColor('#00d2ff') // Cyan
        .setFooter({ text: 'Only the player who is IT can tag others.' });

      return interaction.reply({ embeds: [embed] });
    }

    // 3b. Sender IS "It" -> Check tag-back cooldown
    if (target.id === gameState.lastIt) {
      const elapsedSinceTag = now - gameState.lastTagTime;
      if (elapsedSinceTag < COOLDOWN_MS) {
        const remainingMs = COOLDOWN_MS - elapsedSinceTag;
        const remainingSec = (remainingMs / 1000).toFixed(1);
        
        const embed = new EmbedBuilder()
          .setTitle('🛡️ Tag-Back Immunity!')
          .setDescription(`${getRandomCooldownText()}\n\nYou cannot tag <@${target.id}> back yet. Wait **${remainingSec}s**!`)
          .setColor('#ffcc00') // Yellow
          .setFooter({ text: 'Give them a headstart!' });

        return interaction.reply({ embeds: [embed] });
      }
    }

    // 3c. Tag is successful!
    const elapsedMs = now - gameState.lastTagTime;

    // Update shooter (sender) stats
    database.incrementTags(guildId, sender.id, sender.username);
    database.addTimeIt(guildId, sender.id, elapsedMs, sender.username);

    // Update target stats
    database.incrementTagged(guildId, target.id, target.username);

    // Update game state
    const updatedGameState = {
      currentIt: target.id,
      lastIt: sender.id,
      lastTagTime: now,
      gameStartedTime: gameState.gameStartedTime || now
    };
    database.setGame(guildId, channelId, updatedGameState);

    const embed = new EmbedBuilder()
      .setTitle(getRandomLaserEffect())
      .setDescription(`<@${sender.id}> zapped <@${target.id}>!\n\n🔴 <@${target.id}> is now **IT**!\n\n⏱️ <@${sender.id}> was **IT** for **${formatDuration(elapsedMs)}**.`)
      .setColor('#ff0055') // Hot Pink / Neon Red
      .setTimestamp()
      .setFooter({ text: `Tag-back cooldown active: <@${target.id}> cannot tag <@${sender.id}> back for 15s!` });

    return interaction.reply({ embeds: [embed] });
  }
};
