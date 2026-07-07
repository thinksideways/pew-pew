const { REST, Routes } = require('discord.js');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const commands = [];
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
    commands.push(command.data.toJSON());
  } else {
    console.log(`[WARNING] The command at ${filePath} is missing a required "data" or "execute" property.`);
  }
}

const token = process.env.DISCORD_TOKEN;
const clientId = process.env.CLIENT_ID;
const guildId = process.env.GUILD_ID;

if (!token || !clientId) {
  console.error('❌ Error: DISCORD_TOKEN or CLIENT_ID is missing in your .env file!');
  console.error('Please configure your .env file with appropriate Discord application details.');
  process.exit(1);
}

const rest = new REST().setToken(token);

(async () => {
  try {
    console.log(`⏳ Started refreshing ${commands.length} application (/) commands...`);

    if (guildId) {
      console.log(`🔧 Deploying commands to Guild: ${guildId} (Instant Registration)`);
      const data = await rest.put(
        Routes.applicationGuildCommands(clientId, guildId),
        { body: commands },
      );
      console.log(`✅ Successfully reloaded ${data.length} application (/) commands for the test guild!`);
    } else {
      console.log('🌍 No GUILD_ID provided. Deploying commands GLOBALLY...');
      console.log('⚠️ Note: Global slash commands can take up to an hour to populate in all guilds.');
      const data = await rest.put(
        Routes.applicationCommands(clientId),
        { body: commands },
      );
      console.log(`✅ Successfully reloaded ${data.length} application (/) commands globally!`);
    }
  } catch (error) {
    console.error('❌ Error deploying commands:');
    console.error(error);
  }
})();
