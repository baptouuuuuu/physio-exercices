# physio-exercices

Base libre d'exercices de kinésithérapie (images + descriptions), au **même format que [RepDB](https://github.com/RepDB/exercise-dataset)**, pour que [fitness-maker](https://github.com/baptouuuuuu/fitness-maker) (ou toute autre application) puisse récupérer gratuitement les images et les descriptions.

> ⚠️ Contenu informatif, non médical. Il ne remplace pas l'avis d'un professionnel de santé.

**État actuel :** les 97 exercices ont une fiche descriptive bilingue dans [`templates/`](templates). Deux exercices ont leurs trois images et sont publiés dans `exercises.json`; les 95 autres attendent leurs images. Suivez l'avancement dans **[PROGRESS.md](PROGRESS.md)**.

## Structure

```
exercises.json        Base publiée (format RepDB, schema_version 3) — générée
PROGRESS.md           Suivi d'avancement (images / fiches / publiés) — généré
catalogue.json        Index des fiches et états pour l'interface web — généré
index.html, app.js, style.css  Bibliothèque web statique
templates/            Une fiche par exercice : 001-pendulaire-d-epaule.json …
images/flat/          Trois images de phase : <id>-01.webp, <id>-02.webp, <id>-03.webp
reference/            Image de référence donnée au générateur d'images
scripts/build.mjs     Génère exercises.json et PROGRESS.md
```

## Remplir la base (guide contributeur)

1. **Choisir un exercice** non terminé dans [PROGRESS.md](PROGRESS.md) (colonne Image ou Fiche à ⬜).
2. **Créer l'image**
   - Placez l'image de référence dans `reference/reference.png`.
   - Fournissez-la à votre outil de génération avec le champ `prompt` de la fiche (il commence déjà par « Conserve l'identité visuelle et le personnage de l'image fournie. »). Comprenez l'image attendue pour chaque exercice et adaptez le prompt si besoin ; envoyez toujours l'image de référence **et** le prompt ensemble, dans le même message.
   - Générez **trois images distinctes**, chacune dans son propre fichier : image 1 pour la position de départ, image 2 pour le mouvement ou le maintien, image 3 pour le retour ou le relâchement. Pour un exercice sans mouvement, montrez l'installation, la position à tenir, puis le relâchement.
   - Ne créez jamais de triptyque, de collage ou d'image composite : chaque fichier doit contenir une seule image de phase. Gardez le même personnage, le même angle de vue et le même fond pour les trois phases.
   - **Cadrage et décor identiques pour les trois phases :** le cadrage doit être toujours le même, quelle que soit la phase de l'image — même vue, même zoom, même position de la caméra, même personnage à la même place dans l'image. Le mobilier et les équipements doivent aussi être les mêmes sur toutes les images d'un exercice (même table, même chaise, même mur, même bâton, même serviette, etc., à la même place). En enchaînant les trois images, on ne doit voir que le mouvement du personnage, rien d'autre ne doit bouger ou changer.
   - Vérifiez visuellement chaque image générée : si elle ne correspond pas à l'exercice attendu, régénérez-la.
   - Enregistrez les trois résultats en **WebP** sous `images/flat/<id>-01.webp`, `images/flat/<id>-02.webp` et `images/flat/<id>-03.webp` (`<id>` = champ `id` de la fiche). Les trois chemins doivent figurer dans `images.flat.frames`, dans cet ordre. `images.flat.main` référence la première image.
3. **Rédiger la fiche** `templates/NNN-<id>.json` :

   | Champ | Description |
   |---|---|
   | `id` | Identifiant stable, en minuscules, chiffres et tirets. Ne pas le changer. |
   | `number` | Numéro de l'exercice (identique au préfixe du fichier). |
   | `name_fr` / `name_en` | Nom en français (prérempli) et en anglais (**à renseigner**). |
   | `category` | `strength` ou `stretching` (prérempli, à ajuster si besoin). |
   | `body_part` | `back`, `chest`, `core`, `full_body`, `lower_arms`, `lower_legs`, `shoulders`, `upper_arms` ou `upper_legs` (prérempli). |
   | `equipment` | Matériel principal (ex. `band`, `dumbbell`) ; laisser `""` si aucun. |
   | `primary_muscles` | Muscles principaux en anglais `snake_case` (ex. `["rotator_cuff"]`), préremplis et à vérifier. |
   | `instructions_en` / `instructions_fr` | Étapes de l'exercice, une phrase par élément, préremplies en anglais et en français; à vérifier et adapter si besoin. |
   | `images.flat.frames` | Les trois chemins d'images WebP, dans l'ordre des phases. |
   | `images.flat.main` | Chemin de la première image (`frames[0]`), conservé pour compatibilité. |
   | `prompt` | Prompt détaillé de génération d'image (retiré lors de la publication); vérifier qu'il représente fidèlement le mouvement. |

4. **Régénérer** le suivi et la base :

   ```sh
   node scripts/build.mjs
   ```

   Le script vérifie les fiches, vérifie que les **trois images** existent, met à jour `PROGRESS.md` et `catalogue.json`, et ajoute à `exercises.json` les exercices dont les trois images sont disponibles et dont la fiche est complète.
5. **Commit** : fiche, trois images, `exercises.json`, `catalogue.json` et `PROGRESS.md` ensemble (ex. `Ajoute l'exercice 1 : pendulaire d'épaule`).

Ne modifiez jamais `exercises.json`, `catalogue.json` ni `PROGRESS.md` à la main.

## Bibliothèque web

L'interface affiche les fiches prévues et leur état, même lorsque la base publiée est vide. Les trois images d'un exercice défilent en boucle sur les cartes; un clic ouvre la fiche et affiche les trois images séparément. Filtrez par nom, partie du corps, type, matériel renseigné ou état de l'image et de publication. Les classements des fiches en cours sont provisoires et doivent être vérifiés avant publication.

Le site est publié avec GitHub Pages : https://baptouuuuuu.github.io/physio-exercices/.

Pour l'essayer localement, depuis la racine du dépôt, lancez `python3 -m http.server 8000` et ouvrez `http://localhost:8000/`. Un serveur HTTP est nécessaire pour charger le catalogue.

À chaque chargement, l'interface renouvelle les URL du code, des styles et des images et recharge le catalogue sans utiliser le cache du navigateur. Sur GitHub Pages, la page HTML elle-même peut rester temporairement en cache côté navigateur ou CDN : après un déploiement, un rechargement forcé ou quelques minutes d'attente peuvent encore être nécessaires.

## Utilisation depuis fitness-maker

Les images et le JSON sont servis par GitHub. Avec une révision figée (SHA de 40 caractères) :

```
https://raw.githubusercontent.com/baptouuuuuu/physio-exercices/<REVISION_40_CARACTERES>/exercises.json
https://raw.githubusercontent.com/baptouuuuuu/physio-exercices/<REVISION_40_CARACTERES>/images/flat/<id>-01.webp
```

Pour l'intégrer comme catalogue supplémentaire, suivez la section « autre dépôt au même format » du README de fitness-maker (`node generate-data.mjs exercises.json physio-data.js`, puis enregistrement dans `additional-catalogs.js` avec un préfixe unique, par ex. `physio`, et un audit d'équipement pour chaque exercice).

## Licence

Code et contenus : [MIT](LICENSE). Les contributeurs certifient que les images et textes ajoutés sont les leurs ou libres de droits.
