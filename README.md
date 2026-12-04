# ☕ Litha Loader — Litha Espresso

Une modale de chargement accessible : une machine à café **Litha Espresso** remplit un verre pendant que votre application charge.
Vanilla JS, **zéro dépendance**, indépendante de tout framework, environ **7 ko** gzip.

**Démo en ligne :** https://menyargouhiz.github.io/coffee-loader/demo/

> Défi « Litha Coffee Loading — Faites couler le café, pas les performances ! », Nuit de l'Info 2026.

## Installation

```bash
npm install litha-loader
```

Sans outil de build, avec une balise `<script>` (expose `window.CoffeeLoader`) :

```html
<script src="https://unpkg.com/litha-loader"></script>
```

## Utilisation

```js
import { CoffeeLoader } from "litha-loader";

const loader = new CoffeeLoader({ drink: "cappuccino" });

loader.start();          // ouvre la modale (durée inconnue)
loader.setProgress(60);  // progression réelle : le verre se remplit à 60 %
loader.stop();           // le café est servi, la modale se ferme
```

### Deux modes

| Mode | Comment | Comportement |
|---|---|---|
| **Durée inconnue** | `loader.start()` | Le verre se remplit en boucle, l'écran de la machine affiche `···` |
| **Progression réelle** | `loader.setProgress(0..100)` | Le verre et la barre suivent l'avancement, l'écran affiche le pourcentage. À 100 %, la modale se ferme toute seule (`autoStop`) |

### Le plus simple : envelopper une promesse

```js
// La machine coule pendant le chargement, puis sert le café
const data = await CoffeeLoader.wrap(fetch("/api/data").then((r) => r.json()));

// Progression réelle sur plusieurs tâches : le verre se remplit à chaque tâche terminée
const [users, stats, news] = await CoffeeLoader.all([
  () => fetch("/api/users"),
  () => fetch("/api/stats"),
  () => fetch("/api/news"),
]);
```

En cas d'erreur, la modale se ferme tout de suite et l'erreur est relancée.

### Pas de clignotement

```js
new CoffeeLoader({
  showDelay: 300,   // un chargement plus court n'affiche rien
  minDuration: 900, // une fois affichée, la modale reste au moins ce temps
});
```

## Frameworks

### React

```jsx
import { CoffeeLoaderFallback, useCoffeeLoader } from "litha-loader/react";

// Pendant un chargement paresseux (React.lazy)
<Suspense fallback={<CoffeeLoaderFallback drink="cappuccino" />}>
  <Page />
</Suspense>;

// Piloté par un état
function Upload({ uploading, percent }) {
  useCoffeeLoader({ active: uploading, progress: percent, drink: "long" });
  return null;
}
```

Les liaisons React attendent 200 ms avant d'afficher, et la modale reste au moins 800 ms (Strict Mode compris).

### Vue 3

```js
import { ref } from "vue";
import { useCoffeeLoader } from "litha-loader/vue";

const loading = ref(true);
const progress = ref(0);
useCoffeeLoader(loading, { progress, drink: "espresso" });
```

### Angular, Svelte, autres

Le composant est du JavaScript natif : créez-le dans `ngOnInit` / `onMount` et appelez `destroy()` au démontage.

```ts
ngOnInit() { this.loader = new CoffeeLoader().start(); }
ngOnDestroy() { this.loader.destroy(); }
```

## API

| Méthode | Rôle |
|---|---|
| `start()` | Ouvre la modale (après `showDelay`) en mode durée inconnue |
| `setProgress(n)` | Progression de 0 à 100. Ouvre la modale si besoin ; ignoré après `stop()` |
| `setMessage(texte)` | Affiche un message fixe (arrête la rotation) |
| `stop({ immediate })` | Sert le café puis ferme. Retourne une `Promise` résolue une fois la modale fermée |
| `destroy()` | Supprime tout immédiatement (démontage), sans appeler `onDone` |
| `isOpen` | `true` tant que la modale est à l'écran |
| `state` | `"idle"`, `"pending"`, `"open"` ou `"closing"` |
| `CoffeeLoader.wrap(tâche, options)` | Affiche la modale pendant une promesse ou une fonction asynchrone |
| `CoffeeLoader.all(tâches, options)` | Progression réelle sur plusieurs tâches |

## Options

| Option | Défaut | Description |
|---|---|---|
| `drink` | `"espresso"` | `"espresso"`, `"long"` ou `"cappuccino"` (mousse de lait) |
| `lang` | `"fr"` | `"fr"` ou `"en"` |
| `tone` | `"funny"` | Messages humoristiques, ou `"classic"` |
| `title` | `"Préparation en cours"` | Titre de la modale (lu par les lecteurs d'écran) |
| `brand` | `"litha"` | Logo Litha Espresso, un texte court (ex. `"MUSÉE"`) ou `false` |
| `brandSub` | `"ESPRESSO"` | Sous-titre sous le nom de marque |
| `messages` | selon `lang` et `tone` | Vos propres messages, affichés en rotation |
| `messageInterval` | `3500` | Durée entre deux messages (ms) |
| `readyMessage` | `"Votre café est prêt !"` | Message final |
| `loadingLabel` | `"Chargement…"` / `"Loading…"` | Texte sous la barre de progression (`null` pour le masquer) |
| `showPercent` | `true` | Affiche le pourcentage (ex. `60 %`) en mode progression |
| `doneDelay` | `1200` | Durée d'affichage du café prêt avant fermeture (ms) |
| `showDelay` | `0` | Délai avant d'afficher (ms) |
| `minDuration` | `0` | Durée minimale d'affichage (ms) |
| `autoStop` | `true` | Ferme à 100 % |
| `dismissible` | `false` | Bouton « Fermer » et touche Échap |
| `beans` | `true` | Grains qui tombent de la trémie pendant l'extraction |
| `tilt` | `true` | La machine s'incline en 3D vers le pointeur (souris ou doigt) ; jamais avec `prefers-reduced-motion` |
| `sound` | `false` | Son d'écoulement et « ding » final (Web Audio, aucun fichier) |
| `soundToggle` | `false` | Bouton pour activer / couper le son |
| `colors` | couleurs Litha | Voir ci-dessous |
| `zIndex` | `9999` | Niveau d'affichage |
| `container` | `document.body` | Élément où insérer la modale |
| `onDone` | `null` | Appelée après la fermeture |

### Couleurs

Par défaut, les couleurs de Litha Espresso : vert `#165C2E`, orange `#EC971F`, crème `#FEF6EC`, encre `#000A0A`, et un vert plus clair `#2E7D4F` pour la barre de progression.

```js
new CoffeeLoader({
  colors: {
    machine: "#2b1a12",
    accent: "#d9822b",
    progress: "#2e7d4f", // barre de progression
    background: "#fffaf3",
    text: "#2b1a12",
    ink: "#1a0f0a",
    glass: "#ffffff",
  },
});
```

## Accessibilité

- `role="dialog"`, `aria-modal`, titre et message associés ; le focus entre dans la modale et revient à sa place à la fermeture.
- Tab reste dans la modale ; Échap ferme seulement si `dismissible`.
- Barre `role="progressbar"` avec `aria-valuenow` / `aria-valuetext` (absents en durée inconnue, comme le prévoit ARIA).
- Messages annoncés par `aria-live="polite"`.
- `prefers-reduced-motion` respecté : plus d'animation continue ni d'inclinaison 3D, le verre et la barre s'affichent en statique.
- Contrastes AA, boutons de 40 px de haut, responsive dès 320 px.
- Le son est désactivé par défaut et ne démarre jamais sans demande.

## Poids et performances

- Zéro dépendance ; styles injectés une seule fois par page, préfixés `clm-`.
- `dist/litha-loader.min.js` : environ 19,6 ko, **6,9 ko gzip** (SVG et CSS compris).
- Animations en CSS (transform / opacity), rien ne tourne quand la modale est fermée ; le contexte audio n'est créé que si le son est activé.

## Développement

```bash
npm install
npm test        # 26 tests (Node test runner + happy-dom), dont la vérification du contenu du paquet npm
npm run build   # dist/ (ESM minifié + version <script>)
```

Démo locale : servez le dossier (par ex. `npx serve .`) et ouvrez `/demo/`.

### Publier une version

```bash
npm version minor     # ou patch
npm publish           # build + tests automatiques avant l'envoi (prepublishOnly)
```

La démo en ligne est servie par GitHub Pages depuis la branche `main`, dossier racine : `index.html` redirige vers `demo/`, et `.nojekyll` sert les fichiers tels quels.

## Licence

MIT
