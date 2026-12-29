# CookNote

Application mobile **100 % locale** (aucun serveur, aucun appel réseau) pour les étudiants qui cuisinent avec un petit budget : catalogue de recettes, recettes personnelles, liste de courses et carnet de cuisine avec photos et scan de QR code.

Projet du module *Cross Platform React Native* — binôme **Morched** ([@morchede](https://github.com/morchede)) et **Emna** ([@EmnaaRekiik](https://github.com/EmnaaRekiik)).

## Type de projet : React Native CLI

Le projet est un projet **React Native CLI** (pas Expo), créé avec `npx @react-native-community/cli init`.

Pourquoi : l'application dépend de modules natifs (`react-native-mmkv`, `react-native-vision-camera`, `react-native-quick-crypto`, `react-native-bootsplash`) qui ne fonctionnent pas dans Expo Go, et le CLI donne la main sur le dossier `android/` (icône, permissions, splash, build).

## Navigation : React Navigation

Choix : **React Navigation** (native-stack + bottom-tabs) plutôt qu'Expo Router, qui est lié à Expo.

- Navigateurs **imbriqués** : une pile par onglet (Découvrir → Catégorie → Détail, Mes recettes → Formulaire → Détail, Carnet → Nouvelle entrée → Détail).
- Écran de scan ouvert en **modale** depuis la racine.
- **Typage complet** : un `ParamList` par navigateur, `NavigatorScreenParams` pour l'imbrication et une déclaration globale `RootParamList`. Un nom de route ou un paramètre erroné est une erreur TypeScript (`src/navigation/typeChecks.ts` le démontre).
- **Flux public / privé** : `RootNavigator` ne déclare que les écrans de l'état courant selon `currentUserId`. Connexion et déconnexion basculent sans appel à `navigate`.

## Fonctionnalités

| Zone | Contenu |
|---|---|
| Public | Splash natif pendant la réhydratation, inscription (validation champ par champ, email unique, mot de passe haché), connexion (message générique), session conservée |
| Découvrir | Recette du jour, grille des catégories (2 colonnes), recherche avec debounce (400 ms) sur le titre et les ingrédients, filtres difficulté et durée, états chargement / vide / erreur avec **Réessayer** |
| Détail | Ingrédients recalculés pour 1 à 8 personnes, favori, ajout à la liste de courses |
| Mes recettes | Favoris et recettes créées, formulaire dynamique (ingrédients et étapes), photo caméra ou galerie, suppression avec confirmation |
| Courses | `SectionList` regroupée par recette, cases à cocher, compteur « x / y articles achetés », suppression des cochés, tout vider, **fusion des ingrédients identiques** (bonus) |
| Carnet | Plats réalisés (photo, date, note 1 à 5, commentaire), note moyenne, choix de la recette dans une liste ou par **scan de QR code** `cooknote://recipe/{id}` |
| Profil | Thème clair / sombre, statistiques, « Simuler des erreurs », déconnexion, suppression du compte et de ses données (bonus) |

## Stack

React Native 0.89 · TypeScript strict (`strict`, `noUncheckedIndexedAccess`, aucun `any`) · Zustand 5 (+ `persist`) · MMKV 4 · React Navigation 7 · VisionCamera 5 (photo) + `react-native-vision-camera-barcode-scanner` (QR code) · `react-native-quick-crypto` (hash) · `react-native-image-picker` (galerie) · `@dr.pogodin/react-native-fs` (fichiers) · `react-native-bootsplash` · Jest.

## Architecture

```
src/
├── components/   atoms/ molecules/ organisms/ templates/ (AppLayout)   ← Atomic Design
├── screens/      un écran = une fonctionnalité, jamais d'accès direct au JSON ni à MMKV
├── navigation/   RootNavigator, AuthStack, AppTabs, stacks imbriqués, types.ts
├── repositories/ recipeRepository.ts (seul accès au catalogue, en Promises) + erreurs typées
├── store/        storage.ts (adaptateur MMKV) + un store Zustand par domaine
├── hooks/        useDebounce, useHydrated, useProfileStats, …
├── theme/        palettes clair/sombre, ThemeContext persisté
├── types/        Recipe, Ingredient, Category, Difficulty, User, ShoppingItem, JournalEntry
└── utils/        guards.ts, validators.ts, scaleQuantity.ts, photoStorage.ts, …
assets/data/recipes.json   catalogue (20 recettes, 5 catégories)
```

**Couches** : `écran → store → repository` (données du catalogue) ou `écran → store → persist/MMKV` (données de l'utilisateur). Un écran n'importe jamais `react-native-mmkv` ni `recipes.json` (contrôlé par `scripts/audit.ps1`).

**Stores Zustand** (chacun typé `State` + `Actions`) : `useAuthStore`, `useRecipesStore`, `useFavoritesStore`, `useShoppingStore`, `useJournalStore`, `useSettingsStore`. Les écrans lisent par **sélecteurs** et utilisent `useShallow` quand ils lisent plusieurs valeurs.

**Valeurs dérivées** : compteur d'articles achetés (`selectPurchasedCount`), note moyenne du carnet (`selectAverageRating`), statistiques du profil, catégories du catalogue.

**Données séparées par utilisateur** : favoris, recettes créées, courses et carnet sont des `Record<userId, …>`. Deux comptes sur le même téléphone ne partagent rien.

**Réhydratation** : `useHydrated()` combine `persist.hasHydrated()` et `persist.onFinishHydration()` de chaque store persisté ; le splash n'est masqué qu'ensuite.

**Photos** : copiées dans le dossier documents de l'application (`photoStorage.persistPhoto`) ; seul le **nom de fichier** est stocké, l'URI est reconstruite à l'affichage. L'URI temporaire de la caméra ou de la galerie peut disparaître.

**Mot de passe** : jamais stocké en clair. SHA-256 salé (sel aléatoire de 16 octets par compte) via `react-native-quick-crypto`.

## Installation et lancement

Prérequis : Node 22, npm. Pour compiler l'application, deux possibilités :

**A. Sans installer le SDK Android (GitHub Actions)** — c'est la méthode utilisée par l'équipe.

1. Pousser la branche : le workflow *Android APK* compile un APK **debug** à chaque pull request.
2. Télécharger l'artefact `cooknote-debug-apk` (onglet *Actions*), l'installer sur le téléphone.
3. En développement, lancer Metro sur le PC, téléphone et PC sur le même Wi-Fi :
   ```bash
   npm install
   npx react-native start
   ```
   Dans le menu développeur du téléphone (secousse) → *Dev Settings* → *Debug server host & port* → `IP_DU_PC:8081`, puis *Reload*.

**B. Avec le SDK Android** (JDK 17 + Android SDK, téléphone en débogage USB)

```bash
npm install
npx react-native run-android
```

Un nouveau build n'est nécessaire que lorsqu'une bibliothèque native est ajoutée ou que `android/` change ; le JavaScript se recharge à chaud.

## APK de livraison

Onglet *Actions* → **Android APK (release)** → *Run workflow* (ou pousser un tag `v1.0.0`, l'APK est alors joint à une *Release* GitHub). L'APK **release** embarque le JavaScript : il fonctionne seul, sans Metro. En local : `cd android && ./gradlew assembleRelease` (sortie : `android/app/build/outputs/apk/release/app-release.apk`).

> L'APK est signé avec la clé de debug du modèle React Native : suffisant pour une livraison de cours, pas pour le Play Store.

## Qualité

```bash
npx tsc --noEmit                                           # TypeScript strict
npm test                                                   # Jest : plus de 160 tests (logique, stores, écrans)
powershell -ExecutionPolicy Bypass -File scripts\audit.ps1 # aucun any/fetch, couches respectées
powershell -ExecutionPolicy Bypass -File scripts\check-git.ps1  # historique Git
```

La CI GitHub (`ci.yml`) exécute `tsc` et `npm test` à chaque pull request.

## Captures d'écran

| Découvrir | Détail | Courses |
|---|---|---|
| ![Découvrir](docs/screenshots/discover.png) | ![Détail](docs/screenshots/detail.png) | ![Courses](docs/screenshots/shopping.png) |

| Carnet | Scan QR | Profil (thème sombre) |
|---|---|---|
| ![Carnet](docs/screenshots/journal.png) | ![Scan QR](docs/screenshots/scan.png) | ![Profil](docs/screenshots/profile-dark.png) |

## Répartition des tâches

| | Morched | Emna |
|---|---|---|
| Fondations | TypeScript strict, alias `@/`, arborescence, types, adaptateur MMKV, dev build | Dépendances, thème clair/sombre, `ThemeContext` persisté |
| Données | Catalogue JSON, gardes de type, repository + erreurs typées + simulation d'erreurs | — |
| Stores | Auth (hash), recettes, favoris, réhydratation | Courses, carnet, réglages |
| Écrans | Inscription, connexion, détail, mes recettes, formulaire | Découvrir, catégorie, courses, carnet, scan QR, profil |
| UI | `PhotoPicker`, `CameraCaptureScreen`, `CameraPermissionGate` | Atomes, molécules, organismes, `AppLayout`, navigation typée |
| Natif / livraison | Caméra, galerie, copie des photos, APK, README | Permission caméra, scan QR, icône, démo |

## Limites

- **MMKV n'est pas une base de données de production** : stockage clé-valeur rapide, sans requêtes ni migrations ; adapté à un jeu de données de cette taille, pas à des volumes importants.
- **L'authentification est locale** : le hash côté client n'empêche pas une personne qui a accès au téléphone de lire ou de modifier les données. SHA-256 salé n'est pas une fonction lente (bcrypt, argon2). Ce n'est pas une sécurité de production.
- Aucune synchronisation entre appareils ni sauvegarde.
- La **date** d'une entrée du carnet se saisit au format JJ/MM/AAAA (un sélecteur de date natif imposerait une bibliothèque de plus).
- Les recettes du catalogue partagent une **image par défaut** (le champ `image` du JSON est un nom de fichier, pas de visuel par recette).
- Seul **Android** a été compilé et testé ; la configuration iOS (icône) est fournie mais non testée.
- Les fusions d'ingrédients identiques ne convertissent pas les unités (g et kg restent séparés).

## Bonus

- **X2** — fusion des ingrédients identiques dans la liste de courses.
- **X4** — tests unitaires : `scaleQuantity`, validateurs, gardes de type, repository, stores (`persist`, séparation par utilisateur, hash) et écrans.
- Suppression du compte et de ses données (profil).

## Conventions Git

Une branche par fonctionnalité (`feature/…`), fusion dans `main` par pull request relue par l'autre membre, commits atomiques au format Conventional Commits (`feat:`, `fix:`, `refactor:`, `style:`, `docs:`, `chore:`, `test:`), aucun `push --force`. Les branches `test/…` servent uniquement à produire des APK de test et ne sont jamais fusionnées.
