# 📻 RadioWave — Site Radio Moderne

Application radio web complète construite avec **React + TypeScript + Vite**.

## 🚀 Installation & Lancement

```bash
# 1. Aller dans le dossier
cd radio-app

# 2. Installer les dépendances
npm install

# 3. Lancer en développement
npm run dev

# 4. Ouvrir dans le navigateur
# http://localhost:5173
```

## 🏗️ Build Production

```bash
npm run build
npm run preview
```

## 📁 Structure du projet

```
src/
├── components/
│   ├── AudioPlayer.tsx     ← Lecteur sticky en bas (play/pause/volume/visualizer)
│   ├── BackgroundBlobs.tsx ← Blobs décoratifs animés
│   ├── Navbar.tsx          ← Navigation responsive
│   ├── NewsCard.tsx        ← Carte actualité
│   ├── ShowCard.tsx        ← Carte émission
│   └── StationCard.tsx     ← Carte station cliquable
├── pages/
│   ├── HomePage.tsx        ← Accueil avec hero, stations, émissions, news
│   ├── LivePage.tsx        ← Toutes les stations avec filtres par genre
│   ├── NewsPage.tsx        ← Actualités avec recherche et catégories
│   ├── ShowsPage.tsx       ← Émissions + grille horaire du jour
│   └── AboutPage.tsx       ← À propos, équipe, contact
├── hooks/
│   └── usePlayer.ts        ← Hook audio (play/pause/volume/mute)
├── data/
│   └── index.ts            ← Stations, news, émissions (mock data)
├── types/
│   └── index.ts            ← Types TypeScript
├── App.tsx                 ← Router + PlayerContext
├── main.tsx                ← Entrée React
└── index.css               ← Design system (variables CSS, animations)
```

## 🎨 Design

- **Thème** : Dark moderne, gradient dynamique
- **Fonts** : Syne (display) + DM Sans (body)
- **Couleurs** : Noir profond + Accent rouge/rose + Violet
- **Animations** : Blobs, barres audio, fade-up, ticker news

## 🔊 Lecteur Audio

- Lecture de flux radio en streaming (via `<Audio>` HTML5)
- Play / Pause par station
- Contrôle du volume + mute
- Visualiseur de barres animées
- Barre de progrès en bas persistante

## 📱 Responsive

- Menu burger sur mobile
- Grilles adaptatives avec `auto-fill`
- Player simplifié sur petits écrans

## 🔧 Personnalisation rapide

### Ajouter une station
Dans `src/data/index.ts`, ajouter un objet dans le tableau `stations` :
```ts
{
  id: '7',
  name: 'Ma Nouvelle Station',
  genre: 'Hip-Hop',
  description: 'Description…',
  streamUrl: 'https://votre-flux-radio.com/stream',
  coverImage: 'https://image.jpg',
  color: '#FF6B6B',
  listeners: 5000,
  isLive: true,
  currentShow: 'Mon Émission',
  frequency: '99.9 FM',
}
```

### Changer les couleurs
Dans `src/index.css`, modifier les variables CSS :
```css
--accent: #FF4D6D;       /* Couleur principale */
--accent-2: #7B61FF;     /* Couleur secondaire */
--bg-primary: #0A0A0F;   /* Fond global */
```

## 🌐 Flux radio réels recommandés

Pour des flux stables et gratuits :
- **Radio Paradise** : `https://stream.radioparadise.com/mp3-128`
- **SomaFM** : `https://ice1.somafm.com/groovesalad-128-mp3`
- **DI.FM** : Disponible avec abonnement

> **Note** : Certains flux peuvent bloquer les requêtes CORS depuis le navigateur. 
> Pour la production, utilisez un proxy ou des flux qui autorisent les origines cross-domain.