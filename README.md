# Attractor Grid Visualizer

A TypeScript + Vite application for visualizing strange attractors (Clifford and De Jong) with a **seed-based generation system** that creates unique visualizations from meaningful personal data.

## ✨ Key Features

### 🌱 Seed-Based Generation

- **Generate attractors from personal data**: Use meaningful dates, numbers, and life events as seeds
- **Deterministic hashing**: Same seeds always produce the same attractor (reproducible)
- **Smart randomization**: Combines seeds in different orders for variety
- **Favorites system**: Save combinations you love and recreate them perfectly
- **Export/Import**: Share or backup your favorite seed combinations

### 🎨 Visualization

- **Grid Layout**: Display multiple attractor visualizations simultaneously
- **Snapshot Mode**: Render static images without continuous animation (default)
- **Real-time Mode**: Toggle continuous rendering for dynamic visualizations
- **Custom Parameters**: Fine-tune attractor parameters (a, b, c, d, points, ratio, alpha)
- **WebGL Rendering**: GPU-accelerated rendering using PixiJS

### 💾 Data Management

- **Favorites Storage**: Save combinations to localStorage
- **JSON Export**: Export favorite combinations as JSON files
- **Reproducibility**: Recreate any favorite deterministically from seed metadata

## Getting Started

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Build

```bash
npm run build
```

### Preview Production Build

```bash
npm run preview
```

## Usage

### 🌱 Seed-Based Generation (Recommended)

1. **Edit Seeds**: Customize `/public/seeds.json` with your meaningful data (birthdates, lucky numbers, etc.)
2. **Set Grid Size**: Choose how many variations to generate (1-12)
3. **Configure Display**: Set points, ratio, and alpha values
4. **Generate**: Click "🎲 Generate from Seeds" to create unique combinations
5. **Save Favorites**: Click "☆ Favorite" on attractors you love
6. **Export**: Save your favorites as JSON for backup/sharing

See [SEEDS.md](./SEEDS.md) for detailed documentation on the seed-based system.

### 🎨 Manual Controls

1. **Random Canvas**: Click "Add Random Canvas" to generate a visualization with random parameters
2. **Preset Grid**: Click "Load Preset Grid (6)" to display 6 pre-configured attractors
3. **Custom Parameters**: Fill in the custom parameters form and click "Add Custom Canvas"

### Render Modes

- **Snapshot (Static)**: Renders once and displays the result. Best for comparing multiple parameter sets.
- **Continuous (Real-time)**: Continuously re-renders the attractor. Resource-intensive with multiple canvases.

### Managing Grid Items

- **Remove**: Each canvas has a "Remove" button to delete it from the grid
- **Save PNG**: Export individual visualizations as PNG images
- **Clear All**: Remove all canvases from the grid at once

## Attractor Parameters

- **a, b, c, d**: Core mathematical parameters controlling the attractor's shape (-2 to 2)
- **Points**: Number of points to calculate and render (10,000 to 1,000,000)
- **Ratio**: Horizontal stretching factor (-1 to 1)
- **Alpha**: Opacity/transparency of the points (0 to 1)

## Technical Details

### Architecture

- **AttractorCanvas**: Encapsulates a single PIXI.js application with WebGL shaders
- **GridManager**: Manages multiple canvas instances and grid layout
- **Core Modules**: Pure functions for attractor calculations and equations

### Technologies

- **Vite**: Fast build tool and dev server
- **TypeScript**: Type-safe development
- **PixiJS 7**: WebGL rendering engine
- **Custom Shaders**: Vertex and fragment shaders for point rendering

## Project Structure

```
src/
  ├── main.ts              # Application entry point
  ├── AttractorCanvas.ts   # Single canvas management
  ├── GridManager.ts       # Grid and multi-canvas management
  ├── types.ts            # TypeScript interfaces and types
  ├── style.css           # Application styles
  └── core/
      ├── attractor.ts    # Point calculation logic
      └── equations.ts    # Attractor equations (Clifford, De Jong)
```

## Original Project

This is a TypeScript migration and enhancement of the original 202-club-attractors project, with added grid functionality and improved architecture.
