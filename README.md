# Mon Dossier AMC — Guide Première & Terminale

Site web statique destiné aux lycéens de **Première et de Terminale** suivant la spécialité Anglais, monde contemporain (AMC). Il aide à repérer des sujets d’actualité dans le monde anglophone, à les relier au programme et à préparer un dossier personnel.

## Structure du projet

- `index.html` : structure et contenu de la page, conseils, FAQ et accès aux sections.
- `styles.css` : mise en page responsive, accessibilité et prise en charge du thème sombre du système.
- `app.js` : chargement des données, filtres Première / Terminale et thématiques, recherche, rendu des sujets et sources recommandées, checklist enregistrée localement.
- `data/sujets.json` : données éditoriales des deux niveaux, sources recommandées, pistes de sujets et checklist.

## Structure de `data/sujets.json`

Les principales clés sont :

- `site` : `title`, `subtitle`, `updatedAt` (date de mise à jour globale).
- `sources` : tableau de références recommandées. Chaque entrée comprend `nom`, `url`, `zone` et `type`.
- `thematiques` : tableau de thèmes. Chaque thème porte un `id`, un `niveau` (`premiere` ou `terminale`), `numero`, `titre`, `description` et un tableau `axes`.
- Chaque axe comprend `id`, `numero`, `titre`, `enClair` et un tableau `sujets`.
- Chaque sujet comprend notamment `pays`, `theme`, `question`, `conseil`, et, si une référence spécifique est fournie, `lien`, `lienLabel` et `dateConsultation` (par exemple `7 décembre 2026`). La date est affichée avec le lien. N’ajoute ces trois champs que si le lien correspond réellement au sujet et a été consulté; actualise alors la date.
- `checklist` : critères interactifs ayant chacun `id`, `titre` et `texte`.

Exemple de sujet avec référence :

```json
{
  "pays": "Royaume-Uni",
  "theme": "IA et régulation",
  "question": "How should the UK regulate AI-generated content?",
  "conseil": "Compare les propositions officielles et les points de vue concernés.",
  "lien": "https://example.org/article",
  "lienLabel": "Nom du média — titre court",
  "dateConsultation": "7 décembre 2026"
}
```

Le fichier doit rester du JSON valide (guillemets doubles, virgules entre propriétés, pas de commentaires). Les liens de sources générales se trouvent dans le tableau `sources`; les liens propres à une piste se placent sur le sujet correspondant.

## Mettre à jour le contenu

1. Ouvre `data/sujets.json` dans le dépôt GitHub.
2. Clique sur l’icône **crayon** (*Edit this file*).
3. Modifie une entrée en conservant sa structure, vérifie que toute date de consultation est exacte, puis valide le JSON.
4. Clique sur **Commit changes**.

Le site charge le fichier sous le chemin `data/sujets.json`; conserve ce chemin au déploiement.

## Héberger sur GitHub Pages

1. Va dans **Settings** du dépôt, puis **Pages**.
2. Sous **Build and deployment > Source**, choisis **Deploy from a branch**.
3. Sélectionne la branche souhaitée et le dossier `/ (root)`, puis **Save**.

Le site est une aide méthodologique : les pistes d’actualité sont des idées de recherche, et non des sujets imposés par le programme.
