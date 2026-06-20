# Dole Open International 2026 — site web

Site statique (HTML/CSS/JS, sans backend) pour le tournoi d'échecs **Dole Open International 2026**
(18–26 juillet 2026, Pasino Grand Aix, Aix-en-Provence).

## Structure

```
dole-open-2026/
├── index.html          Accueil
├── tournois.html       Les 3 tournois + règlement
├── programme.html      Programme des 9 rondes
├── joueurs.html        Liste des inscrits Masters (lit players.json)
├── classement.html     Classement & appariements EN DIRECT (lit data.json)
├── infos.html          Tarifs, grille des prix, lieu, infos pratiques
├── data.json           ← FICHIER À ÉDITER PENDANT LE TOURNOI (résultats)
├── players.json        Liste des joueurs du Masters +2100
├── css/style.css
└── js/
    ├── i18n.js         Bilingue FR/EN (bouton EN/FR dans le menu)
    ├── standings.js    Calcule points + Bucholz, affiche le classement
    └── players.js      Affiche, filtre et cherche la liste des joueurs
```

## Bilingue FR / EN

Le bouton **EN / FR** dans le menu bascule tout le site entre français et anglais.
Le choix est mémorisé (localStorage) et conservé d'une page à l'autre.

Les textes traduisibles sont marqués par `data-i18n="clé"` dans le HTML ; les
traductions vivent dans `js/i18n.js` (dictionnaire `DICT`, une entrée par clé avec
`fr` et `en`). Pour modifier un texte, éditez les deux langues dans `i18n.js`.

## Liste des joueurs (`joueurs.html`)

Alimentée par **`players.json`**, qui contient les **trois tournois** (Masters +2100,
Accession −2200, Petits Zélos −1700), importés depuis la Fédération Française des Échecs.
Un sélecteur en haut de page permet de basculer de l'un à l'autre.

Structure :
```json
{
  "tournaments": [
    { "id": "masters", "name": "Masters +2100",
      "players": [ { "rank": 1, "name": "NOM Prénom", "title": "GM", "elo": 2700, "fed": "FRA", "cat": "SenM" } ] }
  ]
}
```
La page recalcule seule, pour chaque tournoi, les statistiques (nombre de GM, meilleur Elo,
fédérations) et les têtes d'affiche. Pour mettre à jour, remplacez les tableaux `players`.

## Voir le site en local

Le classement utilise `fetch('data.json')`, que les navigateurs **bloquent** si vous ouvrez
le fichier directement (`file://`). Lancez un petit serveur :

```bash
cd dole-open-2026
python3 -m http.server 8000
# puis ouvrez http://localhost:8000
```

Les autres pages s'ouvrent sans serveur, mais utilisez le serveur pour tester le classement.

## Mettre à jour le classement pendant le tournoi

Tout se passe dans **`data.json`**. Aucun code à toucher.

### Saisir un résultat
Trouvez la ronde, puis remplissez le champ `result` de la partie :

| Résultat            | Valeur à écrire   |
|---------------------|-------------------|
| Victoire des Blancs | `"1-0"`           |
| Victoire des Noirs  | `"0-1"`           |
| Nulle               | `"1/2-1/2"`       |
| Pas encore joué     | `""` (vide)       |
| Bye / point gagné   | voir ci-dessous   |

Exemple :
```json
{ "white": 1, "black": 5, "result": "1-0" }
```
Le numéro (`white` / `black`) renvoie à l'`id` du joueur dans la liste `players`.

### Publier les appariements d'une nouvelle ronde
Remplissez le tableau `games` de la ronde avec `result` à `""` (vide). Les appariements
s'affichent immédiatement, les résultats viendront ensuite.

### Bye / forfait gagné
Joueur seul, sans adversaire :
```json
{ "white": 7, "black": null, "result": "bye" }      // 1 point
{ "white": 7, "black": null, "result": "half-bye" } // ½ point
```

### Ajouter / modifier un joueur
Dans la liste `players` du tournoi concerné :
```json
{ "id": 9, "name": "Prénom Nom", "title": "GM", "elo": 2600, "federation": "FRA" }
```
- `id` : entier unique dans le tournoi (sert aux appariements)
- `title` : `"GM"`, `"IM"`, `"FM"`, `"WGM"`… ou `""` si aucun
- `federation` : code à 3 lettres (FRA, ESP…) ou `""`

### État de départ
`data.json` est livré **vide** : les trois tournois sont prêts (9 rondes datées) mais
sans joueurs ni résultats, donc le classement affiche « le tournoi n'a pas encore
commencé ». Au fur et à mesure :
1. Ajoutez les `players` de chaque tournoi (vous pouvez reprendre ceux de `players.json`).
2. Remplissez les `games` des rondes, puis les `result`.
3. Mettez à jour `"lastUpdate"` à chaque saisie, ex. `"22 juillet 2026, 19h00"`.
   (`"demo": false` est déjà réglé ; le mettre à `true` réafficherait un bandeau d'avertissement.)

Le classement (points, départage **Bucholz**, parties jouées) est recalculé
automatiquement à chaque chargement de la page.

## Mise en ligne (gratuite)

N'importe quel hébergeur de site statique convient — déposez le dossier, c'est tout :

- **Netlify** : glissez-déposez le dossier `dole-open-2026` sur https://app.netlify.com/drop
- **Cloudflare Pages** ou **GitHub Pages** : connectez un dépôt Git contenant ce dossier
- **OVH / tout hébergement mutualisé** : envoyez les fichiers par FTP

Pendant le tournoi, il suffit de **re-téléverser `data.json`** (ou de pousser un commit Git)
pour mettre le classement à jour. Le bouton « S'inscrire » pointe vers
`doleopen2026@gmail.com`.

## Personnalisation rapide

- **Couleurs / police** : variables en haut de `css/style.css` (`:root`).
- **Textes** : directement dans les fichiers `.html`.
- **Logo** : le damier doré est en CSS (classe `.brand .mark`) — remplaçable par une image.

---

Construit pour L'Échiquier du Roy René. Contenu issu du flyer officiel du tournoi.
