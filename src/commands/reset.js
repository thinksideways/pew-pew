const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const database = require('../database');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('pew-reset')
    .setDescription('Reset the current laser tag game in this channel.'),

  async execute(interaction) {
    const { guildId, channelId } = interaction;
    const gameState = database.getGame(guildId, channelId);

    if (!gameState) {
      return interaction.reply({
        content: 'There is no active laser tag game in this channel to reset.',
        ephemeral: true
      });
    }

    // Clear game state
    database.setGame(guildId, channelId, null);

    const embed = new EmbedBuilder()
      .setTitle('🗑️ Laser Tag Reset')
      .setDescription('The active laser tag game in this channel has been reset and cleared.\n\nAnyone can start a new game by running `/pew @user`!')
      .setColor('#e67e22') // Orange
      .setTimestamp();

    return interaction.reply({ embeds: [embed] });
  }
};
