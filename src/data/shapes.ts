import type { FlowNodeData, ShapeType } from '../types/diagram';

export interface ShapeDefinition {
  type: ShapeType;
  name: string;
  category: 'Core Flow' | 'Data & I/O' | 'Control & Structure';
  description: string;
  defaultLabel: string;
  defaultWidth: number;
  defaultHeight: number;
  defaultStyle: Partial<FlowNodeData>;
}

export const SHAPE_LIBRARY: ShapeDefinition[] = [
  {
    type: 'start-end',
    name: 'Start / End',
    category: 'Core Flow',
    description: 'Terminator marking the beginning or end of a process.',
    defaultLabel: 'Start',
    defaultWidth: 180,
    defaultHeight: 64,
    defaultStyle: {
      fillColor: '#FFFFFF',
      borderColor: '#111827',
      textColor: '#111827',
      fontWeight: '600',
      borderRadius: 28,
    },
  },
  {
    type: 'process',
    name: 'Process',
    category: 'Core Flow',
    description: 'Standard operation, computation, or action step.',
    defaultLabel: 'Process Step',
    defaultWidth: 180,
    defaultHeight: 64,
    defaultStyle: {
      fillColor: '#FFFFFF',
      borderColor: '#111827',
      textColor: '#111827',
      fontWeight: '500',
      borderRadius: 8,
    },
  },
  {
    type: 'decision',
    name: 'Decision',
    category: 'Core Flow',
    description: 'Conditional branch with Yes / No or True / False paths.',
    defaultLabel: 'Condition?',
    defaultWidth: 180,
    defaultHeight: 96,
    defaultStyle: {
      fillColor: '#FFFFFF',
      borderColor: '#111827',
      textColor: '#111827',
      fontWeight: '600',
      borderRadius: 0,
    },
  },
  {
    type: 'input-output',
    name: 'Input / Output',
    category: 'Data & I/O',
    description: 'Data entering or leaving the system (parallelogram).',
    defaultLabel: 'Input / Output',
    defaultWidth: 180,
    defaultHeight: 64,
    defaultStyle: {
      fillColor: '#FFFFFF',
      borderColor: '#111827',
      textColor: '#111827',
      fontWeight: '500',
      borderRadius: 0,
    },
  },
  {
    type: 'document',
    name: 'Document',
    category: 'Data & I/O',
    description: 'Single document, report, or printed artifact.',
    defaultLabel: 'Document',
    defaultWidth: 180,
    defaultHeight: 64,
    defaultStyle: {
      fillColor: '#FFFFFF',
      borderColor: '#111827',
      textColor: '#111827',
      fontWeight: '500',
      borderRadius: 0,
    },
  },
  {
    type: 'multi-document',
    name: 'Multiple Documents',
    category: 'Data & I/O',
    description: 'Set of generated files, logs, or multi-page reports.',
    defaultLabel: 'Reports',
    defaultWidth: 180,
    defaultHeight: 64,
    defaultStyle: {
      fillColor: '#FFFFFF',
      borderColor: '#111827',
      textColor: '#111827',
      fontWeight: '500',
      borderRadius: 0,
    },
  },
  {
    type: 'database',
    name: 'Database',
    category: 'Data & I/O',
    description: 'Persistent datastore, SQL/NoSQL database, or ledger.',
    defaultLabel: 'Database',
    defaultWidth: 144,
    defaultHeight: 64,
    defaultStyle: {
      fillColor: '#FFFFFF',
      borderColor: '#111827',
      textColor: '#111827',
      fontWeight: '600',
      borderRadius: 0,
    },
  },
  {
    type: 'manual-input',
    name: 'Manual Input',
    category: 'Data & I/O',
    description: 'Information entered manually by a user via form or keyboard.',
    defaultLabel: 'User Input',
    defaultWidth: 180,
    defaultHeight: 64,
    defaultStyle: {
      fillColor: '#FFFFFF',
      borderColor: '#111827',
      textColor: '#111827',
      fontWeight: '500',
      borderRadius: 0,
    },
  },
  {
    type: 'preparation',
    name: 'Preparation',
    category: 'Control & Structure',
    description: 'Initialization, configuration, or setup step before a loop.',
    defaultLabel: 'Initialize',
    defaultWidth: 180,
    defaultHeight: 64,
    defaultStyle: {
      fillColor: '#FFFFFF',
      borderColor: '#111827',
      textColor: '#111827',
      fontWeight: '500',
      borderRadius: 0,
    },
  },
  {
    type: 'delay',
    name: 'Delay',
    category: 'Control & Structure',
    description: 'Scheduled wait state, timeout, or queue delay.',
    defaultLabel: 'Wait / Delay',
    defaultWidth: 180,
    defaultHeight: 64,
    defaultStyle: {
      fillColor: '#FFFFFF',
      borderColor: '#111827',
      textColor: '#111827',
      fontWeight: '500',
      borderRadius: 0,
    },
  },
  {
    type: 'connector',
    name: 'Connector',
    category: 'Control & Structure',
    description: 'On-page junction point connecting distant branches.',
    defaultLabel: 'A',
    defaultWidth: 64,
    defaultHeight: 64,
    defaultStyle: {
      fillColor: '#FFFFFF',
      borderColor: '#111827',
      textColor: '#111827',
      fontWeight: '700',
      borderRadius: 999,
    },
  },
  {
    type: 'off-page-connector',
    name: 'Off-page Connector',
    category: 'Control & Structure',
    description: 'Reference linking to a continuation on another page or diagram.',
    defaultLabel: 'Page 2',
    defaultWidth: 128,
    defaultHeight: 64,
    defaultStyle: {
      fillColor: '#FFFFFF',
      borderColor: '#111827',
      textColor: '#111827',
      fontWeight: '600',
      borderRadius: 0,
    },
  },
  {
    type: 'subprocess',
    name: 'Subprocess',
    category: 'Control & Structure',
    description: 'Predefined reusable module, function, or subroutine.',
    defaultLabel: 'Subprocess',
    defaultWidth: 180,
    defaultHeight: 64,
    defaultStyle: {
      fillColor: '#FFFFFF',
      borderColor: '#111827',
      textColor: '#111827',
      fontWeight: '600',
      borderRadius: 6,
    },
  },
  {
    type: 'annotation',
    name: 'Annotation',
    category: 'Control & Structure',
    description: 'Explanatory comment or technical note attached to a flow.',
    defaultLabel: 'Add note here...',
    defaultWidth: 180,
    defaultHeight: 64,
    defaultStyle: {
      fillColor: '#FFFFFF',
      borderColor: '#111827',
      textColor: '#111827',
      fontWeight: '400',
      textAlign: 'left',
      borderRadius: 4,
    },
  },
];

export const ICON_NODE_DEFAULT_SIZE = {
  width: 128,
  height: 96,
};

export const SHAPE_MAP: Record<ShapeType, ShapeDefinition> = {
  ...SHAPE_LIBRARY.reduce(
    (acc, item) => {
      acc[item.type] = item;
      return acc;
    },
    {} as Record<ShapeType, ShapeDefinition>
  ),
  icon: {
    type: 'icon',
    name: 'Icon',
    category: 'Control & Structure',
    description: 'Vector icon symbol with editable caption.',
    defaultLabel: 'Icon',
    defaultWidth: ICON_NODE_DEFAULT_SIZE.width,
    defaultHeight: ICON_NODE_DEFAULT_SIZE.height,
    defaultStyle: {
      fillColor: '#FFFFFF',
      borderColor: '#111827',
      textColor: '#111827',
      fontWeight: '600',
      borderRadius: 12,
    },
  },
  image: {
    type: 'image',
    name: 'Image',
    category: 'Data & I/O',
    description: 'Uploaded image with borders, rotation, crop, and caption.',
    defaultLabel: '',
    defaultWidth: 224,
    defaultHeight: 160,
    defaultStyle: {
      fillColor: '#FFFFFF',
      borderColor: '#111827',
      borderWidth: 1,
      textColor: '#111827',
      fontWeight: '500',
      borderRadius: 8,
      rotation: 0,
      labelPosition: 'below',
    },
  },
};

export const DEFAULT_NODE_DATA: FlowNodeData = {
  label: 'Process Step',
  shape: 'process',
  fillColor: '#FFFFFF',
  borderColor: '#111827',
  borderWidth: 2,
  borderRadius: 8,
  opacity: 1,
  fontSize: 13,
  fontFamily: 'Instrument Sans',
  fontWeight: '500',
  textColor: '#111827',
  textAlign: 'center',
  locked: false,
};

export function createDefaultNodeData(shape: ShapeType, labelOverride?: string): FlowNodeData {
  const def = SHAPE_MAP[shape] || SHAPE_MAP.process;
  return {
    ...DEFAULT_NODE_DATA,
    ...def.defaultStyle,
    shape,
    label: labelOverride ?? def.defaultLabel,
  };
}
