# Mon Dossier AMC — Guide de Terminale

Site web statique à destination des lycéens de Terminale suivant la spécialité **Anglais, monde contemporain (AMC)** pour les aider à choisir un sujet d’actualité, le relier au programme officiel et valider leur dossier personnel.

## Structure du projet

- `index.html` : structure de la page web.
- `styles.css` : mise en page et design responsive (mobile et ordinateur).
- `app.js` : chargement des données, filtres par thématique/mot-clé et checklist interactive (sauvegardée dans le navigateur).
- `data/sujets.json` : **le seul fichier à modifier** pour mettre à jour les thématiques, les axes, les pistes de sujets, les liens ou la checklist.

## Comment mettre à jour le contenu sans coder ?

1. Ouvre le fichier `data/sujets.json` directement sur GitHub.
2. Clique sur l’icône **crayon** (*Edit this file*) en haut à droite.
3. Modifie un texte, ajoute un sujet en copiant-collant un bloc existant, ou mets à jour un lien.
4. Clique sur **Commit changes** pour enregistrer.

## Comment héberger le site gratuitement sur GitHub Pages ?

1. Va dans **Settings** (Paramètres) du dépôt GitHub.
2. Dans le menu de gauche, clique sur **Pages**.
3. Sous **Build and deployment > Source**, choisis **Deploy from a branch**.
4. Sélectionne la branche souhaitée (par exemple `main` une fois `testing` fusionnée, ou `testing` pour tester) et le dossier `/ (root)`.
5. Clique sur **Save**. Ton site sera accessible en ligne en quelques instants.
