# TODO - Améliorations Futures

## 🎨 Interface Utilisateur

- [ ] Créer des icônes personnalisées pour chaque action
  - Volume : 🔊 avec indicateur visuel
  - Mute : 🔇 avec états différenciés
  - ChatMix : 🎮🎧 avec barre de balance
  - Mode : Icônes distinctes Classic/Streamer
  - Config : ⚙️ avec nom de config
  - Clip : 📹 avec état d'enregistrement

- [ ] Améliorer les Property Inspectors
  - Thème sombre amélioré
  - Prévisualisation en temps réel
  - Validation des entrées utilisateur
  - Messages d'erreur contextuels

- [ ] Affichage Stream Deck+ (Encodeurs)
  - Graphiques personnalisés pour les LCD
  - Animations lors des changements
  - Indicateurs visuels de connexion

## 🔧 Fonctionnalités

- [ ] Profils automatiques
  - Changement automatique selon le jeu lancé
  - Intégration GameSense pour détection de jeu
  - Règles personnalisables

- [ ] Macros audio
  - Séquences d'actions multiples
  - Delays configurables
  - Conditions (if/then)

- [ ] Equalizer Control
  - Accès aux presets EQ
  - Création de presets personnalisés
  - Ajustement des bandes depuis Stream Deck

- [ ] Recording Controls
  - Start/Stop recording Moments
  - Affichage du temps d'enregistrement
  - Indicateur d'espace disque

- [ ] Notifications
  - Alertes volume max/min
  - Notification de changement de config
  - Confirmation de clip sauvegardé

## 🚀 Performance

- [ ] Optimisation de la connexion
  - Cache des données API
  - Réduction de la fréquence de polling
  - Connexion WebSocket au lieu de polling HTTP

- [ ] Gestion mémoire
  - Cleanup des timeouts/intervals
  - Déconnexion propre au unload
  - Gestion des ressources encodeurs

## 🔒 Robustesse

- [ ] Tests unitaires
  - Tests des actions individuelles
  - Mock de l'API Steelseries
  - Tests d'intégration Stream Deck SDK

- [ ] Tests d'intégration
  - Scénarios utilisateur complets
  - Tests de reconnexion
  - Tests de stress (actions rapides)

- [ ] Gestion d'erreurs avancée
  - Retry avec backoff exponentiel
  - Queue d'actions en cas de déconnexion
  - Fallback sur dernière valeur connue

- [ ] Logging amélioré
  - Niveaux de log configurables
  - Export de logs pour debug
  - Telemetry anonyme (opt-in)

## 📱 Compatibilité

- [ ] Support macOS
  - Adapter les chemins de fichiers
  - Tester sur différentes versions macOS
  - Gestion des permissions

- [ ] Multi-langues
  - Interface en français/anglais
  - Traduction des messages d'erreur
  - Localisation des Property Inspectors

- [ ] Support des autres modèles Stream Deck
  - Stream Deck Mini
  - Stream Deck XL
  - Stream Deck Mobile
  - Stream Deck Pedal

## 📚 Documentation

- [ ] Guide de démarrage rapide
  - Installation pas à pas
  - Configuration initiale
  - Exemples d'utilisation

- [ ] Vidéos tutoriels
  - Présentation du plugin
  - Configuration avancée
  - Cas d'usage streaming

- [ ] Documentation API
  - JSDoc complet
  - Exemples de code
  - Architecture du plugin

## 🎯 Fonctionnalités Avancées

- [ ] Intégration OBS
  - Synchronisation avec scènes OBS
  - Changement de config selon la scène
  - Contrôle audio OBS + Sonar

- [ ] Support Voicemod
  - Changement de voix
  - Activation/désactivation
  - Synchronisation avec Sonar

- [ ] API publique
  - Webhooks pour événements
  - REST API locale
  - Intégration avec d'autres outils

- [ ] Templates de configuration
  - Presets pour streamers
  - Presets pour gamers
  - Import/Export de configs

## 🔄 Refactoring

- [ ] Séparation des concerns
  - Repository pattern pour l'API
  - Service layer
  - Dependency injection

- [ ] TypeScript strict
  - Activer strict mode
  - Supprimer tous les `any`
  - Type guards avancés

- [ ] Code quality
  - ESLint configuration
  - Prettier integration
  - Pre-commit hooks

## 🌐 Distribution

- [ ] CI/CD
  - GitHub Actions pour build
  - Tests automatiques
  - Release automatique

- [ ] Marketplace Stream Deck
  - Soumission officielle
  - Screenshots et démo
  - Pricing strategy (gratuit pour commencer)

- [ ] Versioning
  - Semantic versioning
  - Changelog automatique
  - Migration des settings entre versions

## 💡 Idées Communautaires

- [ ] Discord Bot integration
  - Notifications dans Discord
  - Contrôle à distance
  - Statistiques d'utilisation

- [ ] Twitch Integration
  - Changement de config selon catégorie stream
  - Alertes audio personnalisées
  - Soundboard integration

- [ ] Analytics
  - Actions les plus utilisées
  - Temps d'utilisation
  - Optimisations suggérées

---

**Note** : Cette liste est évolutive. N'hésitez pas à proposer de nouvelles idées !
