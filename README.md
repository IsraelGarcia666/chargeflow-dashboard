# VoltReal ⚡

**Home and private-premises EV charging decisions, made clearer.**

VoltReal is a responsive energy dashboard that helps drivers explore the best times to charge an electric vehicle **at home or on private premises**, especially where **solar panels are installed**. It brings together electricity prices, distribution tariffs, solar generation, and charging demand in a visual decision-support simulator. Solar panels are not required, but having them allows users to explore charging with their own solar production. **It is not intended for public charging stations or public charging networks.**

![VoltReal's cinematic EV-themed background](public/Background_2.png)

> **Project status:** Active development. The dashboard works locally; public deployment is being prepared.

## What VoltReal does

- **Charging guidance:** Presents a **BEST / GOOD / WAIT** recommendation based on the entered conditions.
- **Energy and cost estimates:** Combines electricity prices, distribution charges, solar production, and EV charging demand.
- **24-hour simulation:** Helps explore how charging conditions change throughout the day.
- **Session history:** Provides a place to record and review charging sessions.
- **Responsive dashboard:** Designed for desktop and mobile, with a cinematic EV-inspired background.

**Important:** VoltReal is a **decision-support simulator**, not a live charger controller. It does not currently connect directly to a car, charger, or electricity provider. Results depend on the data and assumptions used and should be treated as estimates, not guarantees.

## Background

VoltReal grew out of my original Python and Streamlit project, [EV Charging Optimizer](https://github.com/IsraelGarcia666/EV-Charging-Optimizer). The original project explored how solar production, electricity prices, distribution tariffs, and charging requirements influence the best time to charge an EV.

The newer VoltReal interface was developed with [Lovable](https://lovable.dev/) and is being refined locally in VS Code. The goal is to combine practical energy calculations with a more engaging, retro-futuristic interface.

## Technology

- React and TypeScript
- TanStack Start
- Vite
- Tailwind CSS
- Node.js and npm for local development
- Nitro / Cloudflare Workers build configuration

## Run locally

Install [Node.js](https://nodejs.org/) and npm, then clone the repository:

```bash
git clone https://github.com/IsraelGarcia666/chargeflow-dashboard.git
cd chargeflow-dashboard
npm ci
npm run dev
```

Open the local address printed in your terminal (currently typically `http://localhost:8080/`).

To create a production build:

```bash
npm run build
```

**Deployment note:** The current project generates a server-capable Cloudflare/Nitro build. It is **not yet a static GitHub Pages deployment**. Hosting and the intended `/ev-optimizer/` path are still being worked out.

## Security and development status

The project is under active development. Dependency audit warnings, including an upstream `picomatch` advisory, are being tracked and should be reviewed before public deployment. A successful build does not by itself mean all security issues are resolved.

## Credits

**Created and developed by Israel Garcia Real**  
Business Information Technology student, Laurea University of Applied Sciences  
Portfolio: [israelgarciareal.dev](https://www.israelgarciareal.dev/)

Original charging-optimization concept and Python/Streamlit project: Israel Garcia Real. VoltReal's initial interface was built with assistance from Lovable and subsequently customized and developed locally.
