# FloraDesk

FloraDesk est une application web de gestion d’inventaire pour une pépinière. Elle permet de suivre les plantes, les quantités disponibles, la valeur du stock et la météo d’une ville marocaine afin d’adapter l’arrosage.

Projet individuel réalisé en JavaScript Vanilla.

## Fonctionnalités

- Affichage des plantes chargées depuis `data/plants.json`.
- Ajout d’une plante avec formulaire validé en temps réel et à l’envoi.
- Modification d’une plante existante.
- Suppression avec demande de confirmation.
- Badge « Stock critique » lorsque la quantité est inférieure ou égale à 5.
- Tableau de bord avec le nombre de références, la quantité totale et la valeur totale du stock en DH.
- Recherche par nom commun ou nom scientifique.
- Filtre par catégorie : intérieur, aromatique, arbre fruitier, succulente et plante ornementale.
- Tri par nom, prix ou quantité.
- Pagination de l’inventaire.
- Message d’état vide lorsqu’aucune plante ne correspond à la recherche.
- Widget météo pour les villes marocaines avec température, vent, précipitations, icône météo et conseil d’arrosage.
- Gestion des états de chargement et des erreurs réseau ou ville introuvable.
- Interface responsive et accessible pour mobile, tablette et ordinateur.

## Technologies

- HTML5 sémantique : `header`, `nav`, `main`, `section`, `article`, `footer`.
- CSS moderne avec Tailwind CSS via Vite et styles CSS personnalisés.
- JavaScript Vanilla ES6+ avec modules.
- API Open-Meteo Geocoding pour rechercher les villes marocaines.
- API Open-Meteo Forecast pour récupérer les données météo.
- Git et GitHub pour le suivi du projet.

## Organisation du projet

```text
FloraDesk/
├── css/
│   └── style.css
├── data/
│   └── plants.json
├── docs/
│   └── screenshots/
├── js/
│   ├── api.js
│   ├── main.js
│   ├── store.js
│   ├── ui.js
│   └── validation.js
├── index.html
├── package.json
├── vite.config.ts
└── README.md
```

## Installation et lancement

Prérequis : Node.js et npm installés sur l’ordinateur.

```bash
git clone https://github.com/saad-0081/FloraDesk-.git
cd FloraDesk-
npm install
npm run dev
```

Ouvrir ensuite l’adresse affichée par Vite, généralement :

```text
http://localhost:5173
```

Pour tester une version de production :

```bash
npm run build
npm run preview
```

Un serveur local est nécessaire en développement, car l’application charge les données JSON avec `fetch`. En production, Vite publie la copie située dans `public/data/plants.json`.

## Captures d’écran

Les captures sont à placer dans le dossier `docs/screenshots/`.

![Vue desktop](docs/screenshots/desktop.png)

![Vue mobile](docs/screenshots/mobile.png)

Captures recommandées : une vue desktop en 1440 px, une vue tablette en 768 px et une vue mobile en 375 px.

## Liens du projet

- Dépôt GitHub : https://github.com/saad-0081/FloraDesk-
- Tableau Jira : `<URL_JIRA>`
- GitHub Projects : `<URL_GITHUB_PROJECT>`
- Démonstration en ligne : https://saad-0081.github.io/FloraDesk-/

Les URLs de déploiement sont détaillées dans la section [Déploiement](#déploiement). Remplacez les placeholders par les liens réels avant la remise du projet.

## Déploiement

### GitHub Pages

Le dépôt contient le workflow `.github/workflows/deploy-pages.yml`. Après avoir envoyé le projet sur GitHub :

1. Ouvrir `Settings > Pages` dans le dépôt.
2. Choisir `GitHub Actions` comme source de publication.
3. Envoyer les changements sur la branche `main`, `master` ou `dev`.
4. Attendre la fin de l’action `Deploy FloraDesk to GitHub Pages`.

L’URL sera généralement :

```text
https://VOTRE_UTILISATEUR.github.io/NOM_DU_DEPOT/
```

### Netlify

1. Ouvrir [Netlify](https://app.netlify.com/).
2. Choisir `Add new site` puis `Import an existing project`.
3. Connecter le dépôt GitHub.
4. Utiliser les paramètres suivants :

```text
Build command : npm run build
Publish directory : dist
```

### Vercel

1. Ouvrir [Vercel](https://vercel.com/new).
2. Importer le dépôt GitHub.
3. Vercel détectera Vite automatiquement.
4. Vérifier les paramètres suivants si nécessaire :

```text
Build command : npm run build
Output directory : dist
```

### Liens à renseigner

- GitHub Pages : https://saad-0081.github.io/FloraDesk-/
- Netlify : `<URL_NETLIFY>`
- Vercel : `<URL_VERCEL>`

Une seule URL publique suffit pour la remise finale. Les trois configurations sont documentées pour permettre le choix de la plateforme.



- Recherche de ville : [Open-Meteo Geocoding API](https://open-meteo.com/en/docs/geocoding-api)
- Prévisions météo : [Open-Meteo Forecast API](https://open-meteo.com/en/docs)

La recherche est limitée aux villes marocaines avec le code pays `MA`.

## Commits

Le projet utilise des messages de commit conventionnels :

```text
feat: nouvelle fonctionnalité
fix: correction d’un bug
style: modification visuelle
refactor: amélioration du code
perf: optimisation des performances
docs: mise à jour de la documentation
```

## Scénario de test principal

1. Ouvrir l’application et vérifier que les plantes du JSON apparaissent.
2. Ajouter une plante valide et vérifier la mise à jour des KPIs.
3. Saisir une quantité inférieure ou égale à 5 et vérifier le badge « Stock critique ».
4. Modifier puis supprimer une plante après confirmation.
5. Rechercher une plante, appliquer un filtre et changer le tri.
6. Saisir une ville marocaine et vérifier la météo, les précipitations et le conseil d’arrosage.
7. Tester un nom de ville vide, une ville étrangère et une situation hors ligne.
