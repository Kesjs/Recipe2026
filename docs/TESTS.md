# Tests de Naya Cuisine

Campagne du 25 décembre 2026.

## 1. Stratégie

| Niveau | Objet | Outil |
| --- | --- | --- |
| Unitaire | Fonctions de calcul nutritionnel | Vitest |
| Analyse statique | Qualité du code | ESLint |
| Base de données | Droits d’accès (RLS) et intégrité | SQL dans Supabase |
| Fonctionnel | Parcours sur le site | Manuel |

## 2. Modèle nutritionnel testé

`Total = somme(valeur pour 100 g × quantité en g / 100)`  
`Valeur par portion = total / nombre de portions`

Les valeurs nutritionnelles affichées sont des estimations calculées à partir des ingrédients et quantités renseignés. Elles ne constituent pas des mesures de laboratoire et leur exactitude dépend de la qualité des données enregistrées pour chaque aliment.

## 3. Tests unitaires (`npm test`)

Commande exécutée : `npm test`  
Résultat : **11 tests réussis sur 11**.  
Verdict : **Réussi**.

| Fonction | Cas vérifiés | Résultat attendu | Résultat obtenu | Verdict |
| --- | --- | --- | --- | --- |
| `calculateNutrition` | Somme des ingrédients ; zéro sans ingrédient | Calcul correct | Conforme | Réussi |
| `calculatePerServing` | Division par portions ; une portion ; valeur par défaut | Calcul correct | Conforme | Réussi |
| `calculateDailyNeeds` | Homme ; femme ; perte de poids ; répartition 30-40-30 | Calcul correct | Conforme | Réussi |
| `calculateCoveragePercentage` | Pourcentage couvert ; dépassement des besoins | Pourcentage correct | Conforme | Réussi |

### Limite

`src/test/auth-flow.test.ts` est exclu de la configuration Vitest et n’a pas été exécuté. La connexion n’est donc pas présentée comme testée automatiquement.

## 4. Analyse statique (`npm run lint`)

| Cas testé | Résultat attendu | Résultat obtenu | Verdict |
| --- | --- | --- | --- |
| Analyse ESLint du projet | Aucune erreur ni avertissement | Aucune erreur ni avertissement | Réussi |

## 5. Tests de la base de données

Résultats fournis après exécution dans Supabase. La transaction de test a été annulée après vérification.

| N° | Cas testé | Résultat attendu | Résultat obtenu | Verdict |
| --- | --- | --- | --- | --- |
| BD1 | Créer une recette | Acceptée | Acceptée | Réussi |
| BD2 | Ajouter un ingrédient | 1 ligne | 1 ligne | Réussi |
| BD3 | Ajouter un favori | 1 ligne | 1 ligne | Réussi |
| BD4 | Lire sa recette dans le dashboard | 1 recette | 1 recette | Réussi |
| BD5 | Retirer le favori | 0 ligne | 0 ligne | Réussi |
| BD6 | Droit admin d’un utilisateur ordinaire | Refusé | Refusé | Réussi |
| BD7 | Ajout d’aliment par un utilisateur ordinaire | Refusé | Refusé | Réussi |
| BD8 | Suppression de la recette d’autrui | 0 ligne supprimée | 0 ligne supprimée | Réussi |
| BD9 | Reconnaissance de l’administrateur | Oui | Oui | Réussi |

## 6. Tests fonctionnels manuels

Les tests F1 à F8 doivent être exécutés sur le site avec un compte de test. Une capture d’écran doit être conservée pour chaque résultat. Aucun verdict n’est inventé avant observation du site.

F8 exécuté le 25 décembre 2026 par requête HTTP sur le site en ligne.

| N° | Cas testé | Résultat attendu | Résultat obtenu | Verdict |
| --- | --- | --- | --- | --- |
| F1 | Créer une recette avec 2 portions | Recette enregistrée et valeurs par portion affichées | Recette `TEST` créée ; 130 kcal, 2,7 g de protéines, 28,2 g de glucides et 0,3 g de lipides par portion | Réussi |
| F2 | Vérifier les ingrédients sur la fiche | Ingrédients identiques à la saisie | `Riz blanc cuit`, 200 g, et instructions affichées sur la fiche `TEST` | Réussi |
| F3 | Ajouter aux favoris puis recharger | Favori conservé après rechargement | Favori conservé ; compteur dashboard passé à 2 après rechargement | Réussi |
| F4 | Retirer le favori puis recharger | Favori absent après rechargement | À exécuter | À exécuter |
| F5 | Ouvrir le dashboard | Recette affichée dans « Mes recettes » | `TEST` affichée dans « Mes recettes » avec 20 min et 130 kcal / portion | Réussi |
| F6 | Ouvrir `/admin` avec un compte ordinaire | Redirection vers le dashboard | À exécuter | À exécuter |
| F7 | Ouvrir `/admin` avec un compte administrateur | Page d’administration affichée | À exécuter | À exécuter |
| F8 | Ouvrir `/dashboard` déconnecté | Redirection vers la connexion | Page de connexion affichée | Réussi |

## 7. Limites

- Les tests fonctionnels ne sont pas automatisés.
- F1 et F2 nécessitent une création réelle dans Supabase ; cette action n’a pas été lancée sans validation de la gestion de la donnée de test.
- Aucun test de charge n’a été réalisé.
- Les tests vérifient les formules, mais pas l’exactitude nutritionnelle de chaque aliment.
- Les résultats BD1–BD9 sont reportés d’après la campagne Supabase fournie ; ils doivent être accompagnés des captures SQL dans le mémoire.

## 8. Captures à insérer dans le mémoire

- résultat Vitest : 11/11 ;
- résultat ESLint sans erreur ;
- création d’une recette ;
- fiche recette et valeurs par portion ;
- ajout puis retrait d’un favori ;
- dashboard utilisateur ;
- accès refusé à `/admin` pour un compte ordinaire ;
- accès administrateur réussi ;
- redirection d’un utilisateur déconnecté vers la connexion.
