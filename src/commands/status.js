const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const database = require('../database');
const { formatDuration } = require('../utils');

const COOLDOWN_MS = 15000;

module.exports = {
  data: new SlashCommandBuilder()
    .setName('pew-status')
    .setDescription('Check the current laser tag game status in this channel.'),

  async execute(interaction) {
    const { guildId, channelId } = interaction;
    const gameState = database.getGame(guildId, channelId);

    if (!gameState || !gameState.currentIt) {
      const embed = new EmbedBuilder()
        .setTitle('📡 Pew Pew Status')
        .setDescription('No active laser tag game in this channel.\n\nType `/pew @user` to fire the first shot and start the game!')
        .setColor('#7f8c8d') // Gray
        .setTimestamp();

      return interaction.reply({ embeds: [embed] });
    }

    const { currentIt, lastIt, lastTagTime, gameStartedTime } = gameState;
    const now = Date.now();
    const currentSessionTime = now - lastTagTime;
    const totalMatchTime = now - gameStartedTime;

    // Fetch lifetime stats for the current "It"
    const currentItPlayer = database.getPlayer(guildId, currentIt);
    const totalTimeItIncludingCurrent = currentItPlayer.totalTimeIt + currentSessionTime;

    // Check if tag-back protection is active for lastIt
    let cooldownText = '*None*';
    if (lastIt) {
      const elapsedSinceTag = now - lastTagTime;
      if (elapsedSinceTag < COOLDOWN_MS) {
        const remainingMs = COOLDOWN_MS - elapsedSinceTag;
        const remainingSec = (remainingMs / 1000).toFixed(1);
        cooldownText = `<@${lastIt}> (Immune for another **${remainingSec}s**)`;
      } else {
        cooldownText = `<@${lastIt}> (Immunity expired)`;
      }
    }

    const embed = new EmbedBuilder()
      .setTitle('📡 Pew Pew Laser Status')
      .setDescription(`The game of laser tag has been running in this channel for **${formatDuration(totalMatchTime)}**!`)
      .addFields(
        { name: '🔴 Currently IT', value: `<@${currentIt}>`, inline: true },
        { name: '⏱️ Session Duration', value: `\`${formatDuration(currentSessionTime)}\``, inline: true },
        { name: '🛡️ Tag-Back Protection', value: cooldownText, inline: false },
        { 
          name: `📊 Lifetime Stats for <@${currentIt}>`, 
          value: `• **Time Spent IT:** \`${formatDuration(totalTimeItIncludingCurrent)}\`\n• **Successful Tags:** \`${currentItPlayer.tagCount}\`\n• **Times Tagged:** \`${currentItPlayer.taggedCount}\``,
          inline: false 
        }
      )
      .setColor('#7d5fff') // Radiant Purple
      .setTimestamp()
      .setFooter({ text: 'Use /pew to shoot your laser!' });

    return interaction.reply({ embeds: [embed] });
  }
};
