<div align="center">

# COMMON THREAD

**A mock streetwear store: try on outfits in 3D and get your recommended size.**

[**View live site**](https://xyz-ndwl.github.io/common-thread/) · [Features](#features) · [Getting started](#getting-started) · [How sizing works](#how-sizing-works)

![React](https://img.shields.io/badge/React_18-1a1a1a?style=flat-square&logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite_6-1a1a1a?style=flat-square&logo=vite&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-1a1a1a?style=flat-square&logo=threedotjs&logoColor=white)
![CSS](https://img.shields.io/badge/CSS-1a1a1a?style=flat-square&logo=css&logoColor=white)

</div>

![COMMON THREAD home page with the headline Street Basics](docs/screenshots/hero.webp)

> COMMON THREAD is a fictional brand made for my portfolio. Accounts and checkout are demos, and nothing is for sale.

## About

It's hard to know how clothes will fit when you shop online. COMMON THREAD compares your height, weight and chest with each garment's own measurements, then recommends a size and explains the fit. In the Fitting Room, you can also see outfits on a 3D model and turn them around before you add them to your bag.

## Features

| | |
|---|---|
| **3D Fitting Room** | Pick one of six outfits, rotate the available 3D looks, and add the whole outfit to your bag |
| **Recommended size** | Enter your measurements once and see your size on every product |
| **Fit verdict** | Tight, regular, relaxed or oversized, with a short explanation |
| **Shop** | 11 products, category tabs, color swatches, search and quick view |
| **Guest bag** | Shop without an account; your bag moves to your account when you log in |
| **Responsive** | Designed for desktop, tablet and phone |

## Screenshots

### Fitting Room

![Fitting Room showing a 3D model wearing the Off Duty outfit](docs/screenshots/fitting-room.webp)

### Shop

![Shop page with a recommended size selected on each product](docs/screenshots/shop.webp)

| Quick view | Lookbook |
|---|---|
| ![Quick view of the Football Jersey 23](docs/screenshots/quick-view.webp) | ![Lookbook with six angled model photos](docs/screenshots/lookbook.webp) |

### Mobile

| Home | Shop | Fitting Room |
|---|---|---|
| <img src="docs/screenshots/mobile-hero.webp" width="260" alt="Home page on a phone"> | <img src="docs/screenshots/mobile-shop.webp" width="260" alt="Shop on a phone"> | <img src="docs/screenshots/mobile-fitting-room.webp" width="260" alt="Fitting Room on a phone"> |

## Built with

- **React 18** and **Vite 6** for the interface and build
- **Three.js** for the 3D viewer, loaded only when there is a model to show
- **Plain CSS**, split into one file per section
- **React Context** for the bag, account and fitting state
- **localStorage** to remember the bag, measurements and demo account
- **Node test runner** for the sizing logic and product data

## Getting started

You need [Node.js](https://nodejs.org) 22 or newer.

```bash
git clone https://github.com/xyz-ndwl/common-thread.git
cd common-thread
npm install
npm run dev
```

Then open http://localhost:5173.

| Command | What it does |
|---|---|
| `npm run dev` | Start the development server |
| `npm test` | Run the tests |
| `npm run build` | Build the site into `dist/` |
| `npm run preview` | Preview the built site |

Rollup is replaced with its WebAssembly version in `package.json` because some Windows computers block the native one. Keep that override.

## How sizing works

The logic is in [`src/lib/fit.js`](src/lib/fit.js).

1. Height and weight are used to estimate the chest, waist and hips. If you enter your chest, that number is used instead.
2. For each size, the garment is compared with your body. The difference is called **ease**, or how much room there is.
   - Tops and outerwear: garment chest × 2, minus your chest
   - Bottoms: garment hip, minus your hips
3. The size closest to the garment's ideal ease is recommended. Sizes that would be too tight are ranked much lower.

| Ease | Verdict |
|---|---|
| Less than 4 cm | Tight |
| 4 to less than 16 cm | Regular |
| 16 to less than 34 cm | Relaxed |
| 34 cm or more | Oversized |

For bottoms, the waist and length are also checked. A waist that is too small counts as tight.

## Project structure

```
src/
  data/products.js    products, prices, measurements and outfits
  context/            bag, account and fitting state
  lib/                sizing logic, 3D viewer, demo login, storage
  hooks/              scroll reveal, active menu link, anchor scrolling
  components/         header, footer, bag, dialogs, quick view, size form
  sections/           Hero, Categories, Shop, Lookbook, Why, Contact
    fit/              Fitting Room
  styles/             one CSS file per section
tests/                sizing and product data tests
public/assets/        photos and 3D models
```

## 3D looks

Each outfit has one `.glb` file per fit in `public/assets/models/clothes/`. If a look has no model yet, the Fitting Room shows the base body, and sizes and the bag still work.

| Look | Men | Women |
|---|:---:|:---:|
| Base body | ✓ | ✓ |
| Off Duty | ✓ | Coming soon |
| Mono | ✓ | Coming soon |
| Pit Lane | ✓ | Coming soon |
| Game Day | Coming soon | Coming soon |
| After Dark | Coming soon | Coming soon |
| Finish Line | Coming soon | Coming soon |

<details>
<summary><b>Add a product</b></summary>

1. Save each color's photo as two WebP files in `public/assets/photos/products/`: `name.webp` (1000 px) and `name-500.webp` (500 px).
2. Copy a product in `src/data/products.js`, then change its `id`, `name`, `price`, `category`, `colors`, `sizes` and `idealEase`.
3. Add `isNew: true` to show the New tag.

All sizes are in centimeters. For tops, `chest` is measured flat from pit to pit. For bottoms, `waist` and `hip` are measured all the way around.

</details>

<details>
<summary><b>Add a 3D look</b></summary>

1. Make a `.glb` of a person wearing the full outfit. Aim for about 80,000 triangles and 2048 px textures, or around 3 MB.
2. Save it in `public/assets/models/clothes/` as `<look-id>-men.glb` or `<look-id>-women.glb`.
3. Add `"masc"` or `"fem"` to that look's `fits` in `src/data/products.js`.

The viewer scales and centers the model automatically.

</details>

<details>
<summary><b>Change the brand or colors</b></summary>

- Name, tagline, email and Instagram: `src/brand.js`
- Colors: the top of `src/styles/base.css`
- Free shipping amount: `FREE_SHIP` in `src/context/ShopContext.jsx`

</details>

## About the demo login

There is no server. Accounts are saved only in your browser, and passwords are hashed before they are stored. This is fine for a demo, but not for a real store, so don't use a real password.

---

<div align="center">

Made by [xyz-ndwl](https://github.com/xyz-ndwl)

</div>
