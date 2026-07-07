const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('pew-help')
    .setDescription('Learn how to play "Pew Pew" laser tag!'),

  async execute(interaction) {
    const embed = new EmbedBuilder()
      .setTitle('🔫 How to Play: Pew Pew Laser Tag')
      .setDescription(
        'Welcome to **Pew Pew**! An in-Discord laser tag game where players compete to avoid being **IT**.'
      )
      .addFields(
        {
          name: '🎮 Gameplay Rules',
          value:
            '• **Classic Tag:** Only the person who is currently **IT** (🔴) can shoot others.\n' +
            '• **Starting a Game:** If no one is **IT** in the channel, anyone can run `/pew @user` or `/pew-pew @user1 @user2` to start the game!\n' +
            '• **Tag-Back Cooldown:** After you tag someone, you get a **15-second immunity window**. During this time, they cannot tag you back. Use this time to hide!\n' +
            '• **Reaction Duel:** Firing at two targets with `/pew-pew @user1 @user2` starts a race. The first to run `/not-it` is safe; the other becomes **IT**!\n' +
            '• **Accumulating Time:** The longer you stay **IT**, the more time you accumulate. Try to tag someone else quickly!',
          inline: false
        },
        {
          name: '🤖 Commands list',
          value:
            '• `/pew @user` - Fire your laser at a target. (Only works if you are IT, or starting the game).\n' +
            '• `/pew-pew @user1 @user2` - Shoot a double laser. Starts a reaction duel.\n' +
            '• `/not-it` - Shout "Not It!" to escape during a reaction duel.\n' +
            '• `/pew-status` - View current game details, session duration, and immunity status.\n' +
            '• `/pew-leaderboard` - View server rankings:\n' +
            '  └ *Sharpshooters:* Most successful tags.\n' +
            '  └ *Tag Magnets:* Most lifetime time spent being IT.\n' +
            '  └ *Laser Ninjas:* Least lifetime time spent being IT.\n' +
            '• `/pew-reset` - Reset and clear the active game state in the channel.',
          inline: false
        },
        {
          name: '💡 Pro Tips',
          value:
            '• Keep an eye on `/pew-status` to check the remaining cooldown time.\n' +
            '• Try to become a **Laser Ninja** by zapping someone the instant you get tagged!',
          inline: false
        }
      )
      .setColor('#2ecc71') // Green
      .setTimestamp()
      .setFooter({ text: 'Have fun and shoot straight!' });

    return interaction.reply({ embeds: [embed] });
  }
};
