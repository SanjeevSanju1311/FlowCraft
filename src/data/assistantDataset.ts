import type { ShapeType } from '../types/diagram';

export interface KnowledgeArticle {
  id: string;
  domain: 'FlowCraft Project' | 'Flowchart Standards' | 'Software Engineering' | 'System Architecture' | 'Business Workflows';
  title: string;
  keywords: string[];
  summary: string;
  bullets: string[];
}

export interface BlueprintNodeSpec {
  id: string;
  shape: ShapeType;
  label: string;
}

export interface BlueprintEdgeSpec {
  source: string;
  target: string;
  label?: string;
}

export interface LocalFlowBlueprint {
  id: string;
  title: string;
  domain: string;
  keywords: string[];
  description: string;
  nodes: BlueprintNodeSpec[];
  edges: BlueprintEdgeSpec[];
}

export const KNOWLEDGE_DATASET: KnowledgeArticle[] = [
  {
    id: 'kb-flowcraft-overview',
    domain: 'FlowCraft Project',
    title: 'FlowCraft Architecture & Local Privacy Model',
    keywords: ['flowcraft', 'project', 'how it works', 'privacy', 'local', 'storage', 'indexeddb', 'offline', 'api key', 'data', 'architecture'],
    summary:
      'FlowCraft is a 100% browser-based visual diagramming application. All diagrams, folders, and version snapshots are persisted locally in IndexedDB (via Dexie.js), while UI preferences live in localStorage.',
    bullets: [
      'Zero external backend calls and zero external API keys — your diagrams never leave your device.',
      'Autosave debounces edits automatically so refreshing the browser restores your exact nodes, edges, and zoom viewport.',
      'Use JSON export or Workspace Backup on the Dashboard to move diagrams between browsers or computers.',
    ],
  },
  {
    id: 'kb-flowcraft-shapes',
    domain: 'Flowchart Standards',
    title: 'ISO 5807 Standard Flowchart Shapes in FlowCraft',
    keywords: ['shape', 'shapes', 'symbol', 'symbols', 'diamond', 'parallelogram', 'cylinder', 'terminator', 'subprocess', 'iso', 'meaning', 'when to use'],
    summary:
      'FlowCraft includes 14 standard diagramming symbols designed around ISO 5807 conventions so technical and business readers interpret every step unambiguously.',
    bullets: [
      'Start / End (Terminator): Marks entry and exit boundaries of a workflow or algorithm.',
      'Process (Rectangle): Represents a single action, calculation, or state change.',
      'Decision (Diamond): Evaluates a boolean condition with clearly labeled Yes/No or True/False outgoing branches.',
      'Input / Output (Parallelogram) & Manual Input: Shows data read/displayed or entered by a human.',
      'Database (Cylinder), Document & Multiple Documents: Captures persistence layers and generated files/reports.',
      'Subprocess, Preparation, Delay, Connector & Off-page Connector: Structures modular routines, setup loops, waits, and page jumps.',
    ],
  },
  {
    id: 'kb-flowcraft-shortcuts',
    domain: 'FlowCraft Project',
    title: 'FlowCraft Keyboard Shortcuts & Editing Speed',
    keywords: ['shortcut', 'shortcuts', 'hotkey', 'hotkeys', 'keyboard', 'undo', 'redo', 'copy', 'paste', 'duplicate', 'zoom', 'select all'],
    summary:
      'Use desktop-grade keyboard shortcuts in the FlowCraft editor to build diagrams without leaving the keyboard.',
    bullets: [
      'Ctrl/Cmd + Z to Undo and Ctrl/Cmd + Shift + Z (or Ctrl + Y) to Redo.',
      'Ctrl/Cmd + C to Copy, Ctrl/Cmd + V to Paste, and Ctrl/Cmd + D to Duplicate selected nodes.',
      'Delete / Backspace removes selected shapes or connectors; Escape clears selection.',
      'Ctrl/Cmd + A selects all elements; Ctrl/Cmd + S saves immediately; Ctrl/Cmd + Plus/Minus zooms.',
      'Double-click any shape to edit its label directly on the canvas.',
    ],
  },
  {
    id: 'kb-flowcraft-exports',
    domain: 'FlowCraft Project',
    title: 'Exporting & Importing Diagrams',
    keywords: ['export', 'import', 'download', 'png', 'jpeg', 'jpg', 'svg', 'pdf', 'json', 'backup', 'restore', 'share', 'transparent'],
    summary:
      'FlowCraft renders exports directly in the browser from the live canvas so you can embed diagrams in docs, slides, or code repositories.',
    bullets: [
      'PNG: High-resolution raster image with optional transparent or crisp white background.',
      'JPEG: Lightweight flattened image on a white background.',
      'SVG: Resolution-independent vector graphic ideal for technical documentation and web embeds.',
      'PDF: Auto-fitted landscape or portrait A4 sheet with title header.',
      'JSON: Lossless diagram file you can re-import later without overwriting existing diagrams.',
    ],
  },
  {
    id: 'kb-flowcraft-layout',
    domain: 'FlowCraft Project',
    title: 'Automatic Layout, Alignment & Smart Guides',
    keywords: ['layout', 'auto layout', 'arrange', 'align', 'alignment', 'distribute', 'dagre', 'messy', 'overlap', 'tidy', 'organize', 'grid', 'snap'],
    summary:
      'FlowCraft integrates a Dagre directed-graph layout engine alongside multi-select alignment and snap-to-grid tools.',
    bullets: [
      'Click Auto-Layout (Top-to-Bottom or Left-to-Right) in the toolbar to eliminate overlaps while keeping all edges intact.',
      'Select 2+ nodes (Shift+Click or drag a selection box) to unlock Align Left/Center/Right, Align Top/Middle/Bottom, and Distribute.',
      'Lock individual nodes in the Properties panel to keep them pinned during auto-layout or dragging.',
    ],
  },
  {
    id: 'kb-software-best-practices',
    domain: 'Software Engineering',
    title: 'Software Flowcharting Best Practices',
    keywords: ['best practice', 'best practices', 'clean', 'tips', 'good flowchart', 'readable', 'review', 'standard', 'improve'],
    summary:
      'Well-structured engineering flowcharts minimize crossing edges, keep flow direction consistent, and label every decision outcome.',
    bullets: [
      'Maintain a consistent top-to-bottom (TB) or left-to-right (LR) primary reading axis.',
      'Keep every Decision diamond binary (Yes/No or True/False) and label every outgoing connector.',
      'Start every diagram with a single clear Start terminator and ensure every branch reaches a valid End or loop target.',
      'Use Subprocess blocks to hide low-level details instead of crowding 40 nodes onto one screen.',
    ],
  },
  {
    id: 'kb-auth-security',
    domain: 'System Architecture',
    title: 'Authentication & Security Workflow Patterns',
    keywords: ['auth', 'authentication', 'oauth', 'jwt', 'mfa', 'session', 'password', 'security', 'rbac', 'token'],
    summary:
      'Secure authentication diagrams model credential validation, brute-force throttling, token issuance, and fallback recovery paths.',
    bullets: [
      'Always model both happy paths (valid credentials -> MFA -> issue session) and failure paths (lockout after N failed attempts).',
      'Separate Database lookups (user/hash fetch) from Process steps (constant-time hash comparison).',
      'Ask me to generate a "Login Authentication" or "Password Reset" flowchart to insert one onto your canvas.',
    ],
  },
  {
    id: 'kb-devops-cicd',
    domain: 'System Architecture',
    title: 'CI/CD Pipeline & Deployment Workflows',
    keywords: ['ci', 'cd', 'cicd', 'deploy', 'deployment', 'devops', 'build', 'test', 'pipeline', 'rollback', 'docker', 'release'],
    summary:
      'A reliable CI/CD flowchart models automated quality gates, staging verification, canary promotion, and automated rollback on health-check failure.',
    bullets: [
      'Include explicit Decision gates after Unit Tests, Security Scans, and Staging Smoke Tests.',
      'Always wire failure branches back to Developer Notification or Automated Rollback.',
      'Ask me to "Generate a CI/CD pipeline flowchart" to add a complete deployment diagram.',
    ],
  },
  {
    id: 'kb-api-caching',
    domain: 'System Architecture',
    title: 'REST API, Caching & Resilience Patterns',
    keywords: ['api', 'rest', 'http', 'cache', 'redis', 'circuit breaker', 'retry', 'rate limit', 'microservices', 'backend'],
    summary:
      'Backend service flows clarify request validation, authentication middleware, cache hit/miss branching, database persistence, and structured error codes.',
    bullets: [
      'Model Cache-Aside with a Decision diamond ("Cache Hit?") branching between immediate response and Database fallback + cache warm.',
      'Show explicit 400/401/429/500 error responses so frontend and QA engineers see every contract state.',
      'Ask me to "Create a REST API request lifecycle" or "Create a Cache-Aside pattern" to build it automatically.',
    ],
  },
];

export const LOCAL_BLUEPRINTS: LocalFlowBlueprint[] = [
  {
    id: 'bp-cicd-pipeline',
    title: 'CI/CD Deployment Pipeline',
    domain: 'Software Workflows',
    keywords: ['ci', 'cd', 'cicd', 'pipeline', 'deploy', 'deployment', 'devops', 'release', 'build', 'rollback', 'github actions'],
    description: 'Automated continuous integration and deployment pipeline with test gates, staging verification, and rollback.',
    nodes: [
      { id: 'ci1', shape: 'start-end', label: 'Git Push / PR Merge' },
      { id: 'ci2', shape: 'process', label: 'Install Dependencies & Build' },
      { id: 'ci3', shape: 'subprocess', label: 'Run Lint & Unit Tests' },
      { id: 'ci4', shape: 'decision', label: 'Tests Pass?' },
      { id: 'ci5', shape: 'document', label: 'Notify Author of Failure' },
      { id: 'ci6', shape: 'process', label: 'Build Container Artifact' },
      { id: 'ci7', shape: 'process', label: 'Deploy to Staging' },
      { id: 'ci8', shape: 'decision', label: 'Smoke & Health Checks OK?' },
      { id: 'ci9', shape: 'process', label: 'Promote to Production' },
      { id: 'ci10', shape: 'process', label: 'Trigger Auto-Rollback' },
      { id: 'ci11', shape: 'start-end', label: 'Deployment Complete' },
    ],
    edges: [
      { source: 'ci1', target: 'ci2' },
      { source: 'ci2', target: 'ci3' },
      { source: 'ci3', target: 'ci4' },
      { source: 'ci4', target: 'ci6', label: 'Yes' },
      { source: 'ci4', target: 'ci5', label: 'No' },
      { source: 'ci6', target: 'ci7' },
      { source: 'ci7', target: 'ci8' },
      { source: 'ci8', target: 'ci9', label: 'Yes' },
      { source: 'ci8', target: 'ci10', label: 'No' },
      { source: 'ci9', target: 'ci11' },
      { source: 'ci10', target: 'ci5' },
    ],
  },
  {
    id: 'bp-rest-api',
    title: 'REST API Request Lifecycle',
    domain: 'System Processes',
    keywords: ['rest', 'api', 'http', 'endpoint', 'backend', 'middleware', 'rate limit', 'server', 'request', 'response'],
    description: 'Full HTTP API request handling flow covering rate limiting, JWT auth, schema validation, database query, and JSON response.',
    nodes: [
      { id: 'ap1', shape: 'start-end', label: 'Incoming HTTP Request' },
      { id: 'ap2', shape: 'decision', label: 'Within Rate Limit?' },
      { id: 'ap3', shape: 'input-output', label: 'Return 429 Too Many Requests' },
      { id: 'ap4', shape: 'subprocess', label: 'Verify Auth Token' },
      { id: 'ap5', shape: 'decision', label: 'Authorized?' },
      { id: 'ap6', shape: 'input-output', label: 'Return 401 Unauthorized' },
      { id: 'ap7', shape: 'decision', label: 'Payload Schema Valid?' },
      { id: 'ap8', shape: 'input-output', label: 'Return 400 Bad Request' },
      { id: 'ap9', shape: 'database', label: 'Execute DB Query / Mutation' },
      { id: 'ap10', shape: 'input-output', label: 'Return 200 OK JSON' },
      { id: 'ap11', shape: 'start-end', label: 'End Request' },
    ],
    edges: [
      { source: 'ap1', target: 'ap2' },
      { source: 'ap2', target: 'ap4', label: 'Yes' },
      { source: 'ap2', target: 'ap3', label: 'No' },
      { source: 'ap4', target: 'ap5' },
      { source: 'ap5', target: 'ap7', label: 'Yes' },
      { source: 'ap5', target: 'ap6', label: 'No' },
      { source: 'ap7', target: 'ap9', label: 'Yes' },
      { source: 'ap7', target: 'ap8', label: 'No' },
      { source: 'ap9', target: 'ap10' },
      { source: 'ap3', target: 'ap11' },
      { source: 'ap6', target: 'ap11' },
      { source: 'ap8', target: 'ap11' },
      { source: 'ap10', target: 'ap11' },
    ],
  },
  {
    id: 'bp-cache-aside',
    title: 'Cache-Aside Read Pattern',
    domain: 'System Processes',
    keywords: ['cache', 'redis', 'caching', 'cache-aside', 'memory', 'performance', 'lookup', 'ttl'],
    description: 'High-throughput cache-aside read strategy minimizing primary database load with TTL population.',
    nodes: [
      { id: 'ca1', shape: 'start-end', label: 'Client Requests Data' },
      { id: 'ca2', shape: 'process', label: 'Query Cache by Key' },
      { id: 'ca3', shape: 'decision', label: 'Cache Hit?' },
      { id: 'ca4', shape: 'database', label: 'Fetch Record from Primary DB' },
      { id: 'ca5', shape: 'decision', label: 'Record Exists?' },
      { id: 'ca6', shape: 'process', label: 'Write to Cache with TTL' },
      { id: 'ca7', shape: 'input-output', label: 'Return 404 Not Found' },
      { id: 'ca8', shape: 'input-output', label: 'Return Data to Client' },
      { id: 'ca9', shape: 'start-end', label: 'Done' },
    ],
    edges: [
      { source: 'ca1', target: 'ca2' },
      { source: 'ca2', target: 'ca3' },
      { source: 'ca3', target: 'ca8', label: 'Yes' },
      { source: 'ca3', target: 'ca4', label: 'No' },
      { source: 'ca4', target: 'ca5' },
      { source: 'ca5', target: 'ca6', label: 'Yes' },
      { source: 'ca5', target: 'ca7', label: 'No' },
      { source: 'ca6', target: 'ca8' },
      { source: 'ca7', target: 'ca9' },
      { source: 'ca8', target: 'ca9' },
    ],
  },
  {
    id: 'bp-password-reset',
    title: 'Password Reset Flow',
    domain: 'Login and Authentication',
    keywords: ['password', 'reset', 'forgot', 'recovery', 'email', 'token', 'account'],
    description: 'Secure time-limited password recovery workflow protecting against account enumeration.',
    nodes: [
      { id: 'pr1', shape: 'start-end', label: 'Forgot Password Clicked' },
      { id: 'pr2', shape: 'manual-input', label: 'User Enters Email' },
      { id: 'pr3', shape: 'database', label: 'Check Account Exists' },
      { id: 'pr4', shape: 'decision', label: 'Account Found?' },
      { id: 'pr5', shape: 'process', label: 'Generate Expiring Reset Token' },
      { id: 'pr6', shape: 'document', label: 'Send Reset Link Email' },
      { id: 'pr7', shape: 'input-output', label: 'Show Generic Confirmation' },
      { id: 'pr8', shape: 'decision', label: 'Token Valid & Unexpired?' },
      { id: 'pr9', shape: 'manual-input', label: 'Enter New Strong Password' },
      { id: 'pr10', shape: 'database', label: 'Update Hash & Revoke Sessions' },
      { id: 'pr11', shape: 'start-end', label: 'Password Updated' },
    ],
    edges: [
      { source: 'pr1', target: 'pr2' },
      { source: 'pr2', target: 'pr3' },
      { source: 'pr3', target: 'pr4' },
      { source: 'pr4', target: 'pr5', label: 'Yes' },
      { source: 'pr4', target: 'pr7', label: 'No' },
      { source: 'pr5', target: 'pr6' },
      { source: 'pr6', target: 'pr8' },
      { source: 'pr8', target: 'pr9', label: 'Yes' },
      { source: 'pr8', target: 'pr2', label: 'No' },
      { source: 'pr9', target: 'pr10' },
      { source: 'pr10', target: 'pr11' },
    ],
  },
  {
    id: 'bp-incident-response',
    title: 'Production Incident Response',
    domain: 'System Processes',
    keywords: ['incident', 'outage', 'on-call', 'pager', 'alert', 'postmortem', 'sre', 'severity', 'support', 'triage'],
    description: 'Structured SRE incident triage, mitigation, communication, and blameless postmortem workflow.',
    nodes: [
      { id: 'ir1', shape: 'start-end', label: 'Monitoring Alert Triggered' },
      { id: 'ir2', shape: 'process', label: 'Acknowledge & Triage Impact' },
      { id: 'ir3', shape: 'decision', label: 'Severity 1 (Customer Impact)?' },
      { id: 'ir4', shape: 'process', label: 'Open War Room & Update Status Page' },
      { id: 'ir5', shape: 'process', label: 'Log Ticket for Next Business Day' },
      { id: 'ir6', shape: 'subprocess', label: 'Diagnose & Apply Mitigation' },
      { id: 'ir7', shape: 'decision', label: 'Metrics Recovered?' },
      { id: 'ir8', shape: 'process', label: 'Escalate to Secondary On-Call' },
      { id: 'ir9', shape: 'document', label: 'Publish Blameless Postmortem' },
      { id: 'ir10', shape: 'start-end', label: 'Incident Closed' },
    ],
    edges: [
      { source: 'ir1', target: 'ir2' },
      { source: 'ir2', target: 'ir3' },
      { source: 'ir3', target: 'ir4', label: 'Yes' },
      { source: 'ir3', target: 'ir5', label: 'No' },
      { source: 'ir4', target: 'ir6' },
      { source: 'ir6', target: 'ir7' },
      { source: 'ir7', target: 'ir9', label: 'Yes' },
      { source: 'ir7', target: 'ir8', label: 'No' },
      { source: 'ir8', target: 'ir6' },
      { source: 'ir5', target: 'ir10' },
      { source: 'ir9', target: 'ir10' },
    ],
  },
  {
    id: 'bp-factorial-algo',
    title: 'Iterative Factorial Algorithm',
    domain: 'Algorithms',
    keywords: ['factorial', 'loop', 'algorithm', 'math', 'iteration', 'programming', 'cs', 'student'],
    description: 'Classic iterative algorithm computing n! with negative input validation and loop termination.',
    nodes: [
      { id: 'fa1', shape: 'start-end', label: 'Start' },
      { id: 'fa2', shape: 'input-output', label: 'Read Integer N' },
      { id: 'fa3', shape: 'decision', label: 'Is N < 0?' },
      { id: 'fa4', shape: 'input-output', label: 'Print Invalid Input' },
      { id: 'fa5', shape: 'preparation', label: 'result = 1, i = 1' },
      { id: 'fa6', shape: 'decision', label: 'i <= N?' },
      { id: 'fa7', shape: 'process', label: 'result = result * i; i = i + 1' },
      { id: 'fa8', shape: 'input-output', label: 'Print result' },
      { id: 'fa9', shape: 'start-end', label: 'End' },
    ],
    edges: [
      { source: 'fa1', target: 'fa2' },
      { source: 'fa2', target: 'fa3' },
      { source: 'fa3', target: 'fa4', label: 'Yes' },
      { source: 'fa3', target: 'fa5', label: 'No' },
      { source: 'fa4', target: 'fa9' },
      { source: 'fa5', target: 'fa6' },
      { source: 'fa6', target: 'fa7', label: 'Yes' },
      { source: 'fa6', target: 'fa8', label: 'No' },
      { source: 'fa7', target: 'fa6' },
      { source: 'fa8', target: 'fa9' },
    ],
  },
];
