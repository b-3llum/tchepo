import {
  ChannelType,
  ChatInputCommandInteraction,
  PermissionFlagsBits,
  SlashCommandBuilder,
} from "discord.js";
import type { BotCommand } from "../types/index.js";
import { getGuildConfig, setGuildConfig } from "../types/index.js";

const command: BotCommand = {
  data: new SlashCommandBuilder()
    .setName("setup")
    .setDescription(
      "Installe Tchepo sur ce serveur : crée les salons et le rôle automatiquement."
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

  async execute(interaction: ChatInputCommandInteraction): Promise<void> {
    await interaction.deferReply({ ephemeral: true });

    const guild = interaction.guild!;

    if (getGuildConfig(guild.id)) {
      await interaction.editReply(
        "Tchepo est déjà configuré sur ce serveur. Tout est en place."
      );
      return;
    }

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
        reason: "Tchepo setup : salon fantôme",
      });

      const fallbackVc = await guild.channels.create({
        name: "fantomezer",
        type: ChannelType.GuildVoice,
        reason: "Tchepo setup : salon de repli",
      });

      const role = await guild.roles.create({
        name: "L'Affabulateur",
        color: 0xe74c3c,
        reason: "Tchepo setup : rôle de la honte",
      });

      setGuildConfig(guild.id, {
        shadowVcId: shadowVc.id,
        fallbackVcId: fallbackVc.id,
        affabulateurRoleId: role.id,
      });

      await interaction.editReply(
        `Tchepo est installé.\n` +
          `Salon fantôme : **${shadowVc.name}** (caché)\n` +
          `Salon de repli : **${fallbackVc.name}**\n` +
          `Rôle : **${role.name}**\n\n` +
          `Toutes les commandes sont prêtes.`
      );
    } catch (error) {
      console.error(`Échec du setup sur ${guild.name} :`, error);
      await interaction.editReply(
        "Échec de l'installation. Vérifie que Tchepo a les permissions de créer des salons et des rôles."
      );
    }
  },
};

export default command;
