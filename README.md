# Steelseries GG Plugin pour Stream Deck

Plugin Stream Deck complet pour contrôler Steelseries GG (Sonar) directement depuis votre Stream Deck.

## 📋 Prérequis

- **Stream Deck** : Version 6.9 ou supérieure
- **Steelseries GG** : Installé et en cours d'exécution
- **Windows 10+** ou **macOS 12+**
- **Node.js 20+** (pour le développement uniquement)

## 🚀 Installation

1. Téléchargez le fichier `com.desstroct.steelseries-gg.streamDeckPlugin`
2. Double-cliquez sur le fichier pour l'installer dans Stream Deck
3. Assurez-vous que Steelseries GG est en cours d'exécution

## ✨ Fonctionnalités

### 🎚️ Volume Control
Contrôlez le volume de n'importe quel canal audio Sonar (Game, Chat, Media, Aux, Master)

**Paramètres :**
- Device : Game, Chat, Media, Aux, Master
- Mode : Classic ou Streamer
- Slider : Streaming, Monitoring, Input (mode Streamer uniquement)
- Action : Augmenter ou Diminuer
- Step : Incrément du volume (1%, 5%, 10%, etc.)

**Stream Deck+ (Encodeur) :**
- **Rotation** : Ajuster le volume
- **Appui** : Mute/Unmute
- **Touch** : Afficher le volume actuel

### 🔇 Mute Toggle
Active/désactive rapidement le mute d'un canal

**Paramètres :**
- Device : Game, Chat, Media, Aux, Master
- Mode : Classic ou Streamer
- Slider : Streaming, Monitoring, Input

**Indication visuelle :**
- État 0 : Non muté (volume normal)
- État 1 : Muté (🔇 affiché)

### 🎮 ChatMix Control
Contrôlez la balance Game/Chat (ChatMix)

**Paramètres :**
- Action : Game +, Chat +, ou Reset
- Step : Incrément de l'ajustement

**Stream Deck+ (Encodeur) :**
- **Rotation** : Ajuster la balance (-100% Game → +100% Chat)
- **Appui** : Réinitialiser au centre (50/50)
- **Touch** : Afficher la balance actuelle avec barre de progression

### 🔀 Mode Toggle
Basculer entre les modes Classic et Streamer

**Paramètres :**
- Target Mode : Toggle (alterner), Force Classic, ou Force Streamer

**Indication visuelle :**
- Classic : 🎮
- Streamer : 📡

### ⚙️ Config Switcher
Changement rapide entre vos configurations audio Sonar

**Modes :**
- **Cycle** : Chaque appui passe à la configuration suivante
- **Specific** : Toujours basculer vers une configuration spécifique

**Paramètres :**
- Mode : Cycle ou Specific
- Config : Sélectionnez la configuration cible (mode Specific)

### 📹 Instant Clip
Capturez des moments avec Steelseries Moments

**Types de Clip :**
- **Instant Clip** : Sauvegarde automatique des derniers moments
- **Timeline Marker** : Ajoute un marqueur sur la timeline de recording

**Paramètres :**
- Clip Type : Instant ou Marker
- Event Name : Nom de l'événement (ex: "StreamDeck_Clip")
- Marker Icon : ⭐ Star, 💀 Kill, ☠️ Death, 🎯 Headshot, 🏆 Win, 📌 Default
- Game Name : Nom du jeu (optionnel, par défaut "STREAMDECK")

## 🔧 Développement

### Structure du Projet

```
steelseries-gg/
├── src/
│   ├── api/
│   │   └── steelseries-api.ts       # Client API Sonar/GameSense
│   ├── actions/
│   │   ├── volume-control.ts         # Contrôle de volume
│   │   ├── mute-toggle.ts            # Mute/Unmute
│   │   ├── chatmix-control.ts        # Balance ChatMix
│   │   ├── mode-toggle.ts            # Changement de mode
│   │   ├── config-switcher.ts        # Changement de config
│   │   └── instant-clip.ts           # Capture Moments
│   ├── utils/
│   │   ├── api-manager.ts            # Gestionnaire singleton API
│   │   └── state-monitor.ts          # Monitoring temps réel
│   └── plugin.ts                      # Point d'entrée
├── com.desstroct.steelseries-gg.sdPlugin/
│   ├── ui/                            # Property Inspectors
│   ├── imgs/                          # Images et icônes
│   ├── manifest.json                  # Définition du plugin
│   └── bin/
│       └── plugin.js                  # Code compilé
└── package.json
```

### Commandes

```bash
# Installation des dépendances
npm install

# Compilation
npm run build

# Watch mode (dev)
npm run watch

# Redémarrage du plugin
streamdeck restart com.desstroct.steelseries-gg
```

### API Steelseries

Le plugin utilise les API suivantes :

#### Sonar API (HTTPS, port dynamique)
- **Découverte** : `%PROGRAMDATA%\SteelSeries\SteelSeries Engine 3\coreProps.json`
- **Endpoints** :
  - `/mode/` : GET/POST pour le mode Classic/Streamer
  - `/volumeSettings/` : GET/POST pour les volumes
  - `/chatMix` : GET/POST pour le ChatMix
  - `/configs` : GET pour la liste des configs
  - `/configs/{id}/set` : POST pour changer de config

#### GameSense API (HTTP, port dynamique)
- **Découverte** : Même fichier coreProps.json
- **Endpoints** :
  - `/autoclip` : POST pour créer un clip instantané
  - `/game_event` : POST pour ajouter des marqueurs timeline

### Gestion des Erreurs

Le plugin inclut :
- **Retry automatique** : 3 tentatives avec délai de 2s
- **Reconnexion** : Détection de déconnexion et reconnexion automatique
- **Logging** : Tous les événements sont loggés dans Stream Deck
- **Feedback visuel** : ✓ succès, ✗ erreur sur chaque action

## 📝 Notes Techniques

### Certificats SSL
L'API Sonar utilise des certificats auto-signés. Le plugin désactive la vérification SSL (`rejectUnauthorized: false`) pour se connecter.

### Ports Dynamiques
Les ports Sonar et GameSense changent à chaque démarrage de SteelSeries GG. Le plugin lit `coreProps.json` pour découvrir les ports actuels.

### Stream Deck+
Les actions Volume Control et ChatMix supportent les encodeurs (dials) du Stream Deck+ avec :
- Layout `$X1` : LCD + bouton rotatif
- Événements : Rotate, Push, Touch
- Feedback LCD avec `setFeedback()`

### State Monitor
Un système de polling optionnel (2 secondes) peut être activé pour maintenir les affichages à jour même quand ils sont modifiés depuis d'autres sources.

## 🐛 Dépannage

**Le plugin ne se connecte pas :**
1. Vérifiez que SteelSeries GG est bien lancé
2. Vérifiez que Sonar est activé dans GG
3. Consultez les logs Stream Deck (`%APPDATA%\Elgato\StreamDeck\logs\`)

**Les volumes ne changent pas :**
1. Assurez-vous d'avoir sélectionné le bon mode (Classic/Streamer)
2. Vérifiez le bon slider en mode Streamer
3. Testez avec l'interface Sonar directement

**Les clips Moments ne fonctionnent pas :**
1. Vérifiez que Moments est activé dans SteelSeries GG
2. Assurez-vous qu'un jeu est en cours (pour GameSense)
3. Consultez les logs pour les erreurs GameSense

## 🤝 Contribution

Contributions bienvenues ! N'hésitez pas à ouvrir des issues ou pull requests.

## 📄 Licence

MIT

## 👤 Auteur

**Desstroct**

---

*Plugin développé avec Stream Deck SDK 2.0 et TypeScript*
