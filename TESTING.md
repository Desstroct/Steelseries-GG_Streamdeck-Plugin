# 🧪 Guide de Test du Plugin

## Préparation

### 1. Prérequis
- [ ] SteelSeries GG installé et en cours d'exécution
- [ ] Stream Deck connecté et logiciel lancé
- [ ] Plugin compilé (`npm run build`)

### 2. Installation
```powershell
# Copier le dossier du plugin
Copy-Item "com.desstroct.steelseries-gg.sdPlugin" -Destination "$env:APPDATA\Elgato\StreamDeck\Plugins\" -Recurse -Force

# Ou double-cliquer sur le fichier .streamDeckPlugin si vous l'avez créé
```

### 3. Redémarrage
```powershell
# Utiliser le script de dev
.\dev.ps1 -Restart

# Ou manuellement
streamdeck restart com.desstroct.steelseries-gg
```

## Tests Unitaires

### 🎚️ Test 1 : Volume Control

#### Configuration
1. Glisser l'action "Volume Control" sur un bouton
2. Configurer :
   - Device: Game
   - Mode: Classic
   - Action: Increase
   - Step: 5%

#### Tests
- [ ] **T1.1** : Appuyer sur le bouton → Volume augmente de 5%
- [ ] **T1.2** : Changer Action en "Decrease" → Volume diminue de 5%
- [ ] **T1.3** : Vérifier que le volume maximum (100%) ne peut être dépassé
- [ ] **T1.4** : Vérifier que le volume minimum (0%) ne peut être dépassé
- [ ] **T1.5** : Changer de device (Chat) → Contrôle le bon canal
- [ ] **T1.6** : Passer en mode Streamer → Contrôle les sliders Streamer

#### Tests Encodeur (Stream Deck+ uniquement)
- [ ] **T1.7** : Tourner à droite → Volume augmente progressivement
- [ ] **T1.8** : Tourner à gauche → Volume diminue progressivement
- [ ] **T1.9** : Appuyer sur l'encodeur → Mute/Unmute
- [ ] **T1.10** : Toucher l'encodeur → Affichage du volume actuel

### 🔇 Test 2 : Mute Toggle

#### Configuration
1. Glisser "Mute Toggle" sur un bouton
2. Configurer :
   - Device: Chat
   - Mode: Classic

#### Tests
- [ ] **T2.1** : État initial non muté → Affichage normal
- [ ] **T2.2** : Appuyer une fois → Canal muté, icône change
- [ ] **T2.3** : Appuyer à nouveau → Canal démuté, icône revient
- [ ] **T2.4** : Muter dans Sonar directement → État se synchronise sur Stream Deck
- [ ] **T2.5** : Changer de device → Contrôle le bon canal

### 🎮 Test 3 : ChatMix Control

#### Configuration (Bouton)
1. Glisser "ChatMix Control" sur un bouton
2. Configurer :
   - Action: Game +
   - Step: 10%

#### Tests Bouton
- [ ] **T3.1** : Appuyer → Balance penche vers Game
- [ ] **T3.2** : Changer en "Chat +" → Balance penche vers Chat
- [ ] **T3.3** : Action "Reset" → Balance revient à 50/50

#### Tests Encodeur (Stream Deck+ uniquement)
- [ ] **T3.4** : Tourner à droite → Balance vers Chat
- [ ] **T3.5** : Tourner à gauche → Balance vers Game
- [ ] **T3.6** : Appuyer → Reset au centre
- [ ] **T3.7** : Toucher → Affichage barre de progression
- [ ] **T3.8** : Vérifier affichage LCD avec █ et ░

### 🔀 Test 4 : Mode Toggle

#### Configuration
1. Glisser "Mode Toggle" sur un bouton
2. Configurer :
   - Target Mode: Toggle

#### Tests
- [ ] **T4.1** : Mode initial Classic → Affichage 🎮
- [ ] **T4.2** : Appuyer → Passe en Streamer, affichage 📡
- [ ] **T4.3** : Appuyer à nouveau → Retour en Classic
- [ ] **T4.4** : Configurer "Force Classic" → Toujours Classic même si déjà en Classic
- [ ] **T4.5** : Configurer "Force Streamer" → Toujours Streamer
- [ ] **T4.6** : Changer mode dans Sonar → Affichage se met à jour

### ⚙️ Test 5 : Config Switcher

#### Préparation
1. Créer au moins 3 configurations dans Sonar :
   - "Gaming"
   - "Streaming"
   - "Music"

#### Configuration (Cycle Mode)
1. Glisser "Config Switcher" sur un bouton
2. Configurer :
   - Mode: Cycle

#### Tests Cycle
- [ ] **T5.1** : Config actuelle "Gaming" → Affichage "Gaming"
- [ ] **T5.2** : Appuyer → Passe à "Streaming"
- [ ] **T5.3** : Appuyer → Passe à "Music"
- [ ] **T5.4** : Appuyer → Retour à "Gaming" (cycle complet)

#### Configuration (Specific Mode)
1. Configurer :
   - Mode: Specific
   - Config: Music

#### Tests Specific
- [ ] **T5.5** : Config actuelle "Gaming", appuyer → Passe à "Music"
- [ ] **T5.6** : Config actuelle "Music", appuyer → Reste en "Music"
- [ ] **T5.7** : Vérifier que le nom de config s'affiche

### 📹 Test 6 : Instant Clip

#### Configuration (Instant Clip)
1. Glisser "Instant Clip" sur un bouton
2. Configurer :
   - Clip Type: Instant
   - Event Name: "Test_StreamDeck"

#### Tests Instant
- [ ] **T6.1** : Lancer un jeu supporté par GameSense
- [ ] **T6.2** : Appuyer sur le bouton → Clip créé
- [ ] **T6.3** : Vérifier dans Moments que le clip existe
- [ ] **T6.4** : Vérifier le nom de l'événement dans Moments

#### Configuration (Timeline Marker)
1. Configurer :
   - Clip Type: Marker
   - Event Name: "Highlight"
   - Icon: STAR

#### Tests Marker
- [ ] **T6.5** : Recording en cours dans Moments
- [ ] **T6.6** : Appuyer → Marqueur ajouté
- [ ] **T6.7** : Vérifier dans timeline Moments
- [ ] **T6.8** : Tester différentes icônes (KILL, DEATH, etc.)

## Tests d'Intégration

### 🔗 Test 7 : Scénarios Multi-Actions

#### Scénario Streaming
1. Placer 5 boutons :
   - Volume Control (Game) - Increase
   - Volume Control (Chat) - Decrease
   - ChatMix Control - Balance
   - Mode Toggle - Streamer
   - Config Switcher - "Streaming"

#### Tests
- [ ] **T7.1** : Basculer en mode Streamer
- [ ] **T7.2** : Charger config "Streaming"
- [ ] **T7.3** : Ajuster volume Game
- [ ] **T7.4** : Ajuster balance ChatMix
- [ ] **T7.5** : Toutes les actions fonctionnent ensemble

### 🔄 Test 8 : Reconnexion

#### Tests
- [ ] **T8.1** : Plugin connecté, fermer Sonar → Erreur visible
- [ ] **T8.2** : Relancer Sonar → Reconnexion automatique (3 tentatives)
- [ ] **T8.3** : Vérifier dans logs les tentatives de reconnexion
- [ ] **T8.4** : Actions fonctionnent après reconnexion

### ⚡ Test 9 : Performance

#### Tests
- [ ] **T9.1** : Appuyer rapidement 10 fois sur Volume Control → Toutes les actions passent
- [ ] **T9.2** : Tourner l'encodeur rapidement → Pas de lag
- [ ] **T9.3** : 10 actions différentes sur le Stream Deck → Toutes fonctionnent
- [ ] **T9.4** : Monitoring CPU → Pas de pic de consommation

## Tests d'Erreurs

### ❌ Test 10 : Gestion d'Erreurs

#### Tests
- [ ] **T10.1** : Sonar non lancé, appuyer sur bouton → Feedback d'erreur (✗)
- [ ] **T10.2** : Configuration invalide (device inexistant) → Erreur gracieuse
- [ ] **T10.3** : Port Sonar changé → Redécouverte automatique
- [ ] **T10.4** : Pas de configs disponibles → Message approprié

## Tests de Logs

### 📝 Test 11 : Logging

#### Localisation des logs
```
%APPDATA%\Elgato\StreamDeck\logs\
```

#### Tests
- [ ] **T11.1** : Lancer plugin → "State monitoring started" visible
- [ ] **T11.2** : Connexion réussie → "Successfully connected to Steelseries Sonar"
- [ ] **T11.3** : Erreur de connexion → Messages d'erreur détaillés
- [ ] **T11.4** : Actions → Logs de chaque action exécutée

## Checklist Finale

### ✅ Fonctionnalités
- [ ] Toutes les 7 actions fonctionnent
- [ ] Support encodeur Stream Deck+ OK
- [ ] Property Inspectors s'ouvrent correctement
- [ ] Paramètres se sauvegardent
- [ ] Feedback visuel (✓/✗) fonctionne

### ✅ Robustesse
- [ ] Gestion d'erreurs correcte
- [ ] Reconnexion automatique fonctionne
- [ ] Pas de crash même avec actions rapides
- [ ] Logs propres et informatifs

### ✅ Performance
- [ ] Latence < 100ms pour les actions
- [ ] Pas de lag sur les encodeurs
- [ ] CPU usage raisonnable (<5%)
- [ ] Mémoire stable (pas de leak)

## Rapport de Bugs

Si vous trouvez des bugs, notez :
1. **Action concernée**
2. **Configuration utilisée**
3. **Comportement attendu**
4. **Comportement observé**
5. **Logs pertinents**
6. **Étapes pour reproduire**

## Tests Optionnels (Si disponible)

### macOS
- [ ] Installation sur macOS
- [ ] Chemins de fichiers corrects
- [ ] Toutes les actions fonctionnent

### Autres Stream Deck
- [ ] Stream Deck Mini
- [ ] Stream Deck XL
- [ ] Stream Deck Mobile

---

**Note** : Cocher chaque test au fur et à mesure. En cas d'échec, noter les détails pour correction.
