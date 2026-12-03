import type { ShapeType } from '../../types/diagram';

interface ShapeSvgProps {
  shape: ShapeType;
  fillColor: string;
  borderColor: string;
  borderWidth?: number;
  borderRadius?: number;
  className?: string;
}

export function ShapeSvg({
  shape,
  fillColor,
  borderColor,
  borderWidth = 2,
  borderRadius = 8,
  className = 'w-full h-full',
}: ShapeSvgProps) {
  const sw = borderWidth;

  switch (shape) {
    case 'start-end':
      return (
        <svg viewBox="0 0 160 56" preserveAspectRatio="none" className={className} aria-hidden="true">
          <rect
            x={sw}
            y={sw}
            width={160 - sw * 2}
            height={56 - sw * 2}
            rx={26}
            ry={26}
            fill={fillColor}
            stroke={borderColor}
            strokeWidth={sw}
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      );

    case 'process':
      return (
        <svg viewBox="0 0 180 64" preserveAspectRatio="none" className={className} aria-hidden="true">
          <rect
            x={sw}
            y={sw}
            width={180 - sw * 2}
            height={64 - sw * 2}
            rx={borderRadius}
            ry={borderRadius}
            fill={fillColor}
            stroke={borderColor}
            strokeWidth={sw}
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      );

    case 'decision':
      return (
        <svg viewBox="0 0 160 112" preserveAspectRatio="none" className={className} aria-hidden="true">
          <polygon
            points={`80,${sw + 1} ${160 - sw - 1},56 80,${112 - sw - 1} ${sw + 1},56`}
            fill={fillColor}
            stroke={borderColor}
            strokeWidth={sw}
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      );

    case 'input-output':
      return (
        <svg viewBox="0 0 185 62" preserveAspectRatio="none" className={className} aria-hidden="true">
          <polygon
            points={`24,${sw} ${185 - sw},${sw} ${161},${62 - sw} ${sw},${62 - sw}`}
            fill={fillColor}
            stroke={borderColor}
            strokeWidth={sw}
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      );

    case 'document':
      return (
        <svg viewBox="0 0 170 74" preserveAspectRatio="none" className={className} aria-hidden="true">
          <path
            d={`M ${sw} ${sw} H ${170 - sw} V 58 Q 128 46 85 59 Q 42 72 ${sw} 60 Z`}
            fill={fillColor}
            stroke={borderColor}
            strokeWidth={sw}
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      );

    case 'multi-document':
      return (
        <svg viewBox="0 0 176 82" preserveAspectRatio="none" className={className} aria-hidden="true">
          <path
            d={`M 14 ${sw} H ${176 - sw} V 56 H 164`}
            fill={fillColor}
            stroke={borderColor}
            strokeWidth={sw}
            vectorEffect="non-scaling-stroke"
          />
          <path
            d={`M 8 ${sw + 5} H ${170 - sw} V 61 H 158`}
            fill={fillColor}
            stroke={borderColor}
            strokeWidth={sw}
            vectorEffect="non-scaling-stroke"
          />
          <path
            d={`M ${sw} 12 H 162 V 66 Q 122 54 81 67 Q 40 80 ${sw} 68 Z`}
            fill={fillColor}
            stroke={borderColor}
            strokeWidth={sw}
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      );

    case 'database':
      return (
        <svg viewBox="0 0 150 84" preserveAspectRatio="none" className={className} aria-hidden="true">
          <path
            d={`M ${sw} 15 V 69 A 73 12 0 0 0 ${150 - sw} 69 V 15 Z`}
            fill={fillColor}
            stroke={borderColor}
            strokeWidth={sw}
            vectorEffect="non-scaling-stroke"
          />
          <ellipse
            cx="75"
            cy="15"
            rx={75 - sw}
            ry="11"
            fill={fillColor}
            stroke={borderColor}
            strokeWidth={sw}
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      );

    case 'manual-input':
      return (
        <svg viewBox="0 0 180 68" preserveAspectRatio="none" className={className} aria-hidden="true">
          <polygon
            points={`${sw},18 ${180 - sw},${sw} ${180 - sw},${68 - sw} ${sw},${68 - sw}`}
            fill={fillColor}
            stroke={borderColor}
            strokeWidth={sw}
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      );

    case 'preparation':
      return (
        <svg viewBox="0 0 180 64" preserveAspectRatio="none" className={className} aria-hidden="true">
          <polygon
            points={`22,${sw} 158,${sw} ${180 - sw},32 158,${64 - sw} 22,${64 - sw} ${sw},32`}
            fill={fillColor}
            stroke={borderColor}
            strokeWidth={sw}
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      );

    case 'delay':
      return (
        <svg viewBox="0 0 170 62" preserveAspectRatio="none" className={className} aria-hidden="true">
          <path
            d={`M ${sw} ${sw} H 126 A 30 29 0 0 1 126 ${62 - sw} H ${sw} Z`}
            fill={fillColor}
            stroke={borderColor}
            strokeWidth={sw}
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      );

    case 'connector':
      return (
        <svg viewBox="0 0 60 60" preserveAspectRatio="none" className={className} aria-hidden="true">
          <ellipse
            cx="30"
            cy="30"
            rx={30 - sw}
            ry={30 - sw}
            fill={fillColor}
            stroke={borderColor}
            strokeWidth={sw}
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      );

    case 'off-page-connector':
      return (
        <svg viewBox="0 0 110 74" preserveAspectRatio="none" className={className} aria-hidden="true">
          <polygon
            points={`${sw},${sw} ${110 - sw},${sw} ${110 - sw},48 55,${74 - sw} ${sw},48`}
            fill={fillColor}
            stroke={borderColor}
            strokeWidth={sw}
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      );

    case 'subprocess':
      return (
        <svg viewBox="0 0 185 66" preserveAspectRatio="none" className={className} aria-hidden="true">
          <rect
            x={sw}
            y={sw}
            width={185 - sw * 2}
            height={66 - sw * 2}
            rx={borderRadius}
            fill={fillColor}
            stroke={borderColor}
            strokeWidth={sw}
            vectorEffect="non-scaling-stroke"
          />
          <line
            x1="18"
            y1={sw}
            x2="18"
            y2={66 - sw}
            stroke={borderColor}
            strokeWidth={sw}
            vectorEffect="non-scaling-stroke"
          />
          <line
            x1="167"
            y1={sw}
            x2="167"
            y2={66 - sw}
            stroke={borderColor}
            strokeWidth={sw}
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      );

    case 'annotation':
      return (
        <svg viewBox="0 0 180 64" preserveAspectRatio="none" className={className} aria-hidden="true">
          <rect
            x={sw}
            y={sw}
            width={180 - sw * 2}
            height={64 - sw * 2}
            rx="4"
            fill={fillColor}
            stroke="none"
          />
          <path
            d={`M 24 ${sw} H ${sw} V ${64 - sw} H 24`}
            fill="none"
            stroke={borderColor}
            strokeWidth={sw}
            strokeLinecap="round"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      );
  }
}
