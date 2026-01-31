# 🚀 Guide de Démarrage Rapide

## Pour les Utilisateurs

### Installation en 3 étapes

1. **Télécharger le plugin**
   - Téléchargez `com.desstroct.steelseries-gg.streamDeckPlugin`

2. **Installer**
   - Double-cliquez sur le fichier téléchargé
   - Acceptez l'installation dans Stream Deck

3. **Utiliser**
   - Glissez-déposez une action sur votre Stream Deck
   - Configurez selon vos besoins
   - Profitez !

### Première Configuration

#### Action recommandée pour débuter : Volume Control

1. **Ajouter l'action**
   - Cherchez "Steelseries GG" dans la liste des actions
   - Glissez "Volume Control" sur un bouton

2. **Configurer**
   ```
   Device : Game
   Mode   : Classic
   Action : Increase
   Step   : 5%
   ```

3. **Tester**
   - Appuyez sur le bouton
   - Le volume Game devrait augmenter de 5%

#### Configuration ChatMix (Stream Deck+)

1. **Ajouter sur un encodeur**
   - Glissez "ChatMix Control" sur un dial

2. **Utiliser**
   - **Tourner** : Ajuster balance Game/Chat
   - **Appuyer** : Reset au centre
   - **Toucher** : Voir la balance actuelle

---

## Pour les Développeurs

### Setup en 5 minutes

```powershell
# 1. Cloner/Télécharger le projet
cd C:\Users\votreNom\steelseries-gg

# 2. Installer les dépendances
npm install

# 3. Compiler
npm run build

# 4. Installer le plugin
.\dev.ps1 -All

# 5. Vérifier dans Stream Deck
# Le plugin devrait apparaître dans la liste des actions
```

### Workflow de Développement

#### Watch Mode (Recommandé)
```powershell
# Terminal 1 : Auto-build
npm run watch

# Terminal 2 : Après chaque modif
.\dev.ps1 -Restart
```

#### Build + Restart
```powershell
.\dev.ps1 -All
```

#### Debug
```powershell
# Voir les logs
Get-Content "$env:APPDATA\Elgato\StreamDeck\logs\*.log" -Tail 50 -Wait
```

### Structure des Fichiers Clés

```
📦 Projet
├── 📁 src/
│   ├── 📁 actions/        ← Créer une nouvelle action ici
│   ├── 📁 api/            ← Modifier l'API Steelseries
│   └── 📁 utils/          ← Utilitaires partagés
│
├── 📁 com.desstroct.steelseries-gg.sdPlugin/
│   ├── 📁 ui/             ← Property Inspectors (HTML)
│   ├── 📄 manifest.json   ← Ajouter nouvelle action ici
│   └── 📁 bin/            ← Code compilé (auto-généré)
│
└── 📄 src/plugin.ts       ← Enregistrer nouvelle action ici
```

### Créer une Nouvelle Action

#### 1. Créer le fichier TypeScript
```typescript
// src/actions/ma-nouvelle-action.ts
import { action, KeyDownEvent, SingletonAction } from "@elgato/streamdeck";

@action({ UUID: "com.desstroct.steelseries-gg.mon-action" })
export class MaNouvelleAction extends SingletonAction {
    override async onKeyDown(ev: KeyDownEvent): Promise<void> {
        // Votre logique ici
        await ev.action.showOk();
    }
}
```

#### 2. Enregistrer dans plugin.ts
```typescript
// src/plugin.ts
import { MaNouvelleAction } from "./actions/ma-nouvelle-action";

streamDeck.actions.registerAction(new MaNouvelleAction());
```

#### 3. Ajouter dans manifest.json
```json
{
  "Name": "Ma Nouvelle Action",
  "UUID": "com.desstroct.steelseries-gg.mon-action",
  "Icon": "imgs/actions/counter/icon",
  "Tooltip": "Description de l'action",
  "Controllers": ["Keypad"],
  "States": [{ "Image": "imgs/actions/counter/key" }]
}
```

#### 4. Compiler et tester
```powershell
.\dev.ps1 -All
```

### Commandes Utiles

```powershell
# Build
npm run build              # Compilation unique
npm run watch              # Auto-compilation

# Plugin Management
.\dev.ps1 -Build          # Compiler
.\dev.ps1 -Restart        # Redémarrer plugin
.\dev.ps1 -All            # Build + Restart
.\dev.ps1 -Clean          # Nettoyer

# Stream Deck CLI
streamdeck list           # Lister plugins installés
streamdeck restart <uuid> # Redémarrer un plugin
streamdeck stop <uuid>    # Arrêter un plugin
```

### Logs et Debugging

#### Voir les logs en temps réel
```powershell
Get-Content "$env:APPDATA\Elgato\StreamDeck\logs\*.log" -Tail 50 -Wait
```

#### Trouver votre plugin dans les logs
```powershell
Get-Content "$env:APPDATA\Elgato\StreamDeck\logs\*.log" | Select-String "steelseries"
```

#### Activer le mode debug
Le plugin est déjà en mode trace. Tous les événements sont loggés.

### Résolution de Problèmes

#### Le plugin ne compile pas
```powershell
# Nettoyer et réinstaller
.\dev.ps1 -Clean
npm install
npm run build
```

#### Le plugin n'apparaît pas dans Stream Deck
```powershell
# Vérifier l'installation
streamdeck list

# Redémarrer Stream Deck
# Fermer complètement Stream Deck puis relancer
```

#### Les changements ne s'appliquent pas
```powershell
# Build + Restart obligatoire
.\dev.ps1 -All
```

#### Erreur de connexion Sonar
1. Vérifier que SteelSeries GG est lancé
2. Vérifier que Sonar est activé dans GG
3. Regarder les logs : `Get-Content "$env:APPDATA\Elgato\StreamDeck\logs\*.log" -Tail 50`

---

## 📚 Ressources

### Documentation
- [README.md](README.md) - Documentation complète
- [TODO.md](TODO.md) - Améliorations futures
- [TESTING.md](TESTING.md) - Guide de test
- [SUMMARY.md](SUMMARY.md) - Récapitulatif du projet

### API References
- [Stream Deck SDK](https://docs.elgato.com/sdk)
- [Steelseries Engine API](https://github.com/SteelSeries/gamesense-sdk)

### Outils
- [Node.js](https://nodejs.org/) - Runtime JavaScript
- [TypeScript](https://www.typescriptlang.org/) - Langage
- [Rollup](https://rollupjs.org/) - Bundler

---

## 🎯 Checklist de Démarrage

### Utilisateur
- [ ] Télécharger le plugin
- [ ] Double-cliquer pour installer
- [ ] Ajouter une action sur Stream Deck
- [ ] Configurer l'action
- [ ] Tester

### Développeur
- [ ] Cloner le projet
- [ ] `npm install`
- [ ] `npm run build`
- [ ] `.\dev.ps1 -All`
- [ ] Vérifier dans Stream Deck
- [ ] Lire la documentation
- [ ] Consulter le code existant
- [ ] Créer sa première action

---

**Besoin d'aide ?**
- Consulter [README.md](README.md) pour plus de détails
- Vérifier [TESTING.md](TESTING.md) pour les tests
- Voir [TODO.md](TODO.md) pour les fonctionnalités à venir
