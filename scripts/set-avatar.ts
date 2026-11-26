import { Client, GatewayIntentBits } from "discord.js";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { homedir } from "node:os";
import dotenv from "dotenv";

dotenv.config();

const token = process.env.DISCORD_TOKEN;
if (!token) {
  console.error("DISCORD_TOKEN manquant dans le fichier .env");
  process.exit(1);
}

const avatarPath = resolve(homedir(), "downloads", "tchepo.jpg");

(async () => {
  try {
    const avatarBuffer = await readFile(avatarPath);
    const base64 = `data:image/jpeg;base64,${avatarBuffer.toString("base64")}`;

    const client = new Client({ intents: [GatewayIntentBits.Guilds] });

    client.once("ready", async (readyClient) => {
      console.log(`Connecté en tant que ${readyClient.user.tag}`);

      try {
        await readyClient.user.setAvatar(base64);
        console.log("Avatar mis à jour avec succès.");
      } catch (error) {
        console.error("Échec de la mise à jour de l'avatar :", error);
      }

      client.destroy();
    });

    await client.login(token);
  } catch (error) {
    console.error(`Impossible de lire ${avatarPath} :`, error);
    process.exit(1);
  }
})();
