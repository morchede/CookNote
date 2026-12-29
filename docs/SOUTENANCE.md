# Préparation de la soutenance

Chaque membre répond **seul** sur **tout** le code. Chaque réponse fausse retire 1 point. Pour chaque question : la réponse courte, puis où la montrer dans le code.

## Les questions du cahier des charges

**1. Pourquoi le repository renvoie-t-il des Promises alors que les données sont locales ?**
Pour imiter une vraie source de données : si le repository est remplacé par une API, les stores et les écrans ne changent pas, et la gestion du chargement, des erreurs et du retry est déjà en place. *Code : `src/repositories/recipeRepository.ts` (`request()` ajoute la latence de 300 à 800 ms).*

**2. Pourquoi une garde de type sur un JSON écrit par nous ?**
Un `import` JSON n'est pas vérifié à l'exécution : une faute de frappe (`"categorie": "boison"`) compile et casserait l'application. `isRecipe(value: unknown): value is Recipe` valide à l'exécution et rejette avec une erreur claire. *Code : `src/utils/guards.ts`, utilisée par `loadCatalog()` du repository.*

**3. Comment les données de deux utilisateurs restent-elles séparées dans MMKV ?**
Chaque store persisté indexe ses données par `userId` (`Record<userId, …>`) : `favoritesByUser`, `customRecipes`, `itemsByUser`, `entriesByUser`. L'écran ne lit que la clé de `currentUserId`. *Code : `selectShoppingItems(userId)`, `__tests__/perUserData.test.ts`.*

**4. Pourquoi lire le store avec un sélecteur plutôt que `const store = useShoppingStore()` ? À quoi sert `useShallow` ?**
Un sélecteur n'abonne le composant qu'à la valeur choisie : il ne se redessine que si elle change. `useShallow` compare superficiellement un objet ou un tableau renvoyé par le sélecteur ; sans lui, un objet neuf à chaque appel serait vu comme « différent » et ferait boucler les rendus. *Code : `useShoppingProgress.ts` (`{ done, total }`), `useProfileStats.ts`.*

**5. Comment savez-vous que la réhydratation MMKV est terminée avant de masquer le bootsplash ?**
Chaque store `persist` expose `hasHydrated()` et `onFinishHydration()`. `useHydrated()` les combine pour tous les stores persistés (avec `useSyncExternalStore`) ; `App.tsx` n'appelle `BootSplash.hide()` qu'ensuite. Avec MMKV (synchrone), la réhydratation est déjà faite à la création du store, mais on garde le mécanisme correct pour tout stockage. *Code : `src/store/hydration.ts`, `src/hooks/useHydrated.ts`, `App.tsx`.*

**6. Où sont stockées les photos du carnet, et pourquoi s'affichent-elles encore après un redémarrage ?**
Copiées dans le dossier documents de l'application (`DocumentDirectoryPath/photos`) à l'enregistrement. On stocke uniquement le **nom de fichier** dans MMKV et on reconstruit l'URI à l'affichage. L'URI de la caméra ou de la galerie pointe vers un cache que le système peut vider. *Code : `src/utils/photoStorage.ts` (`persistPhoto`, `resolveImageUri`).*

**7. Pourquoi hasher le mot de passe même sans serveur ? Quelles limites ?**
Pour ne jamais avoir le mot de passe en clair dans le stockage (téléphone prêté, sauvegarde, fuite de fichier). Un **sel aléatoire** par compte rend deux hashes différents même pour le même mot de passe. Limites : SHA-256 est rapide (pas un KDF lent comme bcrypt ou argon2), le hash est calculé côté client, et quiconque a accès au téléphone peut modifier le stockage. Ce n'est pas une sécurité de production. *Code : `src/utils/passwordHash.ts`, `useAuthStore.ts`.*

**8. Montrez un de vos commits (`git log --author`) et expliquez ce qu'il modifie.**
```
git log --author="votre-nom" --oneline
git show <hash> --stat
git show <hash>
```

**9. En direct : ajoutez une catégorie « boisson ». Quels fichiers TypeScript signalent une erreur ?**
Voir la section suivante.

## En direct : ajouter la catégorie « boisson »

1. Dans `src/types/Category.ts`, ajouter `| 'boisson'` à l'union.
2. `npx tsc --noEmit` signale **4 fichiers** (vérifié) :
   - `src/utils/categories.ts` : `CATEGORY_LABELS: Record<Category, string>` n'a pas `boisson` → ajouter `boisson: 'Boisson'`.
   - `src/utils/guards.ts` : `CATEGORY_KEYS: Record<Category, true>` (alimente `isCategory`) → ajouter `boisson: true`.
   - `src/components/molecules/CategoryTile.tsx` : `ICONS: Record<Category, string>` → ajouter une icône (ex. `'beer-outline'` ou `'cafe-outline'`).
   - `src/navigation/typeChecks.ts` : `@ts-expect-error` devient « inutilisé », car `'boisson'` est désormais une catégorie valide (c'était la preuve que la valeur était refusée avant).
3. Ce que TypeScript **ne** signale **pas** : le JSON (`recipes.json`) n'est pas vérifié par le compilateur. C'est `isRecipe` qui contrôlera à l'exécution. Une fois `boisson` ajouté dans la garde, on peut ajouter des recettes de boissons au JSON.
4. Les catégories de l'écran Découvrir sont **dérivées du catalogue** (`buildCategoryTiles`) : la tuile « Boisson » apparaît dès qu'une recette de cette catégorie existe, et le formulaire de recette la propose déjà (`CATEGORIES` vient de `CATEGORY_LABELS`).

Pourquoi des `Record<Category, …>` plutôt que des tableaux libres ? Parce que le compilateur oblige alors à traiter chaque nouvelle catégorie : on ne peut pas l'oublier.

## Autres questions probables

**Debounce : comment ça marche ?** Un `useEffect` démarre un `setTimeout` à chaque changement de la saisie et le nettoie (`clearTimeout`) au changement suivant : seule la dernière valeur est utilisée après 400 ms. *`src/hooks/useDebounce.ts`.*

**À quoi sert le drapeau `cancelled` dans la recherche ?** Une réponse lente à une ancienne frappe peut arriver après la plus récente. Le nettoyage de l'effet marque la requête comme annulée ; sa réponse est ignorée. *`DiscoverScreen.tsx`, test « ignore la réponse d'une requête obsolète ».*

**Pourquoi `Object.setPrototypeOf` dans `RecipeNotFoundError` ?** Quand on étend `Error`, `instanceof` peut échouer après transpilation ; sans cette ligne, `error instanceof RecipeNotFoundError` serait faux. *`src/repositories/errors.ts`.*

**Comment la navigation est-elle typée ?** Un `ParamList` par navigateur, `NavigatorScreenParams` pour l'imbrication, une déclaration globale `RootParamList` : TypeScript refuse un écran ou un paramètre erroné. *`src/navigation/types.ts`, `typeChecks.ts`.*

**Comment fonctionne le flux public / privé ?** `RootNavigator` ne déclare que les écrans de l'état courant (`currentUserId` nul ou non) ; React Navigation bascule seul. *`RootNavigator.tsx`.*

**Pourquoi `partialize` dans `persist` ?** Pour ne sauvegarder que les données utiles (`users`, `currentUserId`, `customRecipes`…) et pas les états transitoires (`status`, `error`, le catalogue rechargé du JSON). *`useAuthStore.ts`, `useRecipesStore.ts`.*

**Pourquoi le nombre de personnes est-il un état local du détail ?** C'est un choix d'affichage temporaire ; l'écrire dans un store le conserverait inutilement d'une recette à l'autre. Les quantités sont recalculées par `scaleQuantity` à l'affichage.

**Pourquoi un verrou (`useRef`) sur le scan ?** La caméra renvoie le même QR code plusieurs fois par seconde ; sans verrou, on naviguerait plusieurs fois. Un `ref` (et non un état) car sa valeur doit être à jour tout de suite, avant le prochain rendu. *`ScanScreen.tsx`.*

**Que se passe-t-il quand la permission caméra est refusée ?** `CameraPermissionGate` affiche un message explicite et un bouton qui appelle `Linking.openSettings()`.

**Pourquoi `Omit<Recipe, 'id'>` pour le formulaire ?** L'identifiant n'existe pas avant l'enregistrement : le store le génère (`u-<timestamp>`). Le type empêche de le saisir et garantit que les autres champs sont complets.

**Pourquoi MMKV n'est-il pas une base de production ?** Stockage clé-valeur sans requêtes, ni index, ni migrations ; adapté à ce volume, pas à des volumes importants ni à des données partagées.

**Pourquoi valeurs dérivées plutôt que stockées ?** Elles se déduisent des données : les stocker risquerait de les laisser fausses après un ajout ou une suppression (compteur d'articles, note moyenne, statistiques).

## Conseils

- Répondre **court**, puis montrer le fichier.
- Ne pas deviner : « je regarde dans le code » vaut mieux qu'une réponse fausse (−1 point).
- Chacun relit le code de l'autre avant la soutenance (revue croisée) : stores d'abord, puis navigation, puis écrans.
