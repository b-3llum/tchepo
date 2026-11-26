import {
  ChatInputCommandInteraction,
  Client,
  SlashCommandBuilder,
  SlashCommandSubcommandsOnlyBuilder,
  SlashCommandOptionsOnlyBuilder,
} from "discord.js";

export interface BotCommand {
  data:
    | SlashCommandBuilder
    | SlashCommandSubcommandsOnlyBuilder
    | SlashCommandOptionsOnlyBuilder;
  execute: (interaction: ChatInputCommandInteraction) => Promise<void>;
}

export interface BotEvent {
  name: string;
  once?: boolean;
  execute: (...args: unknown[]) => Promise<void> | void;
}

export interface BotConfig {
  token: string;
  clientId: string;
  guildId: string;
  shadowVcId: string;
  fallbackVcId: string;
  affabulateurRoleId: string;
}

export function loadConfig(): BotConfig {
  const required = [
    "DISCORD_TOKEN",
    "CLIENT_ID",
    "GUILD_ID",
    "SHADOW_VC_ID",
    "FALLBACK_VC_ID",
    "AFFABULATEUR_ROLE_ID",
  ] as const;

  for (const key of required) {
    if (!process.env[key]) {
      throw new Error(`Variable d'environnement manquante : ${key}`);
    }
  }

  return {
    token: process.env.DISCORD_TOKEN!,
    clientId: process.env.CLIENT_ID!,
    guildId: process.env.GUILD_ID!,
    shadowVcId: process.env.SHADOW_VC_ID!,
    fallbackVcId: process.env.FALLBACK_VC_ID!,
    affabulateurRoleId: process.env.AFFABULATEUR_ROLE_ID!,
  };
}
