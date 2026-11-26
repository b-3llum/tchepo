import { Message } from "discord.js";
import { getGuildConfig } from "../types/index.js";

const TAUNT_CHANCE = 0.2;

const TAUNTS: string[] = [
  "Ah c'est encore toi l'affabulateur ? Chaque mot que tu dis c'est du cinéma mon gars.",
  "Wesh l'affabulateur parle encore. Quelqu'un coupe le micro.",
  "Toi là, même ton bonjour c'est un mensonge.",
  "L'affabulateur a parlé. Personne n'est obligé de le croire hein.",
  "Encore un message de Monsieur Mythomane. On applaudit.",
  "Dêh ! L'affabulateur est de retour. Cache tes histoires.",
  "Toi même tu sais que c'est faux ce que tu viens de taper.",
  "On t'a déjà jugé coupable, et tu continues à parler ? Courage.",
  "Chaque message de toi c'est un épisode de série Netflix. Fiction totale.",
  "Le roi de l'affabulation a encore frappé. Bravo l'artiste.",
  "Wallah tu racontes n'importe quoi et tu assumes même pas.",
  "Quelqu'un peut vérifier si ce que cet affabulateur dit c'est vrai ? Non ? Voilà.",
  "Tchepo te surveille, affabulateur. Chaque mot est noté.",
  "Tu parles beaucoup pour quelqu'un qui dit que des bêtises.",
  "Hé l'affabulateur ! Ta version des faits c'est toujours la plus belle hein.",
];

export default {
  name: "messageCreate",

  async execute(message: Message): Promise<void> {
    if (message.author.bot) return;

    const member = message.member;
    if (!member) return;

    const guildConf = getGuildConfig(message.guildId!);
    if (!guildConf) return;

    if (!member.roles.cache.has(guildConf.affabulateurRoleId)) return;

    if (Math.random() > TAUNT_CHANCE) return;

    const line = TAUNTS[Math.floor(Math.random() * TAUNTS.length)];

    try {
      await message.reply(line);
    } catch (error) {
      console.error(
        `Échec de la provocation passive pour ${member.user.tag} :`,
        error
      );
    }
  },
};
