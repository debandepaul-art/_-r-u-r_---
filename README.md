# Rocket League Hub (statique)

Site **HTML/CSS/JS** sans build : tu peux **uploader directement** ces fichiers sur GitHub et activer **Pages → Deploy from a branch**.

## Pages
- `index.html` — Accueil (thème rose/bleu, promos, matchs à l’affiche, aperçu d’équipes)
- `teams.html` — Biographies des équipes (modifie `data/teams.json`)
- `bracket.html` — Bracket interactif 8 équipes (sélectionne 8 parmi 9 puis clique pour faire avancer)

## Mettre en ligne sur GitHub Pages
1. Crée un dépôt public.
2. Upload **tout** le contenu de ce dossier (fichiers à la racine).
3. **Settings → Pages** → *Source*: Deploy from a branch → *Branch*: `main` → *Folder*: `/` → **Save**.
4. Clique **Visit site**.

## Modifier les données
- `data/teams.json` — noms, bios, logos.
- `assets/logos/*.svg` — logos (SVG simples).

---
Note: Logos et bios fournis à titre de démo; adapte‑les à tes besoins.
