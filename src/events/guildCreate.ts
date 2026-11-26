import {
  ChannelType,
  Guild,
  PermissionFlagsBits,
  TextChannel,
} from "discord.js";
import { getGuildConfig, setGuildConfig } from "../types/index.js";
import { registerCommandsToGuild } from "../register-commands.js";

export default {
  name: "guildCreate",

  async execute(guild: Guild): Promise<void> {
    console.log(`Tchepo a rejoint : ${guild.name} (${guild.id})`);

    const token = process.env.DISCORD_TOKEN!;
    const clientId = process.env.CLIENT_ID!;

    try {
      await registerCommandsToGuild(token, clientId, guild.id);
      console.log(`Commandes enregistrées sur ${guild.name}.`);
    } catch (error) {
      console.error(`Échec de l'enregistrement des commandes sur ${guild.name} :`, error);
    }

    if (getGuildConfig(guild.id)) return;

    try {
      const shadowVc = await guild.channels.create({
        name: "OUI fesses",
        type: ChannelType.GuildVoice,
        permissionOverwrites: [
          {
            id: guild.id,
            deny: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.Connect],
          },
        ],
        reason: "Tchepo auto-setup : salon fantôme",
      });

      const fallbackVc = await guild.channels.create({
        name: "fantomezer",
        type: ChannelType.GuildVoice,
        reason: "Tchepo auto-setup : salon de repli",
      });

      const role = await guild.roles.create({
        name: "L'Affabulateur",
        color: 0xe74c3c,
        reason: "Tchepo auto-setup : rôle de la honte",
      });

      setGuildConfig(guild.id, {
        shadowVcId: shadowVc.id,
        fallbackVcId: fallbackVc.id,
        affabulateurRoleId: role.id,
      });

      const systemChannel =
        guild.systemChannel ??
        (guild.channels.cache.find(
          (ch) => ch.type === ChannelType.GuildText
        ) as TextChannel | undefined);

      if (systemChannel) {
        await systemChannel.send(
          `**Tchepo est arrivé.** 🌙\n\n` +
            `Salon fantôme **${shadowVc.name}** créé (invisible).\n` +
            `Salon de repli **${fallbackVc.name}** créé.\n` +
            `Rôle **${role.name}** créé.\n\n` +
            `Toutes les commandes sont prêtes : \`/ghost\`, \`/blackout\`, \`/affabulateur\`, \`/proces\`, \`/heure\`.\n` +
            `Un admin peut relancer \`/setup\` si besoin.`
        );
      }

      console.log(`Auto-setup terminé sur ${guild.name}.`);
    } catch (error) {
      console.error(`Échec de l'auto-setup sur ${guild.name} :`, error);
    }
  },
};
