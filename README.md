# physio-exercices

Base libre d'exercices de kinésithérapie (images + descriptions), au **même format que [RepDB](https://github.com/RepDB/exercise-dataset)**, pour que [fitness-maker](https://github.com/baptouuuuuu/fitness-maker) (ou toute autre application) puisse récupérer gratuitement les images et les descriptions.

> ⚠️ Contenu informatif, non médical. Il ne remplace pas l'avis d'un professionnel de santé.

**État actuel :** les 97 exercices ont une fiche descriptive bilingue dans [`templates/`](templates). `exercises.json` contient les exercices dont la fiche est complète et l'image disponible; pour l'instant, un exercice est publié et les 96 autres attendent leur image. Suivez l'avancement dans **[PROGRESS.md](PROGRESS.md)**.

## Structure

```
exercises.json        Base publiée (format RepDB, schema_version 3) — générée
PROGRESS.md           Suivi d'avancement (images / fiches / publiés) — généré
catalogue.json        Index des fiches et états pour l'interface web — généré
index.html, app.js, style.css  Bibliothèque web statique
templates/            Une fiche par exercice : 001-pendulaire-d-epaule.json …
images/flat/          Images finales : <id>-main.webp
reference/            Image de référence donnée au générateur d'images
scripts/build.mjs     Génère exercises.json et PROGRESS.md
```

## Remplir la base (guide contributeur)

1. **Choisir un exercice** sans image dans [PROGRESS.md](PROGRESS.md) (colonne Image à ⬜).
2. **Créer l'image**
   - Placez l'image de référence dans `reference/reference.png`.
   - Fournissez-la à votre outil de génération avec le champ `prompt` de la fiche (il commence déjà par « Conserve l'identité visuelle et le personnage de l'image fournie. »). Comprenez l'image attendue pour chaque exercice et adaptez le prompt si besoin ; envoyez toujours l'image de référence **et** le prompt ensemble, dans le même message.
   - Si l'exercice est un mouvement, générez 2 ou 3 images montrant les phases du mouvement (position de départ, phase intermédiaire, fin), puis assemblez-les côte à côte en une seule image composite affichée simultanément.
   - Vérifiez visuellement chaque image générée : si elle ne correspond pas à l'exercice attendu, régénérez-la.
   - Enregistrez le résultat en **WebP** sous `images/flat/<id>-main.webp` (`<id>` = champ `id` de la fiche ; chemin exact dans `images.flat.main`). Même cadrage et même fond pour toutes les images.
3. **Rédiger la fiche** `templates/NNN-<id>.json` :

   | Champ | Description |
   |---|---|
   | `id` | Identifiant stable, en minuscules, chiffres et tirets. Ne pas le changer. |
   | `number` | Numéro de l'exercice (identique au préfixe du fichier). |
   | `name_fr` / `name_en` | Nom en français et en anglais (préremplis, à vérifier). |
   | `category` | `strength` ou `stretching` (prérempli, à ajuster si besoin). |
   | `body_part` | `back`, `chest`, `core`, `full_body`, `lower_arms`, `lower_legs`, `shoulders`, `upper_arms` ou `upper_legs` (prérempli). |
   | `equipment` | Matériel principal (ex. `band`, `dumbbell`) ; laisser `""` si aucun. |
   | `primary_muscles` | Muscles principaux en anglais `snake_case` (ex. `["rotator_cuff"]`), préremplis et à vérifier. |
   | `instructions_en` / `instructions_fr` | Étapes de l'exercice, une phrase par élément, préremplies en anglais et en français; à vérifier et adapter si besoin. |
   | `images.flat.main` | Chemin de l'image, ne pas modifier. |
   | `prompt` | Prompt détaillé de génération d'image (retiré lors de la publication); vérifier qu'il représente fidèlement le mouvement. |

4. **Régénérer** le suivi et la base :

   ```sh
   node scripts/build.mjs
   ```

   Le script vérifie les fiches, met à jour `PROGRESS.md` et `catalogue.json`, et ajoute à `exercises.json` tous les exercices dont l'**image existe** et dont la **fiche est complète**.
5. **Commit** : fiche, image, `exercises.json`, `catalogue.json` et `PROGRESS.md` ensemble (ex. `Ajoute l'exercice 1 : pendulaire d'épaule`).

Ne modifiez jamais `exercises.json`, `catalogue.json` ni `PROGRESS.md` à la main.

## Bibliothèque web

L'interface affiche les fiches prévues et leur état, même lorsque la base publiée est vide. Filtrez par nom, partie du corps, type, matériel renseigné ou état de l'image et de publication. Les classements des fiches en cours sont provisoires et doivent être vérifiés avant publication.

Le site est publié avec GitHub Pages : https://baptouuuuuu.github.io/physio-exercices/.

Pour l'essayer localement, depuis la racine du dépôt, lancez `python3 -m http.server 8000` et ouvrez `http://localhost:8000/`. Un serveur HTTP est nécessaire pour charger le catalogue.

## Utilisation depuis fitness-maker

Les images et le JSON sont servis par GitHub. Avec une révision figée (SHA de 40 caractères) :

```
https://raw.githubusercontent.com/baptouuuuuu/physio-exercices/<REVISION_40_CARACTERES>/exercises.json
https://raw.githubusercontent.com/baptouuuuuu/physio-exercices/<REVISION_40_CARACTERES>/images/flat/<id>-main.webp
```

Pour l'intégrer comme catalogue supplémentaire, suivez la section « autre dépôt au même format » du README de fitness-maker (`node generate-data.mjs exercises.json physio-data.js`, puis enregistrement dans `additional-catalogs.js` avec un préfixe unique, par ex. `physio`, et un audit d'équipement pour chaque exercice).

## Licence

Code et contenus : [MIT](LICENSE). Les contributeurs certifient que les images et textes ajoutés sont les leurs ou libres de droits.
