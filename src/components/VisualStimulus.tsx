import React from 'react';
import {
  ColorVisualData,
  CountingVisualData,
  EmojiVisualData,
  OptionVisual,
  ShapeKind,
  ShapeVisualData,
  VisualData,
  VisualType,
} from '../types/exam';

interface ShapeSvgProps {
  shape: ShapeKind;
  fill: string;
  stroke?: string;
  size?: number;
}

export const ShapeSvg: React.FC<ShapeSvgProps> = ({
  shape,
  fill,
  stroke = '#334155',
  size = 136,
}) => {
  const strokeWidth = size >= 100 ? 4 : 3;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      aria-label={`Shape: ${shape}`}
      className="drop-shadow-xs"
    >
      {shape === 'circle' && (
        <circle
          cx="60"
          cy="60"
          r="46"
          fill={fill}
          stroke={stroke}
          strokeWidth={strokeWidth}
        />
      )}
      {shape === 'square' && (
        <rect
          x="18"
          y="18"
          width="84"
          height="84"
          rx="10"
          fill={fill}
          stroke={stroke}
          strokeWidth={strokeWidth}
        />
      )}
      {shape === 'rectangle' && (
        <rect
          x="10"
          y="32"
          width="100"
          height="56"
          rx="10"
          fill={fill}
          stroke={stroke}
          strokeWidth={strokeWidth}
        />
      )}
      {shape === 'triangle' && (
        <path
          d="M60 16 L106 98 L14 98 Z"
          strokeLinejoin="round"
          fill={fill}
          stroke={stroke}
          strokeWidth={strokeWidth}
        />
      )}
      {shape === 'star' && (
        <path
          d="M60 12 L73.5 41.5 L106 45.5 L82 68 L88.5 100 L60 84.5 L31.5 100 L38 68 L14 45.5 L46.5 41.5 Z"
          strokeLinejoin="round"
          fill={fill}
          stroke={stroke}
          strokeWidth={strokeWidth}
        />
      )}
      {shape === 'heart' && (
        <path
          d="M60 100 C60 100 16 72 16 42 C16 26 28 16 42 16 C51 16 57 21 60 27 C63 21 69 16 78 16 C92 16 104 26 104 42 C104 72 60 100 60 100 Z"
          strokeLinejoin="round"
          fill={fill}
          stroke={stroke}
          strokeWidth={strokeWidth}
        />
      )}
    </svg>
  );
};

interface VisualStimulusProps {
  visualType: VisualType;
  visualData: VisualData;
  compact?: boolean;
}

export const VisualStimulus: React.FC<VisualStimulusProps> = ({
  visualType,
  visualData,
  compact = false,
}) => {
  if (visualType === 'none' || !visualData) {
    return null;
  }

  if (visualType === 'color') {
    const data = visualData as ColorVisualData;
    return (
      <div className="flex items-center justify-center rounded-2xl border border-[#E7DFD1] bg-[#F6F1E7] p-6">
        <div
          className={`${compact ? 'h-24 w-36' : 'h-32 w-52'} rounded-2xl border-2 border-slate-300 shadow-xs transition-transform`}
          style={{ backgroundColor: data.hex }}
          role="img"
          aria-label="Color swatch"
        />
      </div>
    );
  }

  if (visualType === 'shape') {
    const data = visualData as ShapeVisualData;
    return (
      <div className="flex items-center justify-center rounded-2xl border border-[#E7DFD1] bg-[#F6F1E7] p-6">
        <ShapeSvg
          shape={data.shape}
          fill={data.fill}
          stroke={data.stroke}
          size={compact ? 96 : 136}
        />
      </div>
    );
  }

  if (visualType === 'emoji') {
    const data = visualData as EmojiVisualData;
    return (
      <div className="flex items-center justify-center rounded-2xl border border-[#E7DFD1] bg-[#F6F1E7] p-6">
        <div
          className={`${compact ? 'text-6xl' : 'text-7xl sm:text-8xl'} select-none leading-none`}
          role="img"
          aria-label="Question picture"
        >
          {data.emoji}
        </div>
      </div>
    );
  }

  if (visualType === 'counting') {
    const data = visualData as CountingVisualData;
    const items = Array.from({ length: data.count }, (_, idx) => idx);

    return (
      <div className="rounded-2xl border border-[#E7DFD1] bg-[#F6F1E7] p-5 sm:p-6">
        <div
          className={`mx-auto grid max-w-md grid-cols-5 place-items-center gap-3 sm:gap-4`}
          role="img"
          aria-label={`${data.count} items to count`}
        >
          {items.map((idx) => (
            <div
              key={idx}
              className={`flex ${compact ? 'h-10 w-10 text-2xl' : 'h-12 w-12 sm:h-14 sm:w-14 text-3xl sm:text-4xl'} items-center justify-center rounded-xl border border-[#E7DFD1] bg-white shadow-2xs select-none`}
            >
              {data.emoji}
            </div>
          ))}
        </div>
      </div>
    );
  }

  return null;
};

interface OptionVisualPreviewProps {
  visual: OptionVisual;
}

export const OptionVisualPreview: React.FC<OptionVisualPreviewProps> = ({ visual }) => {
  if (visual.kind === 'color') {
    return (
      <span
        className="inline-block h-8 w-8 shrink-0 rounded-lg border border-slate-300 shadow-2xs"
        style={{ backgroundColor: visual.colorHex ?? '#CBD5E1' }}
        aria-hidden="true"
      />
    );
  }

  if (visual.kind === 'shape' && visual.shape) {
    return (
      <span className="inline-flex shrink-0 items-center justify-center" aria-hidden="true">
        <ShapeSvg
          shape={visual.shape}
          fill={visual.colorHex ?? '#BAE6FD'}
          stroke="#334155"
          size={36}
        />
      </span>
    );
  }

  if (visual.kind === 'emoji' && visual.emoji) {
    return (
      <span className="text-2xl leading-none select-none shrink-0" aria-hidden="true">
        {visual.emoji}
      </span>
    );
  }

  return null;
};
