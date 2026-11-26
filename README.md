<p align="center">
  <img src="assets/tchepo.jpg" alt="Tchepo" width="150" style="border-radius: 50%;" />
</p>

<h1 align="center">Tchepo</h1>

<p align="center">
  Bot Discord nocturne — culture Nouchi, ambiance 3h du mat.
</p>

---

## Commandes

| Commande | Description |
|----------|-------------|
| `/ghost pull <cible>` | Aspire un membre dans le salon fantôme (admin) |
| `/ghost kick <cible>` | Éjecte un membre du salon fantôme (admin) |
| `/blackout` | Évacuation d'urgence : vide le salon fantôme (admin) |
| `/affabulateur <accusé>` | Dénonce un menteur — vote populaire de 60s |
| `/proces <accusé> <charge>` | Procès public — affabulation, tchêpoya ou goumin |
| `/heure [cible]` | Envoie un MP "il est l'heure" avec lien vers le vocal (admin) |
| `/setup` | Installe Tchepo sur un nouveau serveur (admin) |

## Installation

### Prérequis

- Node.js 20+
- Un bot Discord avec les intents : `Guilds`, `GuildVoiceStates`, `GuildMessages`, `MessageContent`, `GuildMembers`

### 1. Cloner et installer

```bash
git clone https://github.com/b-3llum/tchepo.git
cd tchepo
npm install
```

### 2. Configurer

Créer un fichier `.env` :

```env
DISCORD_TOKEN=ton_token
CLIENT_ID=ton_client_id
```

C'est tout. Les salons et rôles sont créés automatiquement quand le bot rejoint un serveur.

### 3. Build et lancer

```bash
npm run build
npm run deploy   # enregistre les commandes slash
npm start
```

### Déploiement serveur (systemd)

```bash
sudo cp tchepo.service /etc/systemd/system/
sudo systemctl enable tchepo
sudo systemctl start tchepo
```

## Fonctionnement

Quand Tchepo rejoint un serveur, il crée automatiquement :
- **OUI fesses** — salon vocal caché (le salon fantôme)
- **fantomezer** — salon vocal de repli
- **L'Affabulateur** — rôle de la honte (rouge)

Les membres avec le rôle L'Affabulateur se font taunter aléatoirement (20% de chance par message).

## Licence

Fais ce que tu veux.
