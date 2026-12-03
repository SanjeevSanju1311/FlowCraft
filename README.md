<div align="center">

# FlowCraft

**Turn Complex Ideas Into Clear Visual Flows.**

A modern, high-craft browser-based visual diagramming studio and flowchart editor built with React, TypeScript, React Flow, Tailwind CSS v4, and IndexedDB persistence.

</div>

---

## Overview

**FlowCraft** provides a fast, precision-crafted visual workspace for designing flowcharts, software architectures, UML diagrams, database designs, DevOps pipelines, and business processes directly in your browser. Every diagram, uploaded image asset, version snapshot, and custom canvas background is saved automatically to IndexedDB with zero external backend required.

---

## Key Features

### Interactive Flowchart Canvas
- **Drag-and-Drop & Click-to-Add Editing**: Drop shapes, icons, or images onto the canvas, resize with crisp selection handles, multi-select, lock/unlock, duplicate, and edit labels inline.
- **Smart Draggable Connectors**: Link nodes from any of 4 handles in loose connection mode, choose orthogonal/smoothstep, straight, or curved paths, drag orthogonal edge midpoints to adjust routing cleanly, and style arrow heads, line weights, dash patterns, and Yes/No branch labels.
- **Navigation & Precision Controls**: Smooth zoom (`20%`–`250%`), fit-to-screen, centered bottom horizontal pan bar, snap-to-grid guides, minimap preview, and multi-select alignment/distribution tools.
- **Automatic Graph Layout**: One-click **Top-to-Bottom** and **Left-to-Right** layouts powered by **Dagre** with intelligent horizontal/vertical handle routing.

### Organized Shape, Icon & Upload Libraries
- **14 Standard Flowchart Shapes**: Start/End Terminator, Process, Decision, Input/Output, Document, Multi-Document, Database, Manual Input, Preparation, Delay, Connector, Off-Page Connector, Subprocess, and Annotation — styled cleanly in high-contrast black-and-white defaults with full color/typography controls.
- **145 Icons Across 16 Categories**: Built-in Lucide icon library organized by category and live search:
  - User & Identity, Authentication & Security, Server & Backend, Programming & Development
  - Network & Infrastructure, Business & Organization, Communication & Messaging
  - Input, Output & File, Payment & E-commerce, General Process & Status
  - UML, Cloud Architecture, DevOps, Cybersecurity, Database Design, Mobile Application
- **Image Uploads & Reusable Asset Library**:
  - Upload **PNG, JPG, JPEG, SVG, and WebP** via file picker, drag-and-drop onto the canvas, or `Ctrl+V` clipboard paste (supports multi-file upload).
  - Edit image nodes on canvas: resize, rotate, crop (`ImageCropModal`), duplicate, adjust borders, corner radius, opacity, above/below labels, lock state, and connect edges to/from images.
  - Reuse or delete previously uploaded assets across diagrams via the searchable **Uploads** tab stored in IndexedDB.

### Canvas Background Customization
Dedicated **Background** controls in the Properties Sidebar saved per diagram:
- **Solid Color**: Color picker, HEX/RGB inputs, and curated swatches.
- **Gradient**: Linear or radial gradients with multi-color stops, direction, and angle controls.
- **Image Background**: Upload PNG/JPG/WebP persisted in IndexedDB with opacity, scale, position, fit mode, and repeat options.
- **Patterns**: Dot grid, square grid, horizontal lines, and vertical lines.
- **Visibility & Reset**: Toggle background visibility on/off or reset cleanly without interfering with node/edge selection.

### FlowCraft AI Assistant
Built-in **FlowCraft AI Assistant** accessible from the floating trigger or Editor toolbar:
- **Prompt-to-Diagram Blueprints**: Generate structured workflows for CI/CD pipelines, REST API lifecycles, authentication flows, cache-aside patterns, checkout flows, and algorithms.
- **Arrow Syntax Parser**: Convert shorthand syntax such as `"Start -> Validate -> Valid? -> Yes: Save -> End | No: Error -> End"` directly into formatted shapes and routed connectors.
- **Live Graph Audit & Narration**: Inspect active diagrams for missing terminators or unlabeled decision branches, summarize flows, and trigger one-click clean palettes or auto-layout.

### Exports, Versioning & Local Workspace
- **Multi-Format Export**: Export diagrams as **PNG** (transparent or custom/white background), **JPEG**, scalable vector **SVG**, auto-fitted **PDF** (`jsPDF`), or full editable **JSON** backups (including uploaded images and background configuration).
- **Dashboard & Project Management**: Organize diagrams into folders, star favorites, search across titles and node content, duplicate, import JSON, and restore saved snapshots from **Version History**.
- **Autosave & Undo/Redo**: Multi-step undo/redo history stack paired with debounced IndexedDB autosave across `diagrams`, `folders`, `versions`, and `images` tables.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| **Framework** | React 19, TypeScript |
| **Build Tool** | Vite 8 |
| **Styling & Motion** | Tailwind CSS v4 (`@tailwindcss/vite`), Motion (`motion/react`) |
| **Diagram Engine** | React Flow (`@xyflow/react` v13), Dagre (`dagre`) |
| **State & Storage** | Zustand (`zustand`), Dexie / IndexedDB (`dexie`) |
| **Icons & Typography** | Lucide React (`lucide-react`), Bricolage Grotesque, Instrument Sans, JetBrains Mono |
| **Export Pipeline** | `html-to-image`, `jspdf` |
| **Routing** | React Router (`react-router-dom` v7) |

---

## Application Routes

| Route | View | Description |
| --- | --- | --- |
| `/` | Home | Landing overview, interactive hero preview, showcase, templates, and FAQ |
| `/editor` | Editor | New blank canvas with Shape/Icon/Upload library, toolbar, and Properties panel |
| `/editor/:id` | Editor (Saved) | Opens an existing IndexedDB diagram by ID |
| `/templates` | Templates | Browse and clone 11 categorized flowchart templates |
| `/dashboard` | Dashboard | Folder organization, search, favorites, import/export JSON backups |
| `/about` | About | Overview of FlowCraft architecture and visual workflow design |
| `/help` | Help | Getting started guides, shape reference, and keyboard shortcuts |
| `/privacy` | Privacy | Client-side storage and data handling details |

---

## Project Structure

```text
flowcraft/
├── index.html                        # Entry HTML, Google Fonts & favicon links
├── public/
│   ├── favicon.svg                   # FlowCraft SVG icon
│   └── favicon.ico                   # Fallback ICO favicon
├── src/
│   ├── App.tsx                       # Router, global assistant trigger & toast container
│   ├── index.css                     # Tailwind CSS v4 @theme tokens, animations & utilities
│   ├── main.tsx                      # React root mount
│   ├── components/
│   │   ├── assistant/                # AI Assistant drawer & actions
│   │   ├── canvas/                   # FlowCanvas, FlowchartEdge & CanvasBackgroundLayer
│   │   ├── common/                   # Logo, DiagramThumbnail, ErrorBoundary & toasts
│   │   ├── landing/                  # HeroEditorPreview, ProductShowcasePreview & FaqAccordion
│   │   ├── layout/                   # MarketingLayout & Footer
│   │   ├── modals/                   # Export, ImageCrop, Confirm, Shortcuts & VersionHistory modals
│   │   ├── navigation/               # Navbar
│   │   ├── panels/                   # ShapeLibrarySidebar & PropertiesPanel
│   │   ├── shapes/                   # FlowchartNode SVG & icon/image renderers
│   │   └── toolbar/                  # EditorToolbar
│   ├── data/
│   │   ├── assistantDataset.ts       # Software blueprints & knowledge articles
│   │   ├── icons.ts                  # 145 Lucide icons across 16 categories
│   │   ├── shapes.ts                 # 14 standard flowchart shape definitions & color presets
│   │   └── templates.ts              # 11 pre-built flowchart templates
│   ├── hooks/
│   │   ├── useAutoSave.ts            # Debounced IndexedDB persistence
│   │   └── useKeyboardShortcuts.ts   # Editor hotkeys & clipboard image paste
│   ├── pages/                        # Home, Editor, Dashboard, Templates, About, Help, Privacy
│   ├── services/                     # database, diagramService, exportService, imageService,
│   │                                 # importService, templateService, localAssistantService
│   ├── store/                        # appStore.ts & editorStore.ts (Zustand)
│   ├── types/                        # TypeScript interfaces for nodes, edges, diagrams & backgrounds
│   └── utils/                        # helpers.ts, layout.ts (Dagre), validation.ts
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## Getting Started

### Prerequisites
- **Node.js** 18+ (recommended Node 20 or 22)
- **npm**

### Installation

```bash
git clone https://github.com/SanjeevSanju1311/FlowCraft.git
cd FlowCraft
npm install
```

> If you hit peer dependency resolution warnings with your npm version, run:
> ```bash
> npm install --legacy-peer-deps
> ```

### Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Starts Vite development server on `http://localhost:3000` |
| `npm run lint` | Runs TypeScript type-checking (`tsc --noEmit`) |
| `npm run build` | Builds optimized production bundle into `dist/` |
| `npm run preview` | Previews the production build locally |

---

## Keyboard Shortcuts (Editor)

| Shortcut | Action |
| --- | --- |
| `Ctrl / Cmd + S` | Save diagram & snapshot |
| `Ctrl / Cmd + Z` | Undo |
| `Ctrl / Cmd + Y` / `Ctrl + Shift + Z` | Redo |
| `Ctrl / Cmd + C` / `V` / `D` | Copy / Paste / Duplicate selection |
| `Ctrl / Cmd + V` (image on clipboard) | Paste image directly onto canvas |
| `Ctrl / Cmd + A` | Select all nodes |
| `Delete` / `Backspace` | Delete selected nodes or connectors |
| `Escape` | Exit inline text editing or clear selection |
