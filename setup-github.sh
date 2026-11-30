#!/usr/bin/env bash
# Prérequis : gh auth login, puis gh auth refresh -s project
set -e
git init -b main
git add .gitignore README.md && git commit -m "docs: initial README and gitignore"
git add data && git commit -m "feat: add plants.json dataset"
git add index.html css && git commit -m "feat: semantic HTML structure and base CSS"
git add js && git commit -m "refactor: scaffold JS modules"

gh repo create floradesk --public --source=. --push

for l in sprint-1 sprint-2 sprint-3; do gh label create "$l" --color 2f7d4f --force; done

mk() { gh issue create --title "$1" --label "$2" --body "$3"; }
mk "US-01 Interface claire, responsive et accessible" sprint-1 "Je veux une interface claire, responsive et accessible pour gérer mon stock depuis la serre ou le bureau."
mk "US-02 Voir les plantes du JSON et en ajouter (formulaire validé)" sprint-2 "Pour enregistrer mes arrivages sans erreur."
mk "US-03 Modifier une plante" sprint-2 "Pour garder mon inventaire à jour."
mk "US-04 Supprimer une plante avec confirmation" sprint-2 "Pour éviter les suppressions par erreur."
mk "US-05 Tableau de bord et badges Stock critique" sprint-2 "Pour suivre la valeur du stock et racheter à temps."
mk "US-06 Météo par ville" sprint-3 "Pour adapter l'arrosage au temps du jour."
mk "US-07 Rechercher, filtrer et trier" sprint-3 "Pour retrouver vite une plante."
mk "US-08 Messages vide / erreur" sprint-3 "Pour comprendre ce qui se passe."

gh project create --owner "@me" --title "FloraDesk"
echo "Ensuite : Project > Settings > Workflows (auto-add, item closed → Done), et gh project link <N> --repo <user>/floradesk"
