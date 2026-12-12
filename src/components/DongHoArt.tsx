import React from 'react';
import { STATIC_ASSETS } from '../assets/assets';
import { BotProfile, SYMBOL_MAP, SymbolId } from '../types/game';

/**
 * Custom Vietnamese Traditional Gold Coin Icon (1 đồng vàng = 10 điểm)
 */
export const GoldCoinIcon: React.FC<{ className?: string }> = ({
  className = 'w-5 h-5',
}) => (
  <svg
    viewBox="0 0 32 32"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <circle cx="16" cy="16" r="14.5" fill="#D98A1A" stroke="#5A3306" strokeWidth="1.8" />
    <circle cx="16" cy="16" r="11.5" fill="#F6C343" stroke="#8C530A" strokeWidth="1.2" />
    <circle cx="13" cy="12" r="4" fill="#FFE89E" opacity="0.45" />
    <rect
      x="12"
      y="12"
      width="8"
      height="8"
      rx="1"
      fill="#7C3F0E"
      stroke="#5A3306"
      strokeWidth="1.4"
    />
    <path d="M16 5.5V8.5M16 23.5V26.5M5.5 16H8.5M23.5 16H26.5" stroke="#8C530A" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);

/**
 * Renders the exact statically-bundled Đông Hồ creature illustration cropped from the reference folk painting
 */
export const DongHoSymbolArt: React.FC<{
  symbol: SymbolId;
  className?: string;
}> = ({ symbol, className = 'w-full h-full' }) => {
  const src = STATIC_ASSETS.symbolImages[symbol];
  const label = SYMBOL_MAP[symbol].name;

  return (
    <img
      src={src}
      alt={label}
      className={`${className} object-contain rounded-lg select-none`}
      draggable={false}
    />
  );
};

/**
 * Creates a warm bamboo/ivory 3D dice face CanvasTexture populated with the exact folk illustration
 */
export function createDiceFaceCanvas(
  symbol: SymbolId,
  onImageLoaded?: () => void,
): HTMLCanvasElement {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  // Base warm bamboo-parchment matching the dice in the reference image
  const grad = ctx.createRadialGradient(size / 2, size / 2, 40, size / 2, size / 2, size * 0.72);
  grad.addColorStop(0, '#F5E4BE');
  grad.addColorStop(1, '#D7B376');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Dark woodblock outer rim
  ctx.strokeStyle = '#231914';
  ctx.lineWidth = 14;
  ctx.strokeRect(10, 10, size - 20, size - 20);

  const img = new Image();
  img.onload = () => {
    ctx.save();
    // Boost contrast and slightly lower brightness so ink outlines read clearly under 3D lighting
    ctx.filter = 'contrast(1.22) saturate(1.14) brightness(0.93)';
    ctx.drawImage(img, 24, 24, size - 48, size - 48);
    ctx.restore();

    // Crisp double woodblock inner outline
    ctx.strokeStyle = '#231914';
    ctx.lineWidth = 8;
    ctx.strokeRect(22, 22, size - 44, size - 44);
    ctx.strokeStyle = '#B92B27';
    ctx.lineWidth = 4;
    ctx.strokeRect(30, 30, size - 60, size - 60);
    if (onImageLoaded) onImageLoaded();
  };
  img.src = STATIC_ASSETS.symbolImages[symbol];

  return canvas;
}

/**
 * 50 Unique Age-Graded Vietnamese Folk-Art SVG Avatars (Children to Elders)
 */
export const BotAvatar: React.FC<{
  profile: BotProfile;
  className?: string;
}> = ({ profile, className = 'w-12 h-12' }) => {
  const { ageGroup, gender, shirtColor, headwear, skinTone, id } = profile;
  const isElder = ageGroup === 'elder';
  const isChild = ageGroup === 'child';
  const isMiddle = ageGroup === 'middle_aged';
  const hairColor = isElder ? '#D8D4CC' : isMiddle ? '#2D2420' : '#1B1411';
  const blushOpacity = isChild || gender === 'F' ? 0.55 : 0.22;
  const hasBeard = gender === 'M' && isElder && id % 2 === 0;
  const hasMustache = gender === 'M' && (isMiddle || isElder) && id % 3 !== 0;
  const hasGlasses = (isElder || isMiddle) && id % 5 === 0;

  return (
    <svg
      viewBox="0 0 80 80"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label={profile.name}
    >
      <circle cx="40" cy="40" r="38" fill="#F6ECD6" stroke="#231914" strokeWidth="2.8" />
      <circle cx="40" cy="40" r="34" stroke="#B92B27" strokeWidth="1.2" strokeDasharray="3 2" />

      {headwear === 'non_la' && (
        <path
          d="M10 34L40 8L70 34C58 38 22 38 10 34Z"
          fill="#E5C57B"
          stroke="#231914"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
      )}

      <path
        d="M15 73C18 58 28 53 40 53C52 53 62 58 65 73"
        fill={shirtColor}
        stroke="#231914"
        strokeWidth="2.4"
      />
      <path d="M33 54L40 62L47 54" stroke="#F6ECD6" strokeWidth="2" strokeLinecap="round" />

      {gender === 'F' && !isElder && (
        <path
          d="M22 36C20 48 22 57 25 60M58 36C60 48 58 57 55 60"
          stroke={hairColor}
          strokeWidth="5"
          strokeLinecap="round"
        />
      )}

      <ellipse
        cx="40"
        cy={isChild ? 39 : 37}
        rx={isChild ? 15.5 : 14.5}
        ry={isChild ? 15 : 16}
        fill={skinTone}
        stroke="#231914"
        strokeWidth="2.4"
      />

      <circle cx="25" cy="39" r="3.2" fill={skinTone} stroke="#231914" strokeWidth="1.8" />
      <circle cx="55" cy="39" r="3.2" fill={skinTone} stroke="#231914" strokeWidth="1.8" />

      {isChild && gender === 'M' ? (
        <path d="M27 30C31 21 49 21 53 30C47 26 33 26 27 30Z" fill={hairColor} />
      ) : (
        <path
          d="M25 34C25 22 33 18 40 18C47 18 55 22 55 34C50 28 45 27 40 27C35 27 30 28 25 34Z"
          fill={hairColor}
          stroke="#231914"
          strokeWidth="1.8"
        />
      )}

      {(headwear === 'bun' || (isChild && gender === 'F')) && (
        <>
          <circle cx="24" cy="23" r="5.5" fill={hairColor} stroke="#231914" strokeWidth="1.8" />
          <circle cx="56" cy="23" r="5.5" fill={hairColor} stroke="#231914" strokeWidth="1.8" />
          <circle cx="24" cy="23" r="2" fill="#B92B27" />
          <circle cx="56" cy="23" r="2" fill="#B92B27" />
        </>
      )}

      {headwear === 'khan_dong' && (
        <path
          d="M24 28C32 22 48 22 56 28L55 22C47 17 33 17 25 22Z"
          fill={gender === 'F' ? '#B92B27' : '#1E4E68'}
          stroke="#231914"
          strokeWidth="2"
        />
      )}

      {headwear === 'ribbon' && (
        <circle cx="52" cy="24" r="4" fill="#D98A1A" stroke="#231914" strokeWidth="1.6" />
      )}

      <circle cx="34" cy="38" r="2" fill="#231914" />
      <circle cx="46" cy="38" r="2" fill="#231914" />
      <path d="M30 33Q34 31 37 33M43 33Q46 31 50 33" stroke={hairColor} strokeWidth="1.6" strokeLinecap="round" />

      {hasGlasses && (
        <g stroke="#5A3306" strokeWidth="1.4">
          <circle cx="34" cy="38" r="4.8" />
          <circle cx="46" cy="38" r="4.8" />
          <line x1="38.8" y1="38" x2="41.2" y2="38" />
        </g>
      )}

      <circle cx="29.5" cy="43" r="3.2" fill="#E05D50" opacity={blushOpacity} />
      <circle cx="50.5" cy="43" r="3.2" fill="#E05D50" opacity={blushOpacity} />

      {isElder && (
        <path d="M29 44Q32 45 33 47M51 44Q48 45 47 47" stroke="#8C6B4F" strokeWidth="1.1" strokeLinecap="round" />
      )}

      <path d="M35 45Q40 49.5 45 45" stroke="#231914" strokeWidth="1.8" strokeLinecap="round" />

      {hasMustache && (
        <path d="M35 44Q40 42 45 44" stroke={hairColor} strokeWidth="2.1" strokeLinecap="round" />
      )}
      {hasBeard && (
        <path
          d="M36 51L40 61L44 51Z"
          fill="#E5E1D8"
          stroke="#231914"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
};
