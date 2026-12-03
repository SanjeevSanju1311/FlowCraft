import type { Node, Edge, Viewport } from '@xyflow/react';

export type ShapeType =
  | 'start-end'
  | 'process'
  | 'decision'
  | 'input-output'
  | 'document'
  | 'multi-document'
  | 'database'
  | 'manual-input'
  | 'preparation'
  | 'delay'
  | 'connector'
  | 'off-page-connector'
  | 'subprocess'
  | 'annotation'
  | 'icon'
  | 'image';

export type TextAlign = 'left' | 'center' | 'right';
export type FontWeight = '400' | '500' | '600' | '700';

export interface FlowNodeData extends Record<string, unknown> {
  label: string;
  shape: ShapeType;
  fillColor: string;
  borderColor: string;
  borderWidth: number;
  borderRadius: number;
  opacity: number;
  fontSize: number;
  fontFamily: string;
  fontWeight: FontWeight;
  textColor: string;
  textAlign: TextAlign;
  locked?: boolean;
  iconId?: string;
  imageId?: string;
  imageSrc?: string;
  rotation?: number;
  labelPosition?: 'none' | 'above' | 'below';
  crop?: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
}

export type FlowNode = Node<FlowNodeData, 'flowchart'>;

export type EdgeLineStyle = 'solid' | 'dashed' | 'dotted';
export type EdgeConnectorType = 'smoothstep' | 'straight' | 'default' | 'step';
export type EdgeArrowStyle = 'arrowclosed' | 'arrow' | 'none';
export type EdgeLabelPosition = 'start' | 'center' | 'end';

export interface FlowEdgeData extends Record<string, unknown> {
  lineStyle?: EdgeLineStyle;
  strokeColor?: string;
  strokeWidth?: number;
  arrowStyle?: EdgeArrowStyle;
  labelPosition?: EdgeLabelPosition;
  centerOffsetX?: number;
  centerOffsetY?: number;
  pathOffset?: number;
}

export type FlowEdge = Edge<FlowEdgeData>;

export type BackgroundMode = 'solid' | 'gradient' | 'image' | 'pattern';
export type GradientKind = 'linear' | 'radial';
export type PatternVariant = 'dots' | 'grid' | 'horizontal' | 'vertical';
export type BackgroundFitMode = 'cover' | 'contain' | 'auto' | 'stretch';
export type BackgroundRepeatMode = 'no-repeat' | 'repeat' | 'repeat-x' | 'repeat-y';

export interface GradientStop {
  id: string;
  color: string;
  position: number;
}

export interface CanvasBackgroundConfig {
  visible: boolean;
  mode: BackgroundMode;
  solidColor: string;
  gradientType: GradientKind;
  gradientAngle: number;
  gradientDirection: string;
  gradientStops: GradientStop[];
  imageId?: string;
  imageSrc?: string;
  imageOpacity: number;
  imageScale: number;
  imagePositionX: number;
  imagePositionY: number;
  imageFit: BackgroundFitMode;
  imageRepeat: BackgroundRepeatMode;
  patternType: PatternVariant;
  patternColor: string;
  patternBackgroundColor: string;
  patternSpacing: number;
  patternOpacity: number;
}

export interface StoredImageAsset {
  id: string;
  name: string;
  mimeType: string;
  dataUrl: string;
  width: number;
  height: number;
  sizeBytes: number;
  createdAt: number;
}

export interface CanvasSettings {
  showGrid: boolean;
  snapToGrid: boolean;
  gridSize: number;
  canvasBackground: string;
  showMinimap: boolean;
  lockCanvas: boolean;
  backgroundConfig?: CanvasBackgroundConfig;
}

export interface Diagram {
  id: string;
  title: string;
  nodes: FlowNode[];
  edges: FlowEdge[];
  viewport: Viewport;
  createdAt: number;
  updatedAt: number;
  isFavorite: boolean;
  folderId?: string | null;
  thumbnail?: string;
  version: number;
  canvasSettings?: CanvasSettings;
}

export interface DiagramFolder {
  id: string;
  name: string;
  createdAt: number;
}

export interface DiagramVersion {
  id: string;
  diagramId: string;
  version: number;
  title: string;
  nodes: FlowNode[];
  edges: FlowEdge[];
  savedAt: number;
  note?: string;
}

export type TemplateCategory =
  | 'Algorithms'
  | 'Programming Logic'
  | 'Business Processes'
  | 'Login and Authentication'
  | 'Decision Trees'
  | 'Software Workflows'
  | 'Education'
  | 'System Processes';

export interface DiagramTemplate {
  id: string;
  title: string;
  description: string;
  category: TemplateCategory;
  nodes: FlowNode[];
  edges: FlowEdge[];
}

export type SaveStatus = 'saved' | 'saving' | 'unsaved' | 'error';

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  title: string;
  description?: string;
}

export interface AssistantAction {
  id: string;
  label: string;
  kind:
    | 'replace-diagram'
    | 'append-diagram'
    | 'auto-layout'
    | 'add-missing-terminators'
    | 'label-decisions'
    | 'apply-clean-palette'
    | 'open-template'
    | 'navigate';
  payload?: {
    title?: string;
    nodes?: FlowNode[];
    edges?: FlowEdge[];
    direction?: 'TB' | 'LR';
    templateId?: string;
    route?: string;
  };
}

export interface AssistantMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
  sourceTag?: string;
  highlights?: string[];
  actions?: AssistantAction[];
}
