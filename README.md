# Security Bundle Builder

A four-step React app for configuring a Wyze home security bundle. Shoppers can mix camera models and colors, adjust quantities from either the catalog or the review panel, and save a configuration to revisit later.

Built for the EcomExperts frontend take-home. [Assignment brief](https://ecomexperts-io.notion.site/Frontend-Take-Home-Bundle-Builder-3809ca8db0d78021b013da55f3f99acc) · [Figma design](https://www.figma.com/design/JYf61etQVqeseX7oY5alGz/Frontend-Test-Figma?node-id=68-8088)

[Run locally](#run-locally) · [Try the builder](#try-the-builder) · [Implementation notes](#implementation-notes) · [Tests and production build](#tests-and-production-build)

![Desktop view with five camera cards on the left and the selected system, quantities, and bundle total on the right](docs/images/bundle-builder-desktop.png)

## Run locally

From the repository root, use **Node.js 24** and **npm**. The catalog, product images, and fonts are included in the repository. The app runs without API credentials or backend setup.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite.

## Try the builder

On a first visit, **Choose your cameras** is open. The starting bundle costs **$187.89**, with **$50.92** in savings against the **$238.81** reference price.

1. On **Wyze Cam v4**, select **Grey** and add one. White and Grey now appear on separate review rows, and the total becomes **$215.87**. The camera header still reads **2 selected** because it counts distinct models.
2. Decrease the Grey quantity in the review. Its row disappears at zero, the camera card reflects the change, and the total returns to **$187.89**.
3. Use **Next** to move through the plan, sensors, and extra protection. Each section lists its included items. Motion sensor and MicroSD card quantities are editable in the review. The required Sense Hub stays at one and ships with the bundle for free.
4. Change a quantity, choose **Save my system for later**, and refresh. The **System Saved** toast confirms the save and the browser restores the saved choices. **Checkout** is a visual placeholder for this prototype.

On desktop, the review sits beside the builder. On phones, it follows the four steps in the same page. Keyboard users can move through every step, and **Next** moves focus to the newly opened section.

## Implementation notes

| Decision | How it works |
| --- | --- |
| Product data | Local JSON defines camera variants, product links, included items, and prices. Each camera’s **Learn More** link opens its Wyze product page. |
| Shared state | React owns one bundle state. The catalog and review update the same quantities, and the app derives selected counts, line totals, and savings from them. |
| Pricing | Calculations use integer cents. The total includes one month of Cam Unlimited. Free shipping is displayed separately. |
| Design assumptions | The Pan v3 card shows $34.98, while the design’s review shows $47.98 for two. The review uses an inferred $23.99 bundle unit price. The $19.19/month financing example appears only at the reference total. |
| Persistence | An explicit save writes the bundle to localStorage in the current browser. If saved data is unreadable, the app opens with the starting bundle. |

### Where to look in the code

| Path | Responsibility |
| --- | --- |
| [App.tsx](src/App.tsx) | Owns bundle state, accordion navigation, and focus between steps. |
| [data/](src/data/) | Camera catalog, included items, and review display values. |
| [features/cameras/](src/features/cameras/) | Camera cards, color selection, and component-specific CSS Modules. |
| [features/builder/](src/features/builder/) | Additional steps, quantity updates, storage, and pricing calculations. |
| [features/review/](src/features/review/) | Grouped review rows, totals, shipping, and save feedback. |
| [components/](src/components/) | Quantity controls and navigation buttons shared across features. |
| [styles/](src/styles/) | Global typography, colors, and focus styles. |

## Tests and production build

| Command | What it checks |
| --- | --- |
| `npm test` | Runs interaction tests with Vitest and React Testing Library, including variant quantities, keyboard focus on step changes, saved configurations, and reference totals. |
| `npm run lint` | Checks the source with Oxlint. |
| `npm run build` | Type-checks the TypeScript project and creates the Vite production build in `dist/`. |
| `npm run preview` | Serves the production build locally after `npm run build`. |
