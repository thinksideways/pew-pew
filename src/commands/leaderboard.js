const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const database = require('../database');
const { formatDuration } = require('../utils');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('pew-leaderboard')
    .setDescription('Show server leaderboards for "Pew Pew" laser tag.')
    .addStringOption(option =>
      option.setName('metric')
        .setDescription('The ranking metric to view')
        .setRequired(false)
        .addChoices(
          { name: 'Sharpshooters (Most Tags)', value: 'tags' },
          { name: 'Tag Magnets (Most Time IT)', value: 'timeIt' },
          { name: 'Laser Ninjas (Least Time IT)', value: 'survival' }
        )),

  async execute(interaction) {
    const guildId = interaction.guildId;
    const metric = interaction.options.getString('metric') || 'tags';

    // 1. Fetch guild players
    const playersInGuild = Object.values(database.data.players).filter(
      (p) => p.guildId === guildId
    );

    if (playersInGuild.length === 0) {
      return interaction.reply({
        content: '📊 No stats recorded yet! Start tagging players with `/pew` to build the leaderboard.',
        ephemeral: true
      });
    }

    // 2. Adjust scores dynamically for players currently "It" in any channel in this server
    const activeTimes = {}; // maps userId -> extra ms spent It in current sessions
    
    for (const [key, game] of Object.entries(database.data.games)) {
      if (key.startsWith(`${guildId}-`) && game && game.currentIt && game.lastTagTime) {
        const userId = game.currentIt;
        const extraTime = Date.now() - game.lastTagTime;
        activeTimes[userId] = (activeTimes[userId] || 0) + extraTime;
      }
    }

    // Clone players array to avoid modifying DB cache directly
    const playersWithTempStats = playersInGuild.map(p => {
      const extraTime = activeTimes[p.userId] || 0;
      return {
        ...p,
        tempTotalTimeIt: p.totalTimeIt + extraTime,
        isCurrentlyIt: !!activeTimes[p.userId]
      };
    });

    let title = '';
    let description = '';
    let color = '';

    // 3. Sort players based on the metric
    if (metric === 'tags') {
      title = '🏆 Laser Sharpshooters (Most Tags)';
      color = '#e74c3c'; // Crimson Red
      playersWithTempStats.sort((a, b) => b.tagCount - a.tagCount);
      
      description = playersWithTempStats.slice(0, 10).map((p, index) => {
        const rankEmoji = index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `**${index + 1}.**`;
        return `${rankEmoji} <@${p.userId}>: **${p.tagCount}** successful tag${p.tagCount === 1 ? '' : 's'}`;
      }).join('\n');

    } else if (metric === 'timeIt') {
      title = '🥵 Tag Magnets (Most Time IT)';
      color = '#d35400'; // Dark Orange (heat/exhaustion)
      playersWithTempStats.sort((a, b) => b.tempTotalTimeIt - a.tempTotalTimeIt);

      description = playersWithTempStats.slice(0, 10).map((p, index) => {
        const rankEmoji = index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `**${index + 1}.**`;
        const activeIndicator = p.isCurrentlyIt ? ' 🔴 *IT NOW*' : '';
        return `${rankEmoji} <@${p.userId}>: \`${formatDuration(p.tempTotalTimeIt)}\`${activeIndicator}`;
      }).join('\n');

    } else if (metric === 'survival') {
      title = '🥷 Laser Ninjas (Least Time IT)';
      color = '#2ecc71'; // Emerald Green
      
      // Filter out players who have never participated
      const activePlayers = playersWithTempStats.filter(p => p.tagCount > 0 || p.taggedCount > 0);
      
      if (activePlayers.length === 0) {
        return interaction.reply({
          content: '🥷 No active players found for the Laser Ninjas leaderboard!',
          ephemeral: true
        });
      }

      activePlayers.sort((a, b) => a.tempTotalTimeIt - b.tempTotalTimeIt);

      description = activePlayers.slice(0, 10).map((p, index) => {
        const rankEmoji = index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `**${index + 1}.**`;
        const activeIndicator = p.isCurrentlyIt ? ' 🔴 *IT NOW*' : '';
        return `${rankEmoji} <@${p.userId}>: \`${formatDuration(p.tempTotalTimeIt)}\` (${p.tagCount} tag${p.tagCount === 1 ? '' : 's'})${activeIndicator}`;
      }).join('\n');
    }

    const embed = new EmbedBuilder()
      .setTitle(title)
      .setDescription(description || 'No players recorded in this section.')
      .setColor(color)
      .setTimestamp()
      .setFooter({ text: 'Pew Pew Laser Tag Leaderboard' });

    return interaction.reply({ embeds: [embed] });
  }
};
