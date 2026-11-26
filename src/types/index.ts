import {
  ChatInputCommandInteraction,
  Client,
  SlashCommandBuilder,
  SlashCommandSubcommandsOnlyBuilder,
  SlashCommandOptionsOnlyBuilder,
} from "discord.js";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";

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

export interface GuildConfig {
  shadowVcId: string;
  fallbackVcId: string;
  affabulateurRoleId: string;
}

export interface BotConfig {
  token: string;
  clientId: string;
}

const guildsJsonPath = resolve(process.cwd(), "guilds.json");
const guilds = new Map<string, GuildConfig>();

function loadGuildsJson(): void {
  if (!existsSync(guildsJsonPath)) return;
  try {
    const raw = JSON.parse(readFileSync(guildsJsonPath, "utf-8"));
    for (const [id, gc] of Object.entries(raw)) {
      const cfg = gc as GuildConfig;
      if (cfg.shadowVcId && cfg.fallbackVcId && cfg.affabulateurRoleId) {
        guilds.set(id, cfg);
      }
    }
  } catch {
    console.error("Impossible de lire guilds.json, fichier ignoré.");
  }
}

function saveGuildsJson(): void {
  const obj: Record<string, GuildConfig> = {};
  for (const [id, gc] of guilds) {
    obj[id] = gc;
  }
  writeFileSync(guildsJsonPath, JSON.stringify(obj, null, 2), "utf-8");
}

export function loadConfig(): BotConfig {
  if (!process.env.DISCORD_TOKEN) throw new Error("Variable d'environnement manquante : DISCORD_TOKEN");
  if (!process.env.CLIENT_ID) throw new Error("Variable d'environnement manquante : CLIENT_ID");

  // Load from .env (legacy support)
  const guildList = process.env.GUILDS?.split(",") ?? [];
  for (const prefix of guildList) {
    const p = prefix.trim();
    const id = process.env[`${p}_GUILD_ID`];
    const shadow = process.env[`${p}_SHADOW_VC_ID`];
    const fallback = process.env[`${p}_FALLBACK_VC_ID`];
    const role = process.env[`${p}_AFFABULATEUR_ROLE_ID`];
    if (id && shadow && fallback && role) {
      guilds.set(id, { shadowVcId: shadow, fallbackVcId: fallback, affabulateurRoleId: role });
    }
  }

  if (process.env.GUILD_ID && !guilds.has(process.env.GUILD_ID)) {
    if (process.env.SHADOW_VC_ID && process.env.FALLBACK_VC_ID && process.env.AFFABULATEUR_ROLE_ID) {
      guilds.set(process.env.GUILD_ID, {
        shadowVcId: process.env.SHADOW_VC_ID,
        fallbackVcId: process.env.FALLBACK_VC_ID,
        affabulateurRoleId: process.env.AFFABULATEUR_ROLE_ID,
      });
    }
  }

  // Load from guilds.json (overrides .env for same guild)
  loadGuildsJson();

  return {
    token: process.env.DISCORD_TOKEN!,
    clientId: process.env.CLIENT_ID!,
  };
}

export function getGuildConfig(guildId: string): GuildConfig | undefined {
  return guilds.get(guildId);
}

export function setGuildConfig(guildId: string, config: GuildConfig): void {
  guilds.set(guildId, config);
  saveGuildsJson();
}

export function getAllGuildIds(): string[] {
  return [...guilds.keys()];
}
