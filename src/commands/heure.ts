import {
  ChatInputCommandInteraction,
  GuildMember,
  PermissionFlagsBits,
  SlashCommandBuilder,
  VoiceChannel,
} from "discord.js";
import type { BotCommand } from "../types/index.js";
import { getGuildConfig } from "../types/index.js";

const command: BotCommand = {
  data: new SlashCommandBuilder()
    .setName("heure")
    .setDescription(
      "Envoie un MP pour prévenir que c'est l'heure de rejoindre le salon."
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
    .addUserOption((opt) =>
      opt
        .setName("cible")
        .setDescription("La personne à prévenir (vide = tout le monde en vocal).")
        .setRequired(false)
    ),

  async execute(interaction: ChatInputCommandInteraction): Promise<void> {
    await interaction.deferReply({ ephemeral: true });

    const guild = interaction.guild!;
    const guildConf = getGuildConfig(guild.id);
    if (!guildConf) {
      await interaction.editReply("Ce serveur n'est pas configuré.");
      return;
    }

    const shadowChannel = guild.channels.cache.get(guildConf.shadowVcId) as VoiceChannel | undefined;
    if (!shadowChannel || !shadowChannel.isVoiceBased()) {
      await interaction.editReply("Le salon fantôme est introuvable.");
      return;
    }

    const invite = await shadowChannel.createInvite({
      maxAge: 3600,
      maxUses: 0,
      unique: true,
      reason: `Invitation /heure par ${interaction.user.tag}`,
    });

    const singleTarget = interaction.options.getMember("cible") as GuildMember | null;
    const targets: GuildMember[] = [];

    if (singleTarget) {
      targets.push(singleTarget);
    } else {
      const voiceMembers = guild.voiceStates.cache
        .filter((vs) => vs.channelId && vs.channelId !== guildConf.shadowVcId && !vs.member?.user.bot)
        .map((vs) => vs.member!)
        .filter(Boolean);
      targets.push(...voiceMembers);
    }

    if (targets.length === 0) {
      await interaction.editReply(
        singleTarget
          ? "Ce membre est introuvable."
          : "Personne n'est en vocal en ce moment."
      );
      return;
    }

    let sent = 0;
    let failed = 0;

    for (const member of targets) {
      try {
        await member.send(
          `**Il est l'heure.** 🌙\n\nRejoins maintenant : ${invite.url}`
        );
        sent++;
      } catch {
        failed++;
      }
    }

    await interaction.editReply(
      `MP envoyé à **${sent}** personne(s).` +
        (failed > 0 ? ` ${failed} échec(s) (MP fermés).` : "")
    );
  },
};

export default command;
