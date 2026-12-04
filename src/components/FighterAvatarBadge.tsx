import React from 'react';
import { FighterProfile } from '../types/game';

interface FighterAvatarBadgeProps {
  fighter: FighterProfile;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const FighterAvatarBadge: React.FC<FighterAvatarBadgeProps> = ({
  fighter,
  size = 'md',
  className = '',
}) => {
  const { appearance } = fighter;
  const dims =
    size === 'sm' ? 'w-10 h-10' : size === 'lg' ? 'w-20 h-20' : 'w-14 h-14';

  return (
    <div
      className={`relative rounded-md overflow-hidden border border-white/20 shrink-0 shadow-inner ${dims} ${className}`}
      style={{
        background: `radial-gradient(circle at 50% 25%, ${appearance.accentColor}55, ${appearance.primaryColor}ee 72%, #09090b)`,
      }}
    >
      {/* Stylized bust silhouette matching fighter's skin, hair & armor */}
      <svg viewBox="0 0 64 64" className="w-full h-full">
        {/* Aura ring */}
        <circle
          cx="32"
          cy="30"
          r="26"
          fill="none"
          stroke={appearance.accentColor}
          strokeOpacity="0.35"
          strokeWidth="1.5"
        />
        {/* Shoulders / Costume */}
        <path
          d="M10 64 C12 46, 20 42, 32 42 C44 42, 52 46, 54 64 Z"
          fill={appearance.primaryColor}
          stroke={appearance.accentColor}
          strokeWidth="1.5"
        />
        {/* Neck */}
        <rect x="27" y="34" width="10" height="11" rx="3" fill={appearance.skinTone} />
        {/* Head */}
        <ellipse cx="32" cy="25" rx="11" ry="13" fill={appearance.skinTone} />

        {/* Hair / Headgear silhouette */}
        {appearance.hairStyle === 'spiky' && (
          <path
            d="M19 23 L16 11 L25 16 L32 5 L39 16 L48 11 L45 23 Z"
            fill={appearance.hairColor}
          />
        )}
        {(appearance.hairStyle === 'cowl' || appearance.hairStyle === 'hood') && (
          <path
            d="M18 28 C18 11, 46 11, 46 28 L43 19 L21 19 Z"
            fill={appearance.primaryColor}
          />
        )}
        {appearance.hairStyle === 'visor' && (
          <>
            <path d="M20 20 C20 10, 44 10, 44 20 Z" fill={appearance.primaryColor} />
            <rect x="22" y="21" width="20" height="5" rx="2" fill={appearance.accentColor} />
          </>
        )}
        {appearance.hairStyle === 'turban' && (
          <ellipse cx="32" cy="14" rx="14" ry="8" fill={appearance.primaryColor} />
        )}
        {appearance.hairStyle === 'buns' && (
          <>
            <circle cx="19" cy="15" r="5" fill={appearance.accentColor} />
            <circle cx="45" cy="15" r="5" fill={appearance.accentColor} />
            <path d="M21 21 C21 12, 43 12, 43 21 Z" fill={appearance.hairColor} />
          </>
        )}
        {appearance.hairStyle === 'horns' && (
          <>
            <path d="M23 16 L16 5 L27 13 Z" fill="#1c1917" stroke={appearance.accentColor} strokeWidth="1" />
            <path d="M41 16 L48 5 L37 13 Z" fill="#1c1917" stroke={appearance.accentColor} strokeWidth="1" />
          </>
        )}
        {appearance.hairStyle === 'laurel' && (
          <>
            <path d="M21 20 C21 12, 43 12, 43 20 Z" fill={appearance.hairColor} />
            <path d="M20 18 Q32 12 44 18" stroke="#facc15" strokeWidth="2.5" fill="none" />
          </>
        )}
        {!['spiky', 'cowl', 'hood', 'visor', 'turban', 'buns', 'horns', 'laurel'].includes(
          appearance.hairStyle
        ) && (
          <path
            d="M20 23 C20 11, 44 11, 44 23 C40 18, 24 18, 20 23 Z"
            fill={appearance.hairColor}
          />
        )}

        {/* Eyes */}
        <circle cx="27.5" cy="25" r="1.7" fill={appearance.eyeColor} />
        <circle cx="36.5" cy="25" r="1.7" fill={appearance.eyeColor} />

        {/* Facial details */}
        {appearance.facialFeature === 'mask' && (
          <path d="M22 27 L42 27 L40 37 L24 37 Z" fill={appearance.primaryColor} />
        )}
        {(appearance.facialFeature === 'full_beard' ||
          appearance.facialFeature === 'white_beard') && (
          <path d="M23 29 Q32 42 41 29 L38 38 Q32 42 26 38 Z" fill={appearance.hairColor} />
        )}
        {appearance.facialFeature === 'scar' && (
          <line x1="35" y1="20" x2="39" y2="29" stroke="#dc2626" strokeWidth="1.5" />
        )}
      </svg>
    </div>
  );
};
