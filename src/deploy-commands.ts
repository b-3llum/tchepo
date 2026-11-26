import dotenv from "dotenv";
import { loadConfig, getAllGuildIds } from "./types/index.js";
import { registerCommandsToGuild } from "./register-commands.js";

dotenv.config();

const config = loadConfig();

(async () => {
  try {
    const guildIds = getAllGuildIds();
    for (const guildId of guildIds) {
      console.log(`Enregistrement des commandes sur la guilde ${guildId}…`);
      await registerCommandsToGuild(config.token, config.clientId, guildId);
      console.log(`Commandes enregistrées sur ${guildId}.`);
    }
    console.log("Toutes les guildes sont à jour.");
  } catch (error) {
    console.error("Échec de l'enregistrement des commandes :", error);
    process.exit(1);
  }
})();
