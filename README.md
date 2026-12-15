# Solution Hub

React + Vite + TypeScript + Tailwind build of the **Solution Hub** Figma file
(section `Solution hub`, node 25:2906), with these frames:

| Figma frame | Route |
|---|---|
| My Work | `/my-work` |
| My Work + flyout | `/my-work?pursuit=JO-9477703&title=…` |
| Board | `/board` |
| Board + flyout | `/board?pursuit=…&title=…` |

## Run it
```bash
npm install
npm run dev        # http://localhost:5173
```

## Put it on GitHub and open it in VS Code
```bash
git init && git add . && git commit -m "Solution Hub from Figma"
git branch -M main
git remote add origin https://github.com/<you>/solution-hub.git
git push -u origin main
```
Create the empty repo on github.com first. Then in VS Code: **File → Open Folder**,
or **Source Control → Clone Repository**.

## Where things are
| Path | What |
|---|---|
| `tailwind.config.js` | Design tokens from Figma styles (colors, Open Sans type scale) |
| `src/index.css` | Shared component classes: `.btn-outline`, `.panel`, `.row` |
| `src/data.ts` | All copy and demo data from the frames; replace it with API calls |
| `src/components/` | `Header`, `Sidebar`, `Flyout`, `Icons`, `ui` (StatusTag, Tag, Progress, Pagination, Panel) |
| `src/pages/` | `MyWork.tsx`, `Board.tsx` |

## Interactions
- **Prototype links:** clicking a row or **OPEN** on My Work, or any Board card, opens the
  Pursuit Details flyout. The state lives in the URL so it can be shared; Esc or ✕ closes it.
- **Hover/focus:** rows highlight, cards lift, outline buttons fill blue. Keyboard focus rings show throughout.
- **Nudge / Nudge all** change to a sent state. **Review & Close** resolves the Jupiter warning.
- **Sidebar:** the » button expands it to show labels. On mobile it becomes a drawer opened from the header menu.
- **Responsive:** summary cards go 4 → 2 → 1 columns, panels stack, and the board scrolls sideways.
- **Entrance animations** are staggered, and are turned off when the OS has reduced motion enabled.

## Notes
- **Icons** are drawn inline in `src/components/Icons.tsx` to match the Figma set, because the
  Figma asset export couldn't be downloaded when this was generated. To use the originals,
  export each one as SVG from Figma Dev Mode and swap it in.
- The **logo** is a styled wordmark. Swap in an exported logo SVG if you prefer.
- Fixed a typo from the design: "2 days go" → "2 days ago".
