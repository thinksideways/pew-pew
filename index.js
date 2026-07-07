const fs = require('fs');
const path = require('path');
const { Client, Collection, GatewayIntentBits } = require('discord.js');
require('dotenv').config();

const token = process.env.DISCORD_TOKEN;

if (!token) {
  console.error('❌ Error: DISCORD_TOKEN is missing in the .env file!');
  console.error('Please configure a .env file with your Discord bot token. Refer to .env.example.');
  process.exit(1);
}

// Create a new client instance
// We only need the Guilds intent for slash commands and interaction handling!
const client = new Client({ intents: [GatewayIntentBits.Guilds] });

client.commands = new Collection();
const commandsPath = path.join(__dirname, 'src', 'commands');

if (!fs.existsSync(commandsPath)) {
  console.error(`Error: Commands directory does not exist at ${commandsPath}`);
  process.exit(1);
}

const commandFiles = fs.readdirSync(commandsPath).filter(file => file.endsWith('.js'));

for (const file of commandFiles) {
  const filePath = path.join(commandsPath, file);
  const command = require(filePath);
  if ('data' in command && 'execute' in command) {
    client.commands.set(command.data.name, command);
  } else {
    console.log(`[WARNING] The command at ${filePath} is missing a required "data" or "execute" property.`);
  }
}

// When the client is ready, run this code (only once)
client.once('ready', readyClient => {
  console.log('\n=================================================');
  console.log(`🚀 PEW PEW LASER TAG BOT IS ONLINE!`);
  console.log(`🤖 Logged in as: ${readyClient.user.tag}`);
  console.log(`🎮 Slash commands are loaded: ${[...client.commands.keys()].map(k => `/${k}`).join(', ')}`);
  console.log('=================================================\n');
});

// Handle slash command interactions
client.on('interactionCreate', async interaction => {
  if (!interaction.isChatInputCommand()) return;

  const command = client.commands.get(interaction.commandName);

  if (!command) {
    console.error(`No command matching ${interaction.commandName} was found.`);
    return;
  }

  try {
    await command.execute(interaction);
  } catch (error) {
    console.error(`❌ Error executing command /${interaction.commandName}:`);
    console.error(error);

    const errorMessage = {
      content: '💥 Ouch! The laser tag systems experienced a short circuit while processing this command. Please try again.',
      ephemeral: true
    };

    try {
      if (interaction.replied || interaction.deferred) {
        await interaction.followUp(errorMessage);
      } else {
        await interaction.reply(errorMessage);
      }
    } catch (followUpError) {
      console.error('Failed to send error response:', followUpError);
    }
  }
});

// Log in to Discord with your client's token
client.login(token);
