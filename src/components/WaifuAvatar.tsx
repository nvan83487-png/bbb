import { useState, useEffect } from 'react';
import type { AvatarBorderConfig, EmotionType } from '../types/chess';
import { getEmotionGlowStyle, getInitials } from '../utils/waifuParser';

interface WaifuAvatarProps {
  src: string;
  name: string;
  emotion: EmotionType;
  sizeClass?: string;
  shape?: 'circle' | 'rounded' | 'square';
  accentColor?: string;
  borderConfig?: AvatarBorderConfig;
}

export function WaifuAvatar({
  src,
  name,
  emotion,
  sizeClass = 'w-20 h-20',
  shape = 'square',
  accentColor = '#c8a96e',
  borderConfig
}: WaifuAvatarProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  const glow = getEmotionGlowStyle(emotion);
  const radiusClass = shape === 'circle' ? 'rounded-full' : shape === 'square' ? 'rounded-[6px]' : 'rounded-[8px]';
  const isThinking = emotion === 'thinking';
  const showFallback = !src || failed;

  const hasCustomBorder = Boolean(borderConfig);
  const resolvedRadius = hasCustomBorder
    ? shape === 'circle'
      ? '9999px'
      : `${Math.min(8, borderConfig!.radius)}px`
    : undefined;

  const borderStyleObj: React.CSSProperties = hasCustomBorder
    ? {
        border:
          borderConfig!.width > 0
            ? `${borderConfig!.width}px ${borderConfig!.style} ${borderConfig!.color}`
            : 'none',
        boxShadow:
          borderConfig!.glowSize > 0
            ? `0 0 ${borderConfig!.glowSize}px ${borderConfig!.glowColor}`
            : undefined,
        borderRadius: resolvedRadius
      }
    : {
        border: `1px solid ${glow.ring || 'rgba(235, 228, 214, 0.24)'}`
      };

  const hasFrameImage = Boolean(borderConfig?.frameImage && !borderConfig.frameImage.startsWith('idb:'));

  return (
    <div className={`relative shrink-0 p-[2px] ${sizeClass}`}>
      {/* Dynamic emotion / custom border halo */}
      <div
        className={`absolute inset-0 ${radiusClass} pointer-events-none transition-opacity duration-200 ${
          isThinking ? 'aura-thinking' : ''
        }`}
        style={borderStyleObj}
        aria-hidden="true"
      />
      <div
        className={`relative w-full h-full ${radiusClass} overflow-hidden bg-[#171a20] border border-[#ebe4d6]/14 flex items-center justify-center`}
        style={resolvedRadius ? { borderRadius: resolvedRadius } : undefined}
      >
        {!showFallback ? (
          <img
            src={src}
            alt={`Chân dung ${name}`}
            referrerPolicy="no-referrer"
            onError={() => setFailed(true)}
            className="w-full h-full object-cover object-top"
          />
        ) : (
          <div
            className="w-full h-full flex items-center justify-center font-semibold tracking-wider text-[#ede8de]"
            style={{
              background: `linear-gradient(145deg, ${accentColor}38, #111317 78%)`
            }}
          >
            <span className="font-display text-lg sm:text-2xl">{getInitials(name)}</span>
          </div>
        )}
      </div>

      {/* Optional uploaded outer frame (PNG/SVG/GIF) with scale/offset */}
      {hasFrameImage && borderConfig && (
        <img
          src={borderConfig.frameImage}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-contain pointer-events-none z-10"
          style={{
            transform: `translate(${borderConfig.frameOffsetX}px, ${borderConfig.frameOffsetY}px) scale(${borderConfig.frameScale})`
          }}
        />
      )}
    </div>
  );
}
