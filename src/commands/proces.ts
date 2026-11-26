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

const TRIAL_DURATION_MS = 60_000;
const SHAME_DURATION_MS = 5 * 60_000;

const CHARGES: Record<string, { label: string; shame: string; description: string }> = {
  affabulation: {
    label: "Affabulation",
    shame: "Mythomane Certifié",
    description: "L'accusé est soupçonné d'avoir menti de manière éhontée.",
  },
  tchepoya: {
    label: "Tchêpoya",
    shame: "Tchêpeur Officiel",
    description:
      "L'accusé est soupçonné de comportement irresponsable, sans filtre et sans limite.",
  },
  goumin: {
    label: "Goumin",
    shame: "Goumin de 3h du mat",
    description:
      "L'accusé est soupçonné d'être insupportablement amoureux à des heures indues.",
  },
};

const command: BotCommand = {
  data: new SlashCommandBuilder()
    .setName("proces")
    .setDescription(
      "Ouvre un procès officiel contre un membre du serveur."
    )
    .addUserOption((opt) =>
      opt
        .setName("accusé")
        .setDescription("Le membre à juger.")
        .setRequired(true)
    )
    .addStringOption((opt) =>
      opt
        .setName("charge")
        .setDescription("Le chef d'accusation.")
        .setRequired(true)
        .addChoices(
          { name: "Affabulation", value: "affabulation" },
          { name: "Tchêpoya", value: "tchepoya" },
          { name: "Goumin", value: "goumin" }
        )
    ),

  async execute(interaction: ChatInputCommandInteraction): Promise<void> {
    const target = interaction.options.getMember("accusé") as GuildMember | null;
    const chargeKey = interaction.options.getString("charge", true);
    const charge = CHARGES[chargeKey];

    if (!target) {
      await interaction.reply({
        content: "Ce membre est introuvable.",
        ephemeral: true,
      });
      return;
    }

    if (target.user.bot) {
      await interaction.reply({
        content: "Les bots ne passent pas en jugement. Les humains, si.",
        ephemeral: true,
      });
      return;
    }

    const embed = new EmbedBuilder()
      .setTitle(`⚖️ PROCÈS — ${charge.label.toUpperCase()}`)
      .setDescription(
        `**Procureur :** ${interaction.user}\n` +
          `**Accusé :** ${target}\n` +
          `**Chef d'accusation :** ${charge.label}\n\n` +
          `${charge.description}\n\n` +
          `Le jury a **60 secondes** pour rendre son verdict.`
      )
      .setColor(0xffa500)
      .setTimestamp();

    const guiltyBtn = new ButtonBuilder()
      .setCustomId("proces_coupable")
      .setLabel("Coupable")
      .setStyle(ButtonStyle.Danger);

    const innocentBtn = new ButtonBuilder()
      .setCustomId("proces_innocent")
      .setLabel("Innocent")
      .setStyle(ButtonStyle.Success);

    const row = new ActionRowBuilder<ButtonBuilder>().addComponents(
      guiltyBtn,
      innocentBtn
    );

    const reply = await interaction.reply({
      embeds: [embed],
      components: [row],
      fetchReply: true,
    });

    const votesGuilty = new Set<string>();
    const votesInnocent = new Set<string>();

    const collector = reply.createMessageComponentCollector({
      componentType: ComponentType.Button,
      time: TRIAL_DURATION_MS,
    });

    collector.on("collect", async (btnInteraction) => {
      const voterId = btnInteraction.user.id;

      if (votesGuilty.has(voterId) || votesInnocent.has(voterId)) {
        await btnInteraction.reply({
          content:
            "Tu as déjà voté. La justice ne tolère pas les bourrages d'urnes.",
          ephemeral: true,
        });
        return;
      }

      if (btnInteraction.customId === "proces_coupable") {
        votesGuilty.add(voterId);
        await btnInteraction.reply({
          content: "Vote enregistré : **Coupable**.",
          ephemeral: true,
        });
      } else {
        votesInnocent.add(voterId);
        await btnInteraction.reply({
          content: "Vote enregistré : **Innocent**.",
          ephemeral: true,
        });
      }
    });

    collector.on("end", async () => {
      const guilty = votesGuilty.size > votesInnocent.size;
      const totalVotes = votesGuilty.size + votesInnocent.size;

      const verdictEmbed = new EmbedBuilder()
        .setTitle(
          guilty
            ? `🔴 VERDICT : COUPABLE DE ${charge.label.toUpperCase()}`
            : `🟢 VERDICT : INNOCENTÉ`
        )
        .setDescription(
          `**Accusé :** ${target}\n` +
            `**Coupable :** ${votesGuilty.size} vote(s)\n` +
            `**Innocent :** ${votesInnocent.size} vote(s)\n` +
            `**Total :** ${totalVotes} vote(s)\n\n` +
            (guilty
              ? `Le verdict est tombé. **${target.displayName}** est reconnu coupable de **${charge.label}**. La sentence sera exécutée.`
              : totalVotes === 0
                ? `Aucun juré ne s'est présenté. L'accusé est libre par défaut.`
                : `L'accusé est déclaré innocent. Il peut repartir… pour l'instant.`)
        )
        .setColor(guilty ? 0xff0000 : 0x00ff00)
        .setTimestamp();

      const disabledRow = new ActionRowBuilder<ButtonBuilder>().addComponents(
        guiltyBtn.setDisabled(true),
        innocentBtn.setDisabled(true)
      );

      try {
        await reply.edit({
          embeds: [verdictEmbed],
          components: [disabledRow],
        });
      } catch (error) {
        console.error("Échec de la mise à jour du verdict :", error);
      }

      if (!guilty) return;

      const originalNick = target.displayName;
      const shameNick = `[${charge.shame}] ${originalNick}`.slice(0, 32);

      try {
        await target.setNickname(
          shameNick,
          `Procès : reconnu coupable de ${charge.label}`
        );
      } catch (error) {
        console.error(
          `Impossible de renommer ${target.user.tag} (peut-être le propriétaire du serveur) :`,
          error
        );
        try {
          if ("send" in reply.channel) {
            await reply.channel.send(
              `Tchepo n'a pas pu renommer **${target.displayName}** (permissions insuffisantes). ` +
                `La honte est dans le cœur, pas dans le pseudo.`
            );
          }
        } catch {
          // channel send also failed — nothing more to do
        }
        return;
      }

      setTimeout(async () => {
        try {
          const freshMember = await target.guild.members.fetch(target.id);
          if (freshMember.displayName === shameNick) {
            await freshMember.setNickname(
              originalNick === target.user.username ? null : originalNick,
              `Fin de sentence : ${charge.label}`
            );
          }
        } catch (error) {
          console.error(
            `Impossible de restaurer le pseudo de ${target.user.tag} :`,
            error
          );
        }
      }, SHAME_DURATION_MS);
    });
  },
};

export default command;
