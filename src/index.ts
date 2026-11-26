import {
  Client,
  Collection,
  GatewayIntentBits,
  Events,
  ChatInputCommandInteraction,
} from "discord.js";
import dotenv from "dotenv";
import { loadConfig, type BotCommand } from "./types/index.js";
import ghost from "./commands/ghost.js";
import blackout from "./commands/blackout.js";
import affabulateur from "./commands/affabulateur.js";
import proces from "./commands/proces.js";
import heure from "./commands/heure.js";
import setup from "./commands/setup.js";
import voiceStateUpdate from "./events/voiceStateUpdate.js";
import messageCreate from "./events/messageCreate.js";
import guildCreate from "./events/guildCreate.js";

dotenv.config();

const config = loadConfig();

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildVoiceStates,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers,
  ],
});

const commands = new Collection<string, BotCommand>();
for (const cmd of [ghost, blackout, affabulateur, proces, heure, setup]) {
  commands.set(cmd.data.name, cmd);
}

client.once(Events.ClientReady, (readyClient) => {
  console.log(`Tchepo connecté en tant que ${readyClient.user.tag}`);
});

client.on(Events.InteractionCreate, async (interaction) => {
  if (!interaction.isChatInputCommand()) return;

  const command = commands.get(interaction.commandName);
  if (!command) return;

  try {
    await command.execute(interaction as ChatInputCommandInteraction);
  } catch (error) {
    console.error(
      `Erreur lors de l'exécution de /${interaction.commandName} :`,
      error
    );
    const reply = {
      content: "Tchepo a planté. Même lui a ses limites.",
      ephemeral: true,
    };
    if (interaction.replied || interaction.deferred) {
      await interaction.followUp(reply).catch(() => {});
    } else {
      await interaction.reply(reply).catch(() => {});
    }
  }
});

client.on(Events.VoiceStateUpdate, (oldState, newState) =>
  voiceStateUpdate.execute(oldState, newState)
);

client.on(Events.MessageCreate, (message) => messageCreate.execute(message));

client.on(Events.GuildCreate, (guild) => guildCreate.execute(guild));

client.login(config.token);
