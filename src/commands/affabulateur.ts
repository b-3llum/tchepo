import {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ChatInputCommandInteraction,
  ComponentType,
  EmbedBuilder,
  GuildMember,
  SlashCommandBuilder,
} from "discord.js";
import type { BotCommand } from "../types/index.js";
import { getGuildConfig } from "../types/index.js";

const VOTE_DURATION_MS = 60_000;

const command: BotCommand = {
  data: new SlashCommandBuilder()
    .setName("affabulateur")
    .setDescription(
      "Dénonce un affabulateur. Le peuple votera."
    )
    .addUserOption((opt) =>
      opt
        .setName("accusé")
        .setDescription("L'affabulateur présumé.")
        .setRequired(true)
    )
    .addStringOption((opt) =>
      opt
        .setName("raison")
        .setDescription("Qu'est-ce qu'il a raconté comme connerie ?")
        .setRequired(false)
    ),

  async execute(interaction: ChatInputCommandInteraction): Promise<void> {
    const guildConf = getGuildConfig(interaction.guildId!);
    if (!guildConf) {
      await interaction.reply({ content: "Ce serveur n'est pas configuré.", ephemeral: true });
      return;
    }
    const target = interaction.options.getMember("accusé") as GuildMember | null;
    const reason =
      interaction.options.getString("raison") ?? "Aucune raison fournie. Le peuple jugera.";

    if (!target) {
      await interaction.reply({
        content: "Ce membre est introuvable.",
        ephemeral: true,
      });
      return;
    }

    if (target.user.bot) {
      await interaction.reply({
        content: "On ne juge pas les machines. Seulement les menteurs.",
        ephemeral: true,
      });
      return;
    }

    const embed = new EmbedBuilder()
      .setTitle("⚖️ ACCUSATION D'AFFABULATION")
      .setDescription(
        `**${interaction.user}** accuse **${target}** d'être un affabulateur.\n\n` +
          `**Motif :** ${reason}\n\n` +
          `Le peuple a **60 secondes** pour voter.\n` +
          `Appuyez sur un bouton ci-dessous.`
      )
      .setColor(0xff4500)
      .setTimestamp();

    const truthBtn = new ButtonBuilder()
      .setCustomId("affab_verite")
      .setLabel("Vérité")
      .setStyle(ButtonStyle.Success);

    const lieBtn = new ButtonBuilder()
      .setCustomId("affab_coupable")
      .setLabel("Pur Affabulateur")
      .setStyle(ButtonStyle.Danger);

    const row = new ActionRowBuilder<ButtonBuilder>().addComponents(
      truthBtn,
      lieBtn
    );

    const reply = await interaction.reply({
      embeds: [embed],
      components: [row],
      fetchReply: true,
    });

    const votesVerite = new Set<string>();
    const votesCoupable = new Set<string>();

    const collector = reply.createMessageComponentCollector({
      componentType: ComponentType.Button,
      time: VOTE_DURATION_MS,
    });

    collector.on("collect", async (btnInteraction) => {
      const voterId = btnInteraction.user.id;

      if (votesVerite.has(voterId) || votesCoupable.has(voterId)) {
        await btnInteraction.reply({
          content: "Tu as déjà voté. Un seul vote par personne, pas de magouille.",
          ephemeral: true,
        });
        return;
      }

      if (btnInteraction.customId === "affab_verite") {
        votesVerite.add(voterId);
        await btnInteraction.reply({
          content: "Vote enregistré : **Vérité**.",
          ephemeral: true,
        });
      } else {
        votesCoupable.add(voterId);
        await btnInteraction.reply({
          content: "Vote enregistré : **Pur Affabulateur**.",
          ephemeral: true,
        });
      }
    });

    collector.on("end", async () => {
      const guilty = votesCoupable.size > votesVerite.size;
      const totalVotes = votesVerite.size + votesCoupable.size;

      const resultEmbed = new EmbedBuilder()
        .setTitle(
          guilty
            ? "🔴 VERDICT : COUPABLE D'AFFABULATION"
            : "🟢 VERDICT : INNOCENTÉ"
        )
        .setDescription(
          `**Accusé :** ${target}\n` +
            `**Vérité :** ${votesVerite.size} vote(s)\n` +
            `**Pur Affabulateur :** ${votesCoupable.size} vote(s)\n` +
            `**Total :** ${totalVotes} vote(s)\n\n` +
            (guilty
              ? `Le peuple a parlé. **${target.displayName}** est officiellement un affabulateur. Le rôle de la honte lui est attribué.`
              : totalVotes === 0
                ? `Personne n'a voté. L'accusé s'en sort par indifférence générale.`
                : `L'accusé est innocenté. Cette fois-ci.`)
        )
        .setColor(guilty ? 0xff0000 : 0x00ff00)
        .setTimestamp();

      const disabledRow = new ActionRowBuilder<ButtonBuilder>().addComponents(
        truthBtn.setDisabled(true),
        lieBtn.setDisabled(true)
      );

      try {
        await reply.edit({
          embeds: [resultEmbed],
          components: [disabledRow],
        });
      } catch (error) {
        console.error("Échec de la mise à jour de l'embed du vote :", error);
      }

      if (guilty) {
        try {
          await target.roles.add(
            guildConf.affabulateurRoleId,
            `Reconnu coupable d'affabulation par vote populaire (accusé par ${interaction.user.tag})`
          );
        } catch (error) {
          console.error(
            `Impossible d'attribuer le rôle Affabulateur à ${target.user.tag} :`,
            error
          );
        }
      }
    });
  },
};

export default command;
