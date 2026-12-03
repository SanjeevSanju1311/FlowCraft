import { memo, useEffect, useRef, useState } from 'react';
import { Handle, NodeResizer, Position, type NodeProps } from '@xyflow/react';
import { Image as ImageIcon, Lock } from 'lucide-react';
import type { FlowNode } from '../../types/diagram';
import { useEditorStore } from '../../store/editorStore';
import { ICON_MAP, FALLBACK_ICON } from '../../data/icons';
import { imageService } from '../../services/imageService';
import { ShapeSvg } from './ShapeSvg';

export const FlowchartNode = memo(function FlowchartNode({
  id,
  data,
  selected,
}: NodeProps<FlowNode>) {
  const editingNodeId = useEditorStore((s) => s.editingNodeId);
  const setEditingNodeId = useEditorStore((s) => s.setEditingNodeId);
  const updateNodeData = useEditorStore((s) => s.updateNodeData);
  const isEditing = editingNodeId === id;

  const [draft, setDraft] = useState(data.label);
  const [hydratedSrc, setHydratedSrc] = useState<string | undefined>(data.imageSrc);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    setDraft(data.label);
  }, [data.label]);

  useEffect(() => {
    if (data.imageSrc) {
      setHydratedSrc(data.imageSrc);
      return;
    }
    if (data.shape === 'image' && data.imageId) {
      let active = true;
      void imageService.getImageById(data.imageId).then((asset) => {
        if (active && asset?.dataUrl) {
          setHydratedSrc(asset.dataUrl);
        }
      });
      return () => {
        active = false;
      };
    }
  }, [data.shape, data.imageId, data.imageSrc]);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  const commitLabel = () => {
    const trimmed = draft.trim();
    if (trimmed !== data.label) {
      updateNodeData(id, { label: data.shape === 'image' ? trimmed : trimmed || data.label }, true);
    }
    setEditingNodeId(null);
  };

  const isDecision = data.shape === 'decision';
  const isDatabase = data.shape === 'database';
  const isSubprocess = data.shape === 'subprocess';
  const isIcon = data.shape === 'icon';
  const isImage = data.shape === 'image';
  const iconEntry = isIcon && data.iconId ? ICON_MAP[data.iconId] : undefined;
  const IconComp = iconEntry?.icon || FALLBACK_ICON.Blocks;

  const contentPadding = isDecision
    ? 'px-6 py-4'
    : isDatabase
    ? 'px-3 pt-5 pb-2'
    : isSubprocess
    ? 'px-7 py-2'
    : data.shape === 'input-output'
    ? 'px-6 py-2'
    : isIcon
    ? 'px-2.5 py-2'
    : 'px-3.5 py-2';

  const labelPos = data.labelPosition || 'below';
  const showImageLabel = isImage && labelPos !== 'none' && (isEditing || Boolean(data.label));

  const renderLabelEditor = (extraClass = '') =>
    isEditing ? (
      <textarea
        ref={inputRef}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commitLabel}
        onKeyDown={(e) => {
          e.stopPropagation();
          if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            commitLabel();
          } else if (e.key === 'Escape') {
            setDraft(data.label);
            setEditingNodeId(null);
          }
        }}
        rows={isImage ? 1 : 2}
        style={{
          fontSize: `${data.fontSize}px`,
          fontFamily: data.fontFamily,
          fontWeight: data.fontWeight,
          color: data.textColor,
          textAlign: data.textAlign,
        }}
        className={`w-full bg-white/95 rounded-md px-1.5 py-0.5 border border-brand focus:outline-none resize-none leading-tight ${extraClass}`}
      />
    ) : (
      <div
        style={{
          fontSize: `${data.fontSize}px`,
          fontFamily: data.fontFamily,
          fontWeight: data.fontWeight,
          color: data.textColor,
          textAlign: data.textAlign,
        }}
        className={`w-full leading-snug wrap-break-word select-none overflow-hidden ${extraClass}`}
      >
        {data.label}
      </div>
    );

  return (
    <div
      onDoubleClick={(e) => {
        e.stopPropagation();
        if (!data.locked) {
          setEditingNodeId(id);
        }
      }}
      style={{ opacity: data.opacity ?? 1 }}
      className={`relative w-full h-full flex items-center justify-center group transition-all duration-200 ${
        selected
          ? 'drop-shadow-[0_10px_22px_rgba(59,73,223,0.22)]'
          : 'drop-shadow-[0_2px_6px_rgba(18,19,22,0.08)] hover:drop-shadow-[0_6px_14px_rgba(18,19,22,0.12)]'
      }`}
    >
      {/* Resizer when selected and unlocked */}
      <NodeResizer
        isVisible={Boolean(selected && !data.locked)}
        minWidth={data.shape === 'connector' ? 44 : 72}
        minHeight={data.shape === 'connector' ? 44 : 44}
        lineClassName="border-brand!"
        handleClassName="w-2.5! h-2.5! bg-white! border-2! border-brand! rounded-sm!"
      />

      {/* Accessible selection ring indicator (shape + dashed outline, not color-only) */}
      {selected && (
        <div
          className="fc-selection-ring pointer-events-none absolute -inset-1.5 rounded-xl border border-dashed border-brand/85"
          aria-hidden="true"
        />
      )}

      {/* Lock indicator */}
      {data.locked && (
        <div
          className="absolute -top-2.5 -right-2.5 z-20 w-5 h-5 rounded-full bg-white border border-[#121316]/15 text-[#3C404D] flex items-center justify-center shadow-xs"
          title="Node is locked"
        >
          <Lock className="w-3 h-3" />
        </div>
      )}

      {isImage ? (
        <div className="relative w-full h-full flex flex-col items-center justify-center">
          {/* Optional label above image */}
          {showImageLabel && labelPos === 'above' && (
            <div className="w-full mb-1 px-1 shrink-0">{renderLabelEditor()}</div>
          )}

          {/* Image frame with rotation, border, radius, and crop */}
          <div
            className="relative flex-1 w-full min-h-0 overflow-hidden flex items-center justify-center"
            style={{
              backgroundColor: data.fillColor,
              borderColor: data.borderColor,
              borderWidth: `${data.borderWidth}px`,
              borderStyle: data.borderWidth > 0 ? 'solid' : 'none',
              borderRadius: `${data.borderRadius}px`,
              transform: data.rotation ? `rotate(${data.rotation}deg)` : undefined,
            }}
          >
            {hydratedSrc ? (
              data.crop ? (
                <div className="relative w-full h-full overflow-hidden">
                  <img
                    src={hydratedSrc}
                    alt={data.label || 'Uploaded diagram image'}
                    draggable={false}
                    className="absolute top-0 left-0 max-w-none select-none pointer-events-none"
                    style={{
                      width: `${(100 / data.crop.width) * 100}%`,
                      height: `${(100 / data.crop.height) * 100}%`,
                      transform: `translate(${-data.crop.x}%, ${-data.crop.y}%)`,
                      transformOrigin: 'top left',
                      objectFit: 'cover',
                    }}
                  />
                </div>
              ) : (
                <img
                  src={hydratedSrc}
                  alt={data.label || 'Uploaded diagram image'}
                  draggable={false}
                  className="w-full h-full object-contain select-none pointer-events-none"
                />
              )
            ) : (
              <div className="flex flex-col items-center justify-center text-[#8E93A2] p-2">
                <ImageIcon className="w-6 h-6" />
                <span className="text-[10px] mt-1">Image</span>
              </div>
            )}
          </div>

          {/* Optional label below image */}
          {showImageLabel && labelPos === 'below' && (
            <div className="w-full mt-1 px-1 shrink-0">{renderLabelEditor()}</div>
          )}
        </div>
      ) : (
        <>
          {/* Geometric SVG Background */}
          {isIcon ? (
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                backgroundColor: data.fillColor,
                borderColor: data.borderColor,
                borderWidth: `${data.borderWidth}px`,
                borderStyle: 'solid',
                borderRadius: `${data.borderRadius}px`,
              }}
            />
          ) : (
            <div className="absolute inset-0 pointer-events-none">
              <ShapeSvg
                shape={data.shape}
                fillColor={data.fillColor}
                borderColor={data.borderColor}
                borderWidth={data.borderWidth}
                borderRadius={data.borderRadius}
              />
            </div>
          )}

          {/* Label / Inline Editor */}
          <div
            className={`relative z-10 w-full h-full flex ${
              isIcon ? 'flex-col gap-1.5' : ''
            } items-center justify-center ${contentPadding}`}
          >
            {isIcon && (
              <IconComp
                className="w-8 h-8 shrink-0"
                style={{ color: data.borderColor }}
                strokeWidth={1.8}
              />
            )}
            {renderLabelEditor()}
          </div>
        </>
      )}

      {/* Connection Handles */}
      <Handle
        type="target"
        position={Position.Top}
        id="top"
        className="opacity-35! group-hover:opacity-100! transition-opacity!"
        style={selected ? { opacity: 1 } : undefined}
      />
      <Handle
        type="source"
        position={Position.Bottom}
        id={isDecision ? 'yes' : 'bottom'}
        className="opacity-35! group-hover:opacity-100! transition-opacity!"
        style={selected ? { opacity: 1 } : undefined}
      />
      <Handle
        type="source"
        position={Position.Right}
        id={isDecision ? 'no' : 'right'}
        className="opacity-35! group-hover:opacity-100! transition-opacity!"
        style={{
          ...(selected ? { opacity: 1 } : {}),
          ...(data.shape === 'input-output' ? { right: 11 } : {}),
        }}
      />
      <Handle
        type="target"
        position={Position.Left}
        id="left"
        className="opacity-35! group-hover:opacity-100! transition-opacity!"
        style={{
          ...(selected ? { opacity: 1 } : {}),
          ...(data.shape === 'input-output' ? { left: 11 } : {}),
        }}
      />

      {/* Clearly identifiable outgoing branch cues on selected Decision nodes */}
      {isDecision && selected && (
        <>
          <span
            className="pointer-events-none absolute -bottom-5 left-1/2 -translate-x-1/2 text-[10px] font-semibold text-[#059669] bg-white/95 px-1.5 rounded shadow-xs border border-[#059669]/20"
            aria-hidden="true"
          >
            Yes
          </span>
          <span
            className="pointer-events-none absolute top-1/2 -right-7 -translate-y-1/2 text-[10px] font-semibold text-[#DC2626] bg-white/95 px-1.5 rounded shadow-xs border border-[#DC2626]/20"
            aria-hidden="true"
          >
            No
          </span>
        </>
      )}
    </div>
  );
});
