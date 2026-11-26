import {
  ChatInputCommandInteraction,
  PermissionFlagsBits,
  PermissionsBitField,
  SlashCommandBuilder,
  VoiceChannel,
} from "discord.js";
import type { BotCommand } from "../types/index.js";
import { getGuildConfig } from "../types/index.js";

const command: BotCommand = {
  data: new SlashCommandBuilder()
    .setName("blackout")
    .setDescription(
      "Évacuation d'urgence : vide le salon fantôme et supprime toutes les permissions."
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

  async execute(interaction: ChatInputCommandInteraction): Promise<void> {
    await interaction.deferReply({ ephemeral: true });

    const guild = interaction.guild!;
    const guildConf = getGuildConfig(guild.id);
    if (!guildConf) {
      await interaction.editReply("Ce serveur n'est pas configuré.");
      return;
    }
    const shadowChannel = guild.channels.cache.get(guildConf.shadowVcId);

    if (!shadowChannel || !shadowChannel.isVoiceBased()) {
      await interaction.editReply(
        "Le salon fantôme est introuvable ou n'est pas un salon vocal."
      );
      return;
    }

    const voiceChannel = shadowChannel as VoiceChannel;
    let movedCount = 0;
    let scrubCount = 0;

    const membersInChannel = voiceChannel.members.filter(
      (m) => !m.permissions.has(PermissionsBitField.Flags.Administrator)
    );

    const movePromises = membersInChannel.map(async (member) => {
      try {
        await member.voice.setChannel(
          guildConf.fallbackVcId,
          "Blackout : évacuation d'urgence"
        );
        movedCount++;
      } catch (error) {
        console.error(
          `Blackout : impossible de déplacer ${member.user.tag} :`,
          error
        );
      }
    });

    await Promise.allSettled(movePromises);

    const overwrites = voiceChannel.permissionOverwrites.cache.filter(
      (overwrite) => {
        if (overwrite.id === guild.id) return false;

        const member = guild.members.cache.get(overwrite.id);
        if (
          member &&
          member.permissions.has(PermissionsBitField.Flags.Administrator)
        ) {
          return false;
        }

        return true;
      }
    );

    const scrubPromises = overwrites.map(async (overwrite) => {
      try {
        await voiceChannel.permissionOverwrites.delete(
          overwrite.id,
          "Blackout : purge des permissions"
        );
        scrubCount++;
      } catch (error) {
        console.error(
          `Blackout : impossible de supprimer l'overwrite ${overwrite.id} :`,
          error
        );
      }
    });

    await Promise.allSettled(scrubPromises);

    await interaction.editReply(
      `Blackout terminé.\n` +
        `Membres déplacés : **${movedCount}**\n` +
        `Permissions purgées : **${scrubCount}**\n` +
        `Le salon fantôme est maintenant vide et invisible.`
    );
  },
};

export default command;
