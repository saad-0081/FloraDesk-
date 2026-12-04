#  FloraDesk

Application web de gestion d'inventaire pour la pépinière FloraDesk, avec widget météo (Open-Meteo).
Projet individuel Simplon – JavaScript Vanilla.

## Fonctionnalités
- Tableau de bord : références, quantité totale, valeur du stock (DH)
- Inventaire CRUD avec validation Regex et badge « Stock critique » (≤ 5)
- Recherche, filtre par catégorie, tri
- Météo par ville avec conseil d'arrosage, loader et gestion d'erreurs
- Responsive (375 / 768 / 1440 px) et accessible

## Technologies
HTML5 sémantique · CSS3 (Flexbox/Grid) · JavaScript ES6+ · Open-Meteo API · Git/GitHub

## Lancer le projet
```bash
git clone https://github.com/<ton-user>/floradesk.git
cd floradesk
npx serve .      # ou l'extension VS Code Live Server
```
> Un serveur local est nécessaire pour `fetch('data/plants.json')`.

## Captures d'écran
Ajoutez vos captures dans `docs/screenshots/` puis mettez à jour les liens ci-dessous.

```md
![Desktop](docs/screenshots/desktop.png)
![Mobile](docs/screenshots/mobile.png)
```

## Organisation
- Jira : <lien>
- GitHub Projects : <lien>
- Commits conventionnels : `feat:` `fix:` `style:` `refactor:` `docs:`

## Déploiement
<lien GitHub Pages / Netlify / Vercel>
