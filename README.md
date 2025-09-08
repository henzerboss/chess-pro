# Chess Pro (Expo / React Native)

A mobile chess app powered by the Stockfish chess engine. Built with Expo and React Native.

- **Repository:** https://github.com/henzerboss/chess-pro
- **Engine build used in this app:** https://github.com/henzerboss/stockfish.js/releases/tag/vNN-evsi1

> This app bundles a prebuilt Stockfish engine (WASM + JS wrapper). In accordance with GPL‑3.0, the exact corresponding sources and build scripts are publicly available at the link above.

---

## Getting Started

```bash
# Install dependencies
npm install

# Start in development
npx expo start
```

Open in:
- **Android emulator** or **iOS simulator**
- **Expo Go** (limited)
- A **development build** for full native modules support.

---

## Features

- Chess rules, legal move generation, checks/checkmates, castling, en passant, promotion
- Stockfish-powered AI with multiple difficulties
- Move hints (via stronger engine depth/skill)
- Localized UI (EN, RU, ES, IT, PT, FR, DE, ZH)
- Light/Dark/System themes
- Statistics and simple settings

---

## Engine & Licensing (Compliance)

This application bundles the **Stockfish** chess engine.

- **Upstream project:** https://stockfishchess.org
- **Upstream source:** https://github.com/official-stockfish/Stockfish
- **JavaScript/WASM port used:** https://github.com/nmrugg/stockfish.js (GPL‑3.0)
- **Exact sources for the binary shipped in this app:**  
  https://github.com/henzerboss/stockfish.js/releases/tag/vNN-evsi1

The engine is licensed under **GPL‑3.0-only**. Therefore, this repository is published under GPL‑3.0 and includes this written offer: **You may obtain the complete corresponding source code of the engine we ship** via the release link above or by contacting **support@evsi.store**.

See [`LICENSE`](./LICENSE) and [`THIRD_PARTY_LICENSES.md`](./THIRD_PARTY_LICENSES.md) for full details.

> **Note:** The Stockfish binary used in the app must always have matching public sources. When you update the embedded engine, publish a new release in your fork and update the link shown above (and in the app’s Settings → “Licenses & Credits”).

---

## Updating the bundled engine

1. Fork/maintain: https://github.com/nmrugg/stockfish.js  
2. Build your WASM/JS artifacts.
3. Create a GitHub Release in your fork with a **new tag** (e.g. `vNN-evsi2`) and attach the artifacts (`stockfish.wasm`, wrapper JS).
4. Update the constant in `src/screens/SettingsScreen.tsx`:

```ts
// Update to your new tag:
const STOCKFISH_SRC_URL =
  'https://github.com/henzerboss/stockfish.js/releases/tag/vNN-evsi1';
```

5. Rebuild and ship the app.

---

## Third‑party Assets

- **Stockfish** (engine): GPL‑3.0 (see above)
- **Font Awesome Free** icons (via `@expo/vector-icons`):  
  - Icons: **CC BY 4.0**  
  - Fonts: **SIL OFL 1.1**  
  - Code: **MIT**  
  https://fontawesome.com/license/free
- (Optional) **MaterialCommunityIcons** (via `@expo/vector-icons`): **Apache‑2.0**  
  https://github.com/Templarian/MaterialDesign

Full texts and links: [`THIRD_PARTY_LICENSES.md`](./THIRD_PARTY_LICENSES.md).

---

## Credits

- App by **evsi.store** — https://evsi.store  
  Support: **support@evsi.store**
- Stockfish authors and contributors
- nmrugg — JavaScript/WASM port

---

## License

This project is licensed under **GPL‑3.0-only**. See [`LICENSE`](./LICENSE).