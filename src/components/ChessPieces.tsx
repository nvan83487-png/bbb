import { useEffect, useId, useState } from 'react';
import type { PieceCode, PieceColor, PiecePresetId, PieceSymbol } from '../types/chess';

interface ChessPieceProps {
  color: PieceColor;
  type: PieceSymbol;
  piecePreset?: PiecePresetId;
  customPieces?: Partial<Record<PieceCode, string>>;
  squareIsLight?: boolean;
  className?: string;
}

export function getPieceCode(color: PieceColor, type: PieceSymbol): PieceCode {
  return `${color}${type.toUpperCase()}` as PieceCode;
}

/**
 * 6 built-in vector SVG piece sets with seamless hybrid override support
 * for user-uploaded PNG/JPG/WEBP/SVG/GIF custom pieces.
 */
export function ChessPieceSvg({
  color,
  type,
  piecePreset = 'classic',
  customPieces,
  squareIsLight,
  className = 'w-full h-full'
}: ChessPieceProps) {
  const code = getPieceCode(color, type);
  const customSrc = customPieces?.[code];
  const [imgFailed, setImgFailed] = useState(false);
  const uid = useId().replace(/:/g, '');

  useEffect(() => {
    setImgFailed(false);
  }, [customSrc]);

  if (customSrc && !imgFailed) {
    return (
      <img
        src={customSrc}
        alt={code}
        draggable={false}
        onError={() => setImgFailed(true)}
        className={`${className} object-contain pointer-events-none select-none`}
      />
    );
  }

  const isWhite = color === 'w';

  if (piecePreset === 'neo') {
    return renderNeoPiece(type, isWhite, className);
  }
  if (piecePreset === 'gothic') {
    return renderGothicPiece(type, isWhite, className);
  }
  if (piecePreset === 'minimal') {
    return renderMinimalPiece(type, isWhite, className);
  }
  if (piecePreset === 'brass_ivory') {
    return renderBrassIvoryPiece(type, isWhite, uid, className);
  }
  if (piecePreset === 'glass') {
    return renderGlassPiece(type, isWhite, squareIsLight, uid, className);
  }

  return renderClassicPiece(type, isWhite, className);
}

function renderClassicPiece(type: PieceSymbol, isWhite: boolean, className: string) {
  const fill = isWhite ? '#F7F5FC' : '#1E2433';
  const stroke = isWhite ? '#1D2230' : '#0E121C';
  const detail = isWhite ? '#1D2230' : '#C9D2E8';
  const highlight = isWhite ? '#FFFFFF' : '#4E5A78';

  return (
    <svg
      viewBox="0 0 45 45"
      className={className}
      aria-hidden="true"
      data-piece-preset="classic"
      style={{
        filter: isWhite
          ? 'drop-shadow(0 2px 2px rgba(8,10,18,0.45))'
          : 'drop-shadow(0 2px 3px rgba(0,0,0,0.55))'
      }}
    >
      {type === 'p' && (
        <g>
          <path
            d="M22.5 9c-2.21 0-4 1.79-4 4 0 .89.29 1.71.78 2.38C17.33 16.5 16 18.59 16 21c0 2.03.94 3.84 2.41 5.03-3 1.06-7.41 5.55-7.41 13.47h23c0-7.92-4.41-12.41-7.41-13.47 1.47-1.19 2.41-3 2.41-5.03 0-2.41-1.33-4.5-3.28-5.62.49-.67.78-1.49.78-2.38 0-2.21-1.79-4-4-4z"
            fill={fill}
            stroke={stroke}
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path
            d="M14.5 36.2h16"
            stroke={isWhite ? '#D5CEE2' : highlight}
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <circle cx="21" cy="11.8" r="1.1" fill={highlight} opacity={isWhite ? 0.9 : 0.45} />
        </g>
      )}

      {type === 'r' && (
        <g strokeLinecap="round" strokeLinejoin="round">
          <path
            d="M9 39h27v-3H9v3zM12 36v-4h21v4H12zM11 14V9h4v2h5V9h5v2h5V9h4v5"
            fill={fill}
            stroke={stroke}
            strokeWidth="1.5"
          />
          <path d="M34 14l-3 3H14l-3-3" fill={fill} stroke={stroke} strokeWidth="1.5" />
          <path d="M31 17v12.5H14V17" fill={fill} stroke={stroke} strokeWidth="1.5" />
          <path d="M31 29.5l1.5 2.5h-20l1.5-2.5" fill={fill} stroke={stroke} strokeWidth="1.5" />
          <path d="M11 14h23" fill="none" stroke={detail} strokeWidth="1.2" opacity={isWhite ? 0.5 : 0.65} />
          <path d="M14.5 29.5h16" fill="none" stroke={detail} strokeWidth="1.1" opacity={isWhite ? 0.35 : 0.55} />
          <path d="M13 35.5h19" fill="none" stroke={highlight} strokeWidth="1" opacity={isWhite ? 0.6 : 0.35} />
        </g>
      )}

      {type === 'n' && (
        <g strokeLinecap="round" strokeLinejoin="round">
          <path
            d="M22 10c10.5 1 16.5 8 16 29H15c0-9 10-6.5 8-21"
            fill={fill}
            stroke={stroke}
            strokeWidth="1.5"
          />
          <path
            d="M24 18c.38 2.91-5.55 7.37-8 9-3 2-2.82 4.34-5 4-1.042-.94 1.41-3.04 0-3-1 0 .19 1.23-1 2-1 0-4.003 1-4-4 0-2 6-12 6-12s1.89-1.9 2-3.5c-.73-.994-.5-2-.5-3 1-1 3 2.5 3 2.5h2s.78-1.992 2.5-3c1 0 1 3 1 3"
            fill={fill}
            stroke={stroke}
            strokeWidth="1.5"
          />
          <circle cx="15" cy="14.5" r="0.95" fill={detail} />
          <path d="M9.5 25.5a0.5 0.5 0 1 1-1 0 0.5 0.5 0 1 1 1 0z" fill={detail} />
          <path
            d="M24.55 10.4L24.1 11.85L24.6 12C27.75 13 30.25 14.49 32.5 18.75C34.75 23.01 35.75 29.06 35.25 39L35.2 39.5H37.45L37.5 39C38 28.94 36.62 22.15 34.25 17.66C31.88 13.17 28.46 11.02 25.06 10.5L24.55 10.4Z"
            fill={highlight}
            opacity={isWhite ? 0.5 : 0.4}
          />
        </g>
      )}

      {type === 'b' && (
        <g strokeLinecap="round" strokeLinejoin="round">
          <path
            d="M9 36c3.39-.97 10.11.43 13.5-2 3.39 2.43 10.11 1.03 13.5 2 0 0 1.65.54 3 2-.68.97-1.65.99-3 .5-3.39-.97-10.11.46-13.5-1-3.39 1.46-10.11.03-13.5 1-1.354.49-2.323.47-3-.5 1.354-1.94 3-2 3-2z"
            fill={fill}
            stroke={stroke}
            strokeWidth="1.5"
          />
          <path
            d="M15 32c2.5 2.5 12.5 2.5 15 0 .5-1.5 0-2 0-2 0-2.5-2.5-4-2.5-4 5.5-1.5 6-11.5-5-15.5-11 4-10.5 14-5 15.5 0 0-2.5 1.5-2.5 4 0 0-.5.5 0 2z"
            fill={fill}
            stroke={stroke}
            strokeWidth="1.5"
          />
          <circle cx="22.5" cy="8" r="2.5" fill={fill} stroke={stroke} strokeWidth="1.5" />
          <path d="M17.5 26h10M15 30h15M22.5 15.5v5M20 18h5" fill="none" stroke={detail} strokeWidth="1.4" />
        </g>
      )}

      {type === 'q' && (
        <g strokeLinecap="round" strokeLinejoin="round">
          <circle cx="6" cy="12" r="2.4" fill={fill} stroke={stroke} strokeWidth="1.4" />
          <circle cx="14" cy="9" r="2.4" fill={fill} stroke={stroke} strokeWidth="1.4" />
          <circle cx="22.5" cy="8" r="2.4" fill={fill} stroke={stroke} strokeWidth="1.4" />
          <circle cx="31" cy="9" r="2.4" fill={fill} stroke={stroke} strokeWidth="1.4" />
          <circle cx="39" cy="12" r="2.4" fill={fill} stroke={stroke} strokeWidth="1.4" />
          <path
            d="M9 26c8.5-1.5 21-1.5 27 0l2.5-12.5L31 25l-.3-14.1-5.2 13.6-3-14.5-3 14.5-5.2-13.6L14 25 6.5 13.5 9 26z"
            fill={fill}
            stroke={stroke}
            strokeWidth="1.5"
          />
          <path
            d="M9 26c0 2 1.5 2 2.5 4 1 1.5 1 1 .5 3.5-1.5 1-1.5 2.5-1.5 2.5-1.5 1.5.5 2.5.5 2.5 6.5 1 16.5 1 23 0 0 0 1.5-1 0-2.5 0 0 .5-1.5-1-2.5-.5-2.5-.5-2 .5-3.5 1-2 2.5-2 2.5-4-8.5-1.5-18.5-1.5-27 0z"
            fill={fill}
            stroke={stroke}
            strokeWidth="1.5"
          />
          <path d="M11 38.5a35 35 1 0 0 23 0" fill="none" stroke={detail} strokeWidth="1.3" />
          <path
            d="M11.5 30c3.5-1 18.5-1 22 0M12 33.5c6-1 15-1 21 0"
            fill="none"
            stroke={detail}
            strokeWidth="1.1"
            opacity={isWhite ? 0.6 : 0.7}
          />
        </g>
      )}

      {type === 'k' && (
        <g strokeLinecap="round" strokeLinejoin="round">
          <path d="M22.5 11.63V6M20 8h5" fill="none" stroke={stroke} strokeWidth="2.1" />
          <path
            d="M22.5 25s4.5-7.5 3-10.5c0 0-1-2.5-3-2.5s-3 2.5-3 2.5c-1.5 3 3 10.5 3 10.5"
            fill={fill}
            stroke={stroke}
            strokeWidth="1.5"
          />
          <path
            d="M11.5 37c5.5 3.5 15.5 3.5 21 0v-7s9-4.5 6-10.5c-4-6.5-13.5-3.5-16 4V27v-3.5c-3.5-7.5-13-10.5-16-4-3 6 5 10 5 10V37z"
            fill={fill}
            stroke={stroke}
            strokeWidth="1.5"
          />
          <path
            d="M11.5 30c5.5-3 15.5-3 21 0M11.5 33.5c5.5-3 15.5-3 21 0M11.5 37c5.5-3 15.5-3 21 0"
            fill="none"
            stroke={detail}
            strokeWidth="1.3"
            opacity={isWhite ? 0.65 : 0.72}
          />
          {!isWhite && (
            <path d="M22.5 11.63V6M20 8h5" fill="none" stroke={highlight} strokeWidth="0.9" opacity="0.8" />
          )}
        </g>
      )}
    </svg>
  );
}

/**
 * Neo / Modern — sleek rounded silhouettes, thick uniform outlines, crisp high-contrast sheen.
 */
function renderNeoPiece(type: PieceSymbol, isWhite: boolean, className: string) {
  const fill = isWhite ? '#FFFFFF' : '#1A202E';
  const stroke = isWhite ? '#192030' : '#E2E8F0';
  const inner = isWhite ? '#DCE3F2' : '#323E57';
  const accent = isWhite ? '#6366F1' : '#818CF8';

  return (
    <svg
      viewBox="0 0 45 45"
      className={className}
      aria-hidden="true"
      data-piece-preset="neo"
      style={{
        filter: 'drop-shadow(0 2px 3px rgba(0,0,0,0.42))'
      }}
    >
      <g stroke={stroke} strokeWidth="2.1" strokeLinejoin="round" strokeLinecap="round">
        {type === 'p' && (
          <>
            <rect x="11" y="34" width="23" height="5.5" rx="2.75" fill={fill} />
            <path d="M15.5 34c0-5.8 3-10.2 3.8-13.5h6.4c.8 3.3 3.8 7.7 3.8 13.5z" fill={fill} />
            <circle cx="22.5" cy="14" r="5.6" fill={fill} />
            <rect x="15" y="19.5" width="15" height="3" rx="1.5" fill={inner} />
            <path d="M14.5 36.7h16" stroke={accent} strokeWidth="1.4" opacity="0.7" />
          </>
        )}
        {type === 'r' && (
          <>
            <rect x="10" y="34.5" width="25" height="5" rx="2.5" fill={fill} />
            <path d="M13 34.5l1.8-17h15.4l1.8 17z" fill={fill} />
            <path d="M10.5 17.5V9.5h4.8v3.2h4.2V9.5h6v3.2h4.2V9.5h4.8v8z" fill={fill} />
            <rect x="18.5" y="21" width="8" height="9" rx="2" fill={inner} stroke="none" />
            <path d="M12.5 17.5h20" stroke={accent} strokeWidth="1.5" />
          </>
        )}
        {type === 'n' && (
          <>
            <rect x="10.5" y="34.5" width="24" height="5" rx="2.5" fill={fill} />
            <path
              d="M15 34.5c0-6.5 4.2-9.5 4.2-13.5l-4.5 2.5c-2.2 1.2-5 .3-5.2-2.2-.2-2 1.5-4.3 4-6.3L19 9l2.5 2.2 2.8-2.2c7.5 1 12.2 7.5 12.2 18.2 0 2.8-.6 5.2-1.5 7.3z"
              fill={fill}
            />
            <path d="M24 12.5c4.5 2 8 6.8 8.3 15.8" fill="none" stroke={accent} strokeWidth="1.8" />
            <circle cx="17.2" cy="14.5" r="1.4" fill={stroke} stroke="none" />
          </>
        )}
        {type === 'b' && (
          <>
            <rect x="10.5" y="34.5" width="24" height="5" rx="2.5" fill={fill} />
            <path
              d="M14.5 34.5c0-3.2 1.8-5.5 3-7-4.5-3.2-4.8-10.2 5-16.5 9.8 6.3 9.5 13.3 5 16.5 1.2 1.5 3 3.8 3 7z"
              fill={fill}
            />
            <circle cx="22.5" cy="8.2" r="2.8" fill={accent} />
            <path d="M19 20.5l7-4.2" stroke={accent} strokeWidth="2" />
            <path d="M15 30.5h15" stroke={inner} strokeWidth="2" />
          </>
        )}
        {type === 'q' && (
          <>
            <rect x="10" y="34.5" width="25" height="5" rx="2.5" fill={fill} />
            <path d="M13 34.5l-1.2-6L7 15l7.5 7.5L18 11l4.5 9.5L27 11l3.5 11.5L38 15l-4.8 13.5-1.2 6z" fill={fill} />
            <circle cx="7" cy="12.5" r="2.3" fill={accent} />
            <circle cx="18" cy="8.8" r="2.3" fill={accent} />
            <circle cx="27" cy="8.8" r="2.3" fill={accent} />
            <circle cx="38" cy="12.5" r="2.3" fill={accent} />
            <path d="M13 29.5h19" stroke={accent} strokeWidth="1.6" />
          </>
        )}
        {type === 'k' && (
          <>
            <rect x="10" y="34.5" width="25" height="5" rx="2.5" fill={fill} />
            <path
              d="M13.5 34.5v-5.8c-4.5-2.5-6.5-8.5-3.2-12.2 3-3.5 8.5-2.5 12.2 2.2 3.7-4.7 9.2-5.7 12.2-2.2 3.3 3.7 1.3 9.7-3.2 12.2v5.8z"
              fill={fill}
            />
            <path d="M22.5 13.2V5.8M18.8 9.2h7.4" stroke={accent} strokeWidth="2.8" />
            <path d="M14 29.5h17" stroke={inner} strokeWidth="2" />
          </>
        )}
      </g>
    </svg>
  );
}

/**
 * Royal / Gothic — sharp spires, regal diamond accents, thin ornate double-line borders.
 */
function renderGothicPiece(type: PieceSymbol, isWhite: boolean, className: string) {
  const fill = isWhite ? '#F5EFE4' : '#191426';
  const stroke = isWhite ? '#2E233A' : '#D8B36A';
  const trim = isWhite ? '#A67C37' : '#F3D78E';
  const inner = isWhite ? '#DFD0B5' : '#2C2242';

  return (
    <svg
      viewBox="0 0 45 45"
      className={className}
      aria-hidden="true"
      data-piece-preset="gothic"
      style={{
        filter: 'drop-shadow(0 2px 3px rgba(0,0,0,0.52))'
      }}
    >
      <g stroke={stroke} strokeLinejoin="round" strokeLinecap="round">
        {type === 'p' && (
          <>
            <path d="M10.5 39.5l3-4.5h18l3 4.5z" fill={fill} strokeWidth="1.4" />
            <path d="M15.5 35l3-15.5h8l3 15.5z" fill={fill} strokeWidth="1.4" />
            <path d="M16 20l6.5-2.8L29 20l-6.5 2.5z" fill={inner} strokeWidth="1.1" />
            <path d="M22.5 7.5l4.2 5.8-4.2 4.4-4.2-4.4z" fill={fill} strokeWidth="1.4" />
            <path d="M22.5 23.5v8" stroke={trim} strokeWidth="1.1" />
          </>
        )}
        {type === 'r' && (
          <>
            <path d="M9 39.5l2.5-4.5h22l2.5 4.5z" fill={fill} strokeWidth="1.4" />
            <path d="M13.5 35l1.8-18h14.4l1.8 18z" fill={fill} strokeWidth="1.4" />
            <path d="M11 17l2.5-3h18l2.5 3H11z" fill={inner} strokeWidth="1.2" />
            <path d="M10.5 14V7.5l3 2 2.5-2v4h3V7.5l3.5 2.2L26 7.5v4h3v-4l2.5 2 3-2V14z" fill={fill} strokeWidth="1.4" />
            <path d="M22.5 20.5l2.8 4.2-2.8 4.2-2.8-4.2z" fill="none" stroke={trim} strokeWidth="1.2" />
          </>
        )}
        {type === 'n' && (
          <>
            <path d="M10 39.5l2.8-4.5h19.4l2.8 4.5z" fill={fill} strokeWidth="1.4" />
            <path
              d="M14.5 35c1-7 5-9.8 5.2-14.2L12.5 25l-4-2 5-10 4-3.5L19 6l3 2.8 3.5-2c7 2.5 11.2 9.5 11.2 19.2 0 3.2-.8 6.5-2.2 9z"
              fill={fill}
              strokeWidth="1.4"
            />
            <path d="M25.5 9.5l5 7.5-1.5 10.5 2.5 5.5" fill="none" stroke={trim} strokeWidth="1.15" />
            <path d="M14.8 15.5l2.4-.9" stroke={trim} strokeWidth="1.3" />
            <circle cx="16.5" cy="14" r="0.9" fill={stroke} stroke="none" />
          </>
        )}
        {type === 'b' && (
          <>
            <path d="M9.5 39.5l3-4.5h20l3 4.5z" fill={fill} strokeWidth="1.4" />
            <path
              d="M14.5 35l2-6.2C13 24.5 15 16 22.5 9.5c7.5 6.5 9.5 15 6 19.3l2 6.2z"
              fill={fill}
              strokeWidth="1.4"
            />
            <path d="M22.5 4.8l2 2.7-2 2.4-2-2.4z" fill={trim} strokeWidth="1" />
            <path d="M22.5 15.5v11M18.5 20.5h8" stroke={trim} strokeWidth="1.3" />
            <path d="M15.5 29.8h14" stroke={trim} strokeWidth="1.1" />
          </>
        )}
        {type === 'q' && (
          <>
            <path d="M9 39.5l2.8-4.5h21.4l2.8 4.5z" fill={fill} strokeWidth="1.4" />
            <path d="M12.5 35l-1-6L5.5 13l8.5 9 3.5-12 5 11.2 5-11.2 3.5 12 8.5-9-6 16-1 6z" fill={fill} strokeWidth="1.4" />
            <path d="M22.5 5.2l2.1 3-2.1 3-2.1-3z" fill={trim} strokeWidth="1" />
            <circle cx="5.5" cy="11.2" r="1.5" fill={trim} strokeWidth="0.9" />
            <circle cx="17.5" cy="8.2" r="1.5" fill={trim} strokeWidth="0.9" />
            <circle cx="27.5" cy="8.2" r="1.5" fill={trim} strokeWidth="0.9" />
            <circle cx="39.5" cy="11.2" r="1.5" fill={trim} strokeWidth="0.9" />
            <path d="M12.2 29.2h20.6M13.5 32.2h18" stroke={trim} strokeWidth="1.05" />
          </>
        )}
        {type === 'k' && (
          <>
            <path d="M9.5 39.5l2.8-4.5h20.4l2.8 4.5z" fill={fill} strokeWidth="1.4" />
            <path
              d="M13 35l-1-7c-4-2.5-6-8-2.8-11.8 3.2-3.8 8.8-3 13.3 2.5 4.5-5.5 10.1-6.3 13.3-2.5 3.2 3.8 1.2 9.3-2.8 11.8l-1 7z"
              fill={fill}
              strokeWidth="1.4"
            />
            <path d="M22.5 14V4.5M18 8.2h9" stroke={trim} strokeWidth="2.1" />
            <path d="M12.5 29h20M13.5 32h18" stroke={trim} strokeWidth="1.05" />
            <path d="M22.5 20l2.6 3.5-2.6 3.5-2.6-3.5z" fill={inner} stroke={trim} strokeWidth="1" />
          </>
        )}
      </g>
    </svg>
  );
}

/**
 * Minimal / Tactile — flat crisp architectural blocks, zero clutter, maximum legibility for analysis.
 */
function renderMinimalPiece(type: PieceSymbol, isWhite: boolean, className: string) {
  const fill = isWhite ? '#F1F5F9' : '#1E2430';
  const stroke = isWhite ? '#0F172A' : '#E2E8F0';
  const cut = isWhite ? '#0F172A' : '#94A3B8';

  return (
    <svg
      viewBox="0 0 45 45"
      className={className}
      aria-hidden="true"
      data-piece-preset="minimal"
    >
      <g stroke={stroke} strokeWidth="2" strokeLinejoin="miter" strokeLinecap="square">
        {type === 'p' && (
          <>
            <polygon points="12,38 33,38 29,22 16,22" fill={fill} />
            <rect x="17" y="10" width="11" height="10" rx="5" fill={fill} />
          </>
        )}
        {type === 'r' && (
          <>
            <rect x="10" y="34" width="25" height="5" fill={fill} />
            <rect x="14" y="17" width="17" height="17" fill={fill} />
            <polygon points="10,17 10,8 15,8 15,12 20,12 20,8 25,8 25,12 30,12 30,8 35,8 35,17" fill={fill} />
          </>
        )}
        {type === 'n' && (
          <>
            <rect x="10" y="34" width="25" height="5" fill={fill} />
            <polygon points="14,34 19,20 10,23 8,16 17,9 26,9 35,18 35,34" fill={fill} />
            <rect x="16" y="14" width="3" height="3" fill={cut} stroke="none" />
          </>
        )}
        {type === 'b' && (
          <>
            <rect x="10" y="34" width="25" height="5" fill={fill} />
            <polygon points="14,34 17,22 22.5,10 28,22 31,34" fill={fill} />
            <circle cx="22.5" cy="7.5" r="2.5" fill={fill} />
            <line x1="19" y1="22" x2="26" y2="22" stroke={cut} strokeWidth="2" />
            <line x1="22.5" y1="18.5" x2="22.5" y2="25.5" stroke={cut} strokeWidth="2" />
          </>
        )}
        {type === 'q' && (
          <>
            <rect x="10" y="34" width="25" height="5" fill={fill} />
            <polygon points="12,34 7,14 16,22 22.5,9 29,22 38,14 33,34" fill={fill} />
            <rect x="5" y="11" width="4" height="4" fill={fill} />
            <rect x="20.5" y="6" width="4" height="4" fill={fill} />
            <rect x="36" y="11" width="4" height="4" fill={fill} />
          </>
        )}
        {type === 'k' && (
          <>
            <rect x="10" y="34" width="25" height="5" fill={fill} />
            <polygon points="12,34 9,19 22.5,15 36,19 33,34" fill={fill} />
            <line x1="22.5" y1="14" x2="22.5" y2="5" strokeWidth="3.2" />
            <line x1="17.5" y1="9" x2="27.5" y2="9" strokeWidth="3.2" />
            <line x1="15" y1="28" x2="30" y2="28" stroke={cut} strokeWidth="2" />
          </>
        )}
      </g>
    </svg>
  );
}

/**
 * Brass & Ivory — warm antique ivory vs burnished bronze with metallic linear gradients.
 */
function renderBrassIvoryPiece(type: PieceSymbol, isWhite: boolean, uid: string, className: string) {
  const gradId = `bi-${uid}`;
  const stroke = isWhite ? '#5C4326' : '#E7C582';
  const accent = isWhite ? '#B88B44' : '#F3D89A';
  const stopA = isWhite ? '#FFF7E4' : '#9B6B38';
  const stopB = isWhite ? '#E6CFA0' : '#4E2E14';
  const stopC = isWhite ? '#C9A86A' : '#2C1709';

  return (
    <svg
      viewBox="0 0 45 45"
      className={className}
      aria-hidden="true"
      data-piece-preset="brass_ivory"
      style={{
        filter: 'drop-shadow(0 2px 3px rgba(0,0,0,0.52))'
      }}
    >
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={stopA} />
          <stop offset="58%" stopColor={stopB} />
          <stop offset="100%" stopColor={stopC} />
        </linearGradient>
      </defs>
      <g fill={`url(#${gradId})`} stroke={stroke} strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round">
        {type === 'p' && (
          <>
            <path d="M22.5 9c-2.21 0-4 1.79-4 4 0 .89.29 1.71.78 2.38C17.33 16.5 16 18.59 16 21c0 2.03.94 3.84 2.41 5.03-3 1.06-7.41 5.55-7.41 13.47h23c0-7.92-4.41-12.41-7.41-13.47 1.47-1.19 2.41-3 2.41-5.03 0-2.41-1.33-4.5-3.28-5.62.49-.67.78-1.49.78-2.38 0-2.21-1.79-4-4-4z" />
            <path d="M13.5 36.2h18" fill="none" stroke={accent} strokeWidth="1.6" />
          </>
        )}
        {type === 'r' && (
          <>
            <path d="M9 39h27v-3H9v3zM12 36v-4h21v4H12zM11 14V9h4v2h5V9h5v2h5V9h4v5" />
            <path d="M34 14l-3 3H14l-3-3M31 17v12.5H14V17M31 29.5l1.5 2.5h-20l1.5-2.5" />
            <path d="M11 14h23M13.5 32.5h18" fill="none" stroke={accent} strokeWidth="1.4" />
          </>
        )}
        {type === 'n' && (
          <>
            <path d="M22 10c10.5 1 16.5 8 16 29H15c0-9 10-6.5 8-21" />
            <path d="M24 18c.38 2.91-5.55 7.37-8 9-3 2-2.82 4.34-5 4-1.04-.94 1.41-3.04 0-3-1 0 .19 1.23-1 2-1 0-4 1-4-4 0-2 6-12 6-12s1.89-1.9 2-3.5c-.73-.99-.5-2-.5-3 1-1 3 2.5 3 2.5h2s.78-1.99 2.5-3c1 0 1 3 1 3" />
            <circle cx="15" cy="14.5" r="1.1" fill={accent} stroke="none" />
            <path d="M25.5 12c4.5 2 8.2 7.5 8.8 18.5" fill="none" stroke={accent} strokeWidth="1.4" />
          </>
        )}
        {type === 'b' && (
          <>
            <path d="M9 36c3.39-.97 10.11.43 13.5-2 3.39 2.43 10.11 1.03 13.5 2 0 0 1.65.54 3 2-.68.97-1.65.99-3 .5-3.39-.97-10.11.46-13.5-1-3.39 1.46-10.11.03-13.5 1-1.35.49-2.32.47-3-.5 1.35-1.94 3-2 3-2z" />
            <path d="M15 32c2.5 2.5 12.5 2.5 15 0 .5-1.5 0-2 0-2 0-2.5-2.5-4-2.5-4 5.5-1.5 6-11.5-5-15.5-11 4-10.5 14-5 15.5 0 0-2.5 1.5-2.5 4 0 0-.5.5 0 2z" />
            <circle cx="22.5" cy="8" r="2.5" />
            <path d="M17.5 26h10M15 30h15M22.5 15.5v5M20 18h5" fill="none" stroke={accent} strokeWidth="1.5" />
          </>
        )}
        {type === 'q' && (
          <>
            <circle cx="6" cy="12" r="2.3" />
            <circle cx="14" cy="9" r="2.3" />
            <circle cx="22.5" cy="8" r="2.3" />
            <circle cx="31" cy="9" r="2.3" />
            <circle cx="39" cy="12" r="2.3" />
            <path d="M9 26c8.5-1.5 21-1.5 27 0l2.5-12.5L31 25l-.3-14.1-5.2 13.6-3-14.5-3 14.5-5.2-13.6L14 25 6.5 13.5 9 26z" />
            <path d="M9 26c0 2 1.5 2 2.5 4 1 1.5 1 1 .5 3.5-1.5 1-1.5 2.5-1.5 2.5-1.5 1.5.5 2.5.5 2.5 6.5 1 16.5 1 23 0 0 0 1.5-1 0-2.5 0 0 .5-1.5-1-2.5-.5-2.5-.5-2 .5-3.5 1-2 2.5-2 2.5-4-8.5-1.5-18.5-1.5-27 0z" />
            <path d="M11.5 30c3.5-1 18.5-1 22 0M12 34c6-1 15-1 21 0" fill="none" stroke={accent} strokeWidth="1.3" />
          </>
        )}
        {type === 'k' && (
          <>
            <path d="M22.5 11.63V6M20 8h5" fill="none" stroke={accent} strokeWidth="2.4" />
            <path d="M22.5 25s4.5-7.5 3-10.5c0 0-1-2.5-3-2.5s-3 2.5-3 2.5c-1.5 3 3 10.5 3 10.5" />
            <path d="M11.5 37c5.5 3.5 15.5 3.5 21 0v-7s9-4.5 6-10.5c-4-6.5-13.5-3.5-16 4V27v-3.5c-3.5-7.5-13-10.5-16-4-3 6 5 10 5 10V37z" />
            <path d="M11.5 30c5.5-3 15.5-3 21 0M11.5 33.5c5.5-3 15.5-3 21 0" fill="none" stroke={accent} strokeWidth="1.35" />
          </>
        )}
      </g>
    </svg>
  );
}

/**
 * Frosted Glass / Thin Stroke — translucent crystalline pieces with stroke adapting to square lightness.
 */
function renderGlassPiece(
  type: PieceSymbol,
  isWhite: boolean,
  squareIsLight: boolean | undefined,
  uid: string,
  className: string
) {
  const gradId = `gl-${uid}`;
  const isLightSq = squareIsLight === true;
  const stroke = isWhite
    ? isLightSq
      ? 'rgba(15,23,42,0.88)'
      : 'rgba(255,255,255,0.94)'
    : isLightSq
      ? 'rgba(15,23,42,0.95)'
      : 'rgba(196,181,253,0.92)';
  const fillA = isWhite
    ? isLightSq
      ? 'rgba(255,255,255,0.82)'
      : 'rgba(241,245,249,0.52)'
    : isLightSq
      ? 'rgba(15,23,42,0.68)'
      : 'rgba(15,23,42,0.74)';
  const fillB = isWhite
    ? isLightSq
      ? 'rgba(203,213,225,0.56)'
      : 'rgba(148,163,184,0.22)'
    : isLightSq
      ? 'rgba(51,65,85,0.58)'
      : 'rgba(99,102,241,0.26)';
  const spec = isWhite ? 'rgba(255,255,255,0.95)' : 'rgba(196,181,253,0.75)';

  return (
    <svg
      viewBox="0 0 45 45"
      className={className}
      aria-hidden="true"
      data-piece-preset="glass"
      style={{
        filter: isWhite
          ? 'drop-shadow(0 2px 4px rgba(15,23,42,0.4))'
          : 'drop-shadow(0 2px 5px rgba(0,0,0,0.62))'
      }}
    >
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={fillA} />
          <stop offset="100%" stopColor={fillB} />
        </linearGradient>
      </defs>
      <g fill={`url(#${gradId})`} stroke={stroke} strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round">
        {type === 'p' && (
          <>
            <path d="M22.5 9c-2.21 0-4 1.79-4 4 0 .89.29 1.71.78 2.38C17.33 16.5 16 18.59 16 21c0 2.03.94 3.84 2.41 5.03-3 1.06-7.41 5.55-7.41 13.47h23c0-7.92-4.41-12.41-7.41-13.47 1.47-1.19 2.41-3 2.41-5.03 0-2.41-1.33-4.5-3.28-5.62.49-.67.78-1.49.78-2.38 0-2.21-1.79-4-4-4z" />
            <path d="M19.8 11.4c.8-.9 2-1.2 3-1" fill="none" stroke={spec} strokeWidth="1.2" />
            <path d="M14.5 36.2h16" fill="none" stroke={spec} strokeWidth="1" opacity="0.7" />
          </>
        )}
        {type === 'r' && (
          <>
            <path d="M9 39h27v-3H9v3zM12 36v-4h21v4H12zM11 14V9h4v2h5V9h5v2h5V9h4v5" />
            <path d="M34 14l-3 3H14l-3-3M31 17v12.5H14V17M31 29.5l1.5 2.5h-20l1.5-2.5" />
            <path d="M17 19.5v8" fill="none" stroke={spec} strokeWidth="1.2" opacity="0.75" />
          </>
        )}
        {type === 'n' && (
          <>
            <path d="M22 10c10.5 1 16.5 8 16 29H15c0-9 10-6.5 8-21" />
            <path d="M24 18c.38 2.91-5.55 7.37-8 9-3 2-2.82 4.34-5 4-1.04-.94 1.41-3.04 0-3-1 0 .19 1.23-1 2-1 0-4 1-4-4 0-2 6-12 6-12s1.89-1.9 2-3.5c-.73-.99-.5-2-.5-3 1-1 3 2.5 3 2.5h2s.78-1.99 2.5-3c1 0 1 3 1 3" />
            <circle cx="15" cy="14.5" r="1" fill={spec} stroke="none" />
            <path d="M25.5 12c4.5 2 8 7 8.5 18" fill="none" stroke={spec} strokeWidth="1.2" opacity="0.75" />
          </>
        )}
        {type === 'b' && (
          <>
            <path d="M9 36c3.39-.97 10.11.43 13.5-2 3.39 2.43 10.11 1.03 13.5 2 0 0 1.65.54 3 2-.68.97-1.65.99-3 .5-3.39-.97-10.11.46-13.5-1-3.39 1.46-10.11.03-13.5 1-1.35.49-2.32.47-3-.5 1.35-1.94 3-2 3-2z" />
            <path d="M15 32c2.5 2.5 12.5 2.5 15 0 .5-1.5 0-2 0-2 0-2.5-2.5-4-2.5-4 5.5-1.5 6-11.5-5-15.5-11 4-10.5 14-5 15.5 0 0-2.5 1.5-2.5 4 0 0-.5.5 0 2z" />
            <circle cx="22.5" cy="8" r="2.5" />
            <path d="M22.5 15.5v5M20 18h5M17.5 26h10" fill="none" stroke={spec} strokeWidth="1.2" opacity="0.82" />
          </>
        )}
        {type === 'q' && (
          <>
            <circle cx="6" cy="12" r="2.3" />
            <circle cx="14" cy="9" r="2.3" />
            <circle cx="22.5" cy="8" r="2.3" />
            <circle cx="31" cy="9" r="2.3" />
            <circle cx="39" cy="12" r="2.3" />
            <path d="M9 26c8.5-1.5 21-1.5 27 0l2.5-12.5L31 25l-.3-14.1-5.2 13.6-3-14.5-3 14.5-5.2-13.6L14 25 6.5 13.5 9 26z" />
            <path d="M9 26c0 2 1.5 2 2.5 4 1 1.5 1 1 .5 3.5-1.5 1-1.5 2.5-1.5 2.5-1.5 1.5.5 2.5.5 2.5 6.5 1 16.5 1 23 0 0 0 1.5-1 0-2.5 0 0 .5-1.5-1-2.5-.5-2.5-.5-2 .5-3.5 1-2 2.5-2 2.5-4-8.5-1.5-18.5-1.5-27 0z" />
            <path d="M12 30c3.5-1 17.5-1 21 0" fill="none" stroke={spec} strokeWidth="1.1" opacity="0.8" />
          </>
        )}
        {type === 'k' && (
          <>
            <path d="M22.5 11.63V6M20 8h5" fill="none" stroke={stroke} strokeWidth="2.1" />
            <path d="M22.5 25s4.5-7.5 3-10.5c0 0-1-2.5-3-2.5s-3 2.5-3 2.5c-1.5 3 3 10.5 3 10.5" />
            <path d="M11.5 37c5.5 3.5 15.5 3.5 21 0v-7s9-4.5 6-10.5c-4-6.5-13.5-3.5-16 4V27v-3.5c-3.5-7.5-13-10.5-16-4-3 6 5 10 5 10V37z" />
            <path d="M12 30c5.2-2.6 14.8-2.6 20 0M12 33.5c5.2-2.6 14.8-2.6 20 0" fill="none" stroke={spec} strokeWidth="1.15" opacity="0.8" />
          </>
        )}
      </g>
    </svg>
  );
}

export const PIECE_LABELS_VI: Record<PieceSymbol, string> = {
  k: 'Vua',
  q: 'Hậu',
  r: 'Xe',
  b: 'Tượng',
  n: 'Mã',
  p: 'Tốt'
};
