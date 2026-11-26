import { VoiceState, PermissionsBitField } from "discord.js";

const SHADOW_VC_ID = process.env.SHADOW_VC_ID!;

export default {
  name: "voiceStateUpdate",

  async execute(oldState: VoiceState, newState: VoiceState): Promise<void> {
    const userId = oldState.id;
    const leftShadow =
      oldState.channelId === SHADOW_VC_ID &&
      newState.channelId !== SHADOW_VC_ID;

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
