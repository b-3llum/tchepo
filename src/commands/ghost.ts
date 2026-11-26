import {
  ChatInputCommandInteraction,
  GuildMember,
  PermissionFlagsBits,
  PermissionsBitField,
  SlashCommandBuilder,
  VoiceChannel,
} from "discord.js";
import type { BotCommand } from "../types/index.js";
import { getGuildConfig } from "../types/index.js";

const command: BotCommand = {
  data: new SlashCommandBuilder()
    .setName("ghost")
    .setDescription("Opérations fantômes sur le salon secret.")
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
    .addSubcommand((sub) =>
      sub
        .setName("pull")
        .setDescription("Aspire un utilisateur dans le salon fantôme.")
        .addUserOption((opt) =>
          opt
            .setName("cible")
            .setDescription("L'utilisateur à aspirer.")
            .setRequired(true)
        )
    )
    .addSubcommand((sub) =>
      sub
        .setName("kick")
        .setDescription("Éjecte un utilisateur du salon fantôme.")
        .addUserOption((opt) =>
          opt
            .setName("cible")
            .setDescription("L'utilisateur à éjecter.")
            .setRequired(true)
        )
    ),

  async execute(interaction: ChatInputCommandInteraction): Promise<void> {
    const sub = interaction.options.getSubcommand();
    const target = interaction.options.getMember("cible") as GuildMember | null;

    if (!target) {
      await interaction.reply({
        content: "Ce membre est introuvable sur le serveur.",
        ephemeral: true,
      });
      return;
    }

    const guild = interaction.guild!;
    const guildConf = getGuildConfig(guild.id);
    if (!guildConf) {
      await interaction.reply({ content: "Ce serveur n'est pas configuré.", ephemeral: true });
      return;
    }
    const SHADOW_VC_ID = guildConf.shadowVcId;
    const FALLBACK_VC_ID = guildConf.fallbackVcId;

    if (sub === "pull") {
      if (!target.voice.channelId) {
        await interaction.reply({
          content: `**${target.displayName}** n'est dans aucun salon vocal. Impossible de l'aspirer.`,
          ephemeral: true,
        });
        return;
      }

      const shadowChannel = guild.channels.cache.get(SHADOW_VC_ID) as VoiceChannel | undefined;
      if (!shadowChannel || !shadowChannel.isVoiceBased()) {
        await interaction.reply({
          content: "Le salon fantôme est introuvable. Vérifie SHADOW_VC_ID.",
          ephemeral: true,
        });
        return;
      }

      try {
        await shadowChannel.permissionOverwrites.edit(target.id, {
          ViewChannel: true,
          Connect: true,
        });

        await target.voice.setChannel(
          SHADOW_VC_ID,
          `Ghost pull par ${interaction.user.tag}`
        );

        await interaction.reply({
          content: `**${target.displayName}** a été aspiré dans l'ombre. Personne n'a rien vu.`,
          ephemeral: true,
        });
      } catch (error) {
        console.error("Erreur ghost pull :", error);
        await interaction.reply({
          content: `Échec de l'aspiration de **${target.displayName}**. Vérifie les permissions du bot.`,
          ephemeral: true,
        });
      }
    } else if (sub === "kick") {
      if (target.voice.channelId !== SHADOW_VC_ID) {
        await interaction.reply({
          content: `**${target.displayName}** n'est pas dans le salon fantôme.`,
          ephemeral: true,
        });
        return;
      }

      try {
        await target.voice.setChannel(
          FALLBACK_VC_ID,
          `Ghost kick par ${interaction.user.tag}`
        );

        const shadowKick = guild.channels.cache.get(SHADOW_VC_ID) as VoiceChannel | undefined;
        if (shadowKick) {
          await shadowKick.permissionOverwrites.delete(
            target.id,
            "Ghost kick : nettoyage des permissions"
          );
        }

        await interaction.reply({
          content: `**${target.displayName}** a été éjecté du salon fantôme et renvoyé d'où il vient.`,
          ephemeral: true,
        });
      } catch (error) {
        console.error("Erreur ghost kick :", error);
        await interaction.reply({
          content: `Échec de l'éjection de **${target.displayName}**. Vérifie les permissions du bot.`,
          ephemeral: true,
        });
      }
    }
  },
};

export default command;
