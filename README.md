# ☕ Coffee Loader

Une modale de chargement accessible : une machine à café remplit un verre pendant que votre application charge. Vanilla JS, **zéro dépendance**, indépendante de tout framework.

**Démo en ligne :** _ajoutez ici l'URL de votre démo_

## Installation

```bash
npm install hamroun-coffee-loader
```

## Utilisation

```js
import { CoffeeLoader } from "hamroun-coffee-loader";

const loader = new CoffeeLoader({ drink: "cappuccino" });

loader.start();          // ouvre la modale (durée inconnue)
loader.setProgress(60);  // progression réelle : le verre se remplit à 60 %
loader.stop();           // café prêt, la modale se ferme
```

### Deux modes

| Mode | Comment | Comportement |
|---|---|---|
| **Indéterminé** | `loader.start()` | Le verre se remplit en boucle |
| **Progression réelle** | `loader.setProgress(0..100)` | Le verre suit l'avancement. À 100 %, la modale se ferme toute seule (`autoStop`) |

### Exemple avec un vrai chargement

```js
const loader = new CoffeeLoader({ drink: "espresso" }).start();
await fetch("/api/data");
await loader.stop(); // retourne une Promise, résolue une fois la modale fermée
```

## API

| Méthode | Rôle |
|---|---|
| `start()` | Ouvre la modale en mode indéterminé |
| `setProgress(n)` | Définit la progression (0 à 100). Ouvre la modale si besoin |
| `setMessage(texte)` | Affiche un message fixe (arrête la rotation des messages) |
| `stop({ immediate })` | Termine l'animation puis ferme. Retourne une `Promise` |
| `destroy()` | Supprime tout immédiatement (démontage d'un composant) |
| `isOpen` | `true` si la modale est ouverte |

## Options

| Option | Défaut | Description |
|---|---|---|
| `drink` | `"espresso"` | `"espresso"`, `"long"` ou `"cappuccino"` |
| `title` | `"Préparation en cours"` | Titre de la modale (lu par les lecteurs d'écran) |
| `brand` | `"Litha"` | Nom de marque en grand sur la machine |
| `brandSub` | nom de la boisson | Sous-titre sous le nom de marque |
| `messages` | 4 messages | Messages affichés en rotation |
| `messageInterval` | `4000` | Durée entre deux messages (ms) |
| `readyMessage` | `"Votre café est prêt !"` | Message final |
| `loadingLabel` | `"Chargement…"` | Texte sous la barre de progression (`null` pour le masquer) |
| `showPercent` | `true` | Affiche le pourcentage (ex. `60 %`) en mode progression |
| `doneDelay` | `1200` | Durée d'affichage du café prêt avant fermeture (ms) |
| `autoStop` | `true` | Ferme à 100 % |
| `dismissible` | `false` | Ajoute un bouton « Fermer » et la touche Échap |
| `colors` | voir ci-dessous | Couleurs de la machine |
| `onDone` | `null` | Fonction appelée après la fermeture |

### Personnaliser les couleurs

```js
new CoffeeLoader({
  colors: {
    machine: "#2b1a12",
    accent: "#a8741f",
    progress: "#2e7d4f", // barre de progression
    glass: "#fdf6ec",
    background: "#fffaf3",
    text: "#2b1a12",
  },
});
```

## Accessibilité

- `role="dialog"`, `aria-modal`, titre associé et focus géré (restauré à la fermeture)
- Barre de progression avec `role="progressbar"` et `aria-valuenow`
- Messages annoncés via `aria-live="polite"`
- `prefers-reduced-motion` respecté : plus d'animation continue, le verre et la barre s'affichent en statique
- Contrastes élevés, responsive dès 320 px

## Compatibilité frameworks

Le composant est du JavaScript natif : créez-le dans un `useEffect` (React), `onMounted` (Vue) ou `ngOnInit` (Angular), et appelez `destroy()` au démontage.

```js
// React
useEffect(() => {
  const loader = new CoffeeLoader().start();
  return () => loader.destroy();
}, []);
```

## Licence

MIT