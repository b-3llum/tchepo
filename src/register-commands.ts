import { REST, Routes } from "discord.js";
import ghost from "./commands/ghost.js";
import blackout from "./commands/blackout.js";
import affabulateur from "./commands/affabulateur.js";
import proces from "./commands/proces.js";
import heure from "./commands/heure.js";
import setup from "./commands/setup.js";

const commandModules = [ghost, blackout, affabulateur, proces, heure, setup];

export const commandsJson = commandModules.map((cmd) => cmd.data.toJSON());

export async function registerCommandsToGuild(
  token: string,
  clientId: string,
  guildId: string
): Promise<void> {
  const rest = new REST({ version: "10" }).setToken(token);
  await rest.put(Routes.applicationGuildCommands(clientId, guildId), {
    body: commandsJson,
  });
}
