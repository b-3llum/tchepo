import { VoiceState, PermissionsBitField } from "discord.js";
import { getGuildConfig } from "../types/index.js";

export default {
  name: "voiceStateUpdate",

  async execute(oldState: VoiceState, newState: VoiceState): Promise<void> {
    const guildConf = getGuildConfig(oldState.guild.id);
    if (!guildConf) return;

    const userId = oldState.id;
    const leftShadow =
      oldState.channelId === guildConf.shadowVcId &&
      newState.channelId !== guildConf.shadowVcId;

    if (!leftShadow) return;

    const channel = oldState.channel;
    if (!channel) return;

    const member = oldState.member;
    if (!member) return;

    if (member.permissions.has(PermissionsBitField.Flags.Administrator)) return;

    try {
      await channel.permissionOverwrites.delete(
        userId,
        "Auto-scrub : utilisateur a quitté le salon fantôme"
      );
    } catch (error) {
      console.error(
        `Échec du scrub des permissions pour ${member.user.tag} :`,
        error
      );
    }
  },
};
