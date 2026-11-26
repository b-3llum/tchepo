import { REST, Routes } from "discord.js";
import dotenv from "dotenv";
import { loadConfig } from "./types/index.js";
import ghost from "./commands/ghost.js";
import blackout from "./commands/blackout.js";
import affabulateur from "./commands/affabulateur.js";
import proces from "./commands/proces.js";

dotenv.config();

const config = loadConfig();

const commands = [ghost, blackout, affabulateur, proces].map((cmd) =>
  cmd.data.toJSON()
);

const rest = new REST({ version: "10" }).setToken(config.token);

(async () => {
  try {
    console.log(
      `Enregistrement de ${commands.length} commande(s) sur la guilde ${config.guildId}…`
    );

    await rest.put(
      Routes.applicationGuildCommands(config.clientId, config.guildId),
      { body: commands }
    );

    console.log("Commandes enregistrées avec succès.");
  } catch (error) {
    console.error("Échec de l'enregistrement des commandes :", error);
    process.exit(1);
  }
})();
