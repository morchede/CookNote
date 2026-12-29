# Script de démonstration CookNote (H5)

Durée : **≈ 3 min en vidéo**, **≈ 10 min en soutenance**. Le même fil, en version courte ou longue.

## Avant de commencer (checklist)

- [ ] APK **release** installé sur le téléphone (celui qui sera livré), batterie > 50 %, mode silencieux.
- [ ] Application **désinstallée puis réinstallée** : aucun compte, thème clair, « Simuler des erreurs » désactivé.
- [ ] QR codes prêts sur l'écran du PC : `cooknote://recipe/r-001`, un identifiant inconnu, un autre format (+ ceux de l'enseignant).
- [ ] Une photo de plat dans la galerie du téléphone.
- [ ] Enregistreur d'écran du téléphone lancé pour la vidéo de secours.
- [ ] Les deux membres savent expliquer **tout** le parcours : chacun est interrogé seul.

## Déroulé

| # | Écran | Action | Ce qu'on montre / dit | Vidéo | Oral |
|---|---|---|---|---|---|
| 1 | Splash → Connexion | Lancer l'app | Splash natif jusqu'à la fin de la réhydratation des stores | 0:10 | 0:30 |
| 2 | Inscription | Valider un champ invalide (email `abc`), puis créer le compte `demo@test.com` | Validation champ par champ ; le mot de passe est haché (sel + SHA-256), jamais en clair | 0:20 | 1:00 |
| 3 | Découvrir | Regarder la recette du jour, « Une autre recette » | Repository en Promises (latence simulée), chargement puis résultat | 0:10 | 0:45 |
| 4 | Découvrir | Taper `thon`, attendre, puis filtre « ≤ 30 min » | Debounce 400 ms : une seule requête ; les filtres s'appliquent en mémoire, sans requête | 0:20 | 1:00 |
| 5 | Détail | Ouvrir « Pâtes au thon », passer de 2 à 4 personnes, touchez le cœur | Quantités recalculées à l'affichage (état local, jamais stocké) ; favori persisté par utilisateur | 0:20 | 1:00 |
| 6 | Courses | « Ajouter à ma liste », ouvrir Courses, cocher, activer la fusion | `SectionList` par recette, compteur dérivé par un sélecteur, fusion des ingrédients identiques | 0:20 | 1:00 |
| 7 | Mes recettes | Créer une recette (1 ingrédient, 1 étape, **photo caméra**) ; essayer d'abord sans ingrédient | Formulaire dynamique validé ; la photo est copiée dans le dossier documents | 0:30 | 1:30 |
| 8 | Carnet | Nouvelle entrée → **scanner** `cooknote://recipe/r-001` → note, commentaire, photo | Scan QR en modale ; la recette est présélectionnée | 0:30 | 1:30 |
| 8 bis | Carnet | Scanner l'identifiant **inconnu** puis l'autre format | « Recette introuvable » avec l'identifiant, « QR code non reconnu », sans planter | — | 0:45 |
| 9 | Profil | Statistiques, thème sombre, **« Simuler des erreurs »** | Les statistiques sont dérivées des stores ; le thème est un Context persisté | 0:20 | 0:45 |
| 10 | Découvrir | Rechercher plusieurs fois avec les erreurs activées | État d'erreur + **Réessayer** (1 requête sur 3 échoue) | 0:15 | 0:45 |
| 11 | Redémarrage | Fermer complètement l'app, rouvrir | Session, favoris, recettes, courses, carnet et **photos** sont encore là | 0:15 | 0:30 |
| 12 | Compte B | Déconnexion, nouveau compte `b@test.com` | Données séparées par utilisateur : tout est vide | — | 0:30 |

## En direct pendant la soutenance (questions probables)

1. **Ajouter la catégorie « boisson »** : voir `docs/SOUTENANCE.md`, section « En direct ».
2. **Montrer un commit** : `git log --author="votre-nom" --oneline`, puis `git show <hash> --stat`.
3. **Montrer le code d'un store** : `src/store/useFavoritesStore.ts` (persist, partialize, sélecteurs).

## Plan de secours

- La caméra ne démarre pas : montrer la galerie (`Galerie`) et le scan avec la vidéo de secours.
- Le téléphone plante : présenter la vidéo de secours enregistrée en avance.
- Rester calme : **ne jamais improviser une réponse fausse**, chaque mauvaise réponse retire 1 point ; mieux vaut « je regarde dans le code » et ouvrir le fichier.
