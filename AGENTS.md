<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- The charging decision is a line-for-line TypeScript translation of the user's Streamlit `app.py` in `src/lib/charging.ts` (pure functions, constants named as in app.py, Python-style `pyRound` for cents); `src/lib/charging.test.ts` pins its values. Why: the user's original math must stay identical; change it only if app.py changes.
- Optional vehicle estimates (`src/lib/vehicle.ts`) and the user-recorded session log (`src/lib/session-log.ts`) are separate modules that never feed into the decision logic. Why: the user asked to keep them apart from the original recommendation.
- Every displayed number carries a `DataTag` (calculated / estimate / recorded / simulated). Why: the app is a decision-support simulator, not a charger controller, and sources must be distinguishable.
- The app is a static frontend: no server functions, server routes, or backend; `/` is prerendered in `vite.config.ts`, and user data (vehicle settings, sessions) lives only in localStorage, read inside `useEffect`. Why: target is GitHub Pages hosting and SSR/prerender must stay deterministic.
- Public asset URLs are built from `import.meta.env.BASE_URL`. Why: the app will be served from a sub-path (`/ev-optimizer/`) once a base path is configured at deploy time.
- Live state comes from `useOptimizer` (timers only inside `useEffect`). Why: keeps prerender deterministic and lets the build exit.
