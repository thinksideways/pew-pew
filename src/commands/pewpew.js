const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const database = require('../database');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('pew-pew')
    .setDescription('Shoot a double laser at two targets. They must race to run /not-it!')
    .addUserOption(option =>
      option.setName('target1')
        .setDescription('The first duel target')
        .setRequired(true))
    .addUserOption(option =>
      option.setName('target2')
        .setDescription('The second duel target')
        .setRequired(true)),

  async execute(interaction) {
    const { guildId, channelId, user: sender } = interaction;
    const target1 = interaction.options.getUser('target1');
    const target2 = interaction.options.getUser('target2');

    // 1. Validation Checks
    if (target1.id === target2.id) {
      return interaction.reply({
        content: '❌ You must select two different users for a reaction duel!',
        ephemeral: true
      });
    }

    if (target1.id === sender.id || target2.id === sender.id) {
      return interaction.reply({
        content: '❌ You cannot target yourself in a reaction duel!',
        ephemeral: true
      });
    }

    if (target1.bot || target2.bot) {
      return interaction.reply({
        content: '🤖 Bots are equipped with auto-reflect shields and cannot participate in duels.',
        ephemeral: true
      });
    }

    let gameState = database.getGame(guildId, channelId);
    const now = Date.now();

    // 2. Case: Game is already running
    if (gameState && gameState.currentIt) {
      // Is there already a duel active?
      if (gameState.pendingDuel) {
        return interaction.reply({
          content: `❌ A reaction duel is already active in this channel! <@${gameState.pendingDuel.target1}> and <@${gameState.pendingDuel.target2}> need to run \`/not-it\`.`,
          ephemeral: true
        });
      }

      // Is the sender currently "It"?
      if (sender.id !== gameState.currentIt) {
        return interaction.reply({
          embeds: [
            new EmbedBuilder()
              .setTitle('🛡️ Shield Reflected!')
              .setDescription(`Your double-laser bounces off. You are not **IT**!\n\nOnly <@${gameState.currentIt}> can fire the dual-lasers.`)
              .setColor('#00d2ff')
          ]
        });
      }
    }

    // 3. Initiate the Duel
    // If no game state exists, create one with the sender as temporary "It" to bootstrap
    if (!gameState) {
      gameState = {
        currentIt: sender.id,
        lastIt: null,
        lastTagTime: now,
        gameStartedTime: now
      };
    }

    gameState.pendingDuel = {
      target1: target1.id,
      target2: target2.id,
      shooter: sender.id,
      timestamp: now
    };

    database.setGame(guildId, channelId, gameState);

    const embed = new EmbedBuilder()
      .setTitle('⚡ Double Laser: PEW PEW!')
      .setDescription(
        `<@${sender.id}> zapped both <@${target1.id}> and <@${target2.id}> with a double-laser beam!\n\n` +
        `🚨 **REACTION DUEL!**\nBoth targets must run the **\`/not-it\`** command immediately!\n\n` +
        `💨 The first to type \`/not-it\` is safe. The slower player becomes **IT**! 🔴`
      )
      .setColor('#ffcc00') // Warning yellow
      .setTimestamp()
      .setFooter({ text: 'Duel active! Who will react first?' });

    return interaction.reply({ embeds: [embed] });
  }
};
