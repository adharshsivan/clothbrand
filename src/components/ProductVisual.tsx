import { useState } from 'react';
import type { Product } from '../data/catalog';

interface ProductVisualProps {
  product: Product;
  className?: string;
}

export function ProductVisual({ product, className = '' }: ProductVisualProps) {
  const [imgFailed, setImgFailed] = useState(false);

  if (product.svgArt || imgFailed) {
    return (
      <div
        className={`relative w-full h-full overflow-hidden bg-gradient-to-br from-[#F5EDE1] via-[#EDE0CE] to-[#E2D0B8] flex items-center justify-center ${className}`}
        role="img"
        aria-label={product.altText}
      >
        <StudioVectorIllustration variant={product.svgArt ?? 'medallion-necklace'} />
      </div>
    );
  }

  return (
    <div className={`relative w-full h-full overflow-hidden bg-sand ${className}`}>
      <img
        src={product.imageUrl}
        alt={product.altText}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        style={{ objectPosition: product.imageFocus ?? 'center center' }}
        className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
      />
    </div>
  );
}

function StudioVectorIllustration({ variant }: { variant: NonNullable<Product['svgArt']> }) {
  return (
    <svg
      viewBox="0 0 400 300"
      className="w-full h-full"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F4DC9C" />
          <stop offset="45%" stopColor="#D4A34A" />
          <stop offset="100%" stopColor="#9D6E23" />
        </linearGradient>
        <linearGradient id="pearlGrad" x1="20%" y1="10%" x2="90%" y2="90%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="55%" stopColor="#F4EDE2" />
          <stop offset="100%" stopColor="#D7C9B8" />
        </linearGradient>
        <linearGradient id="leatherIvory" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FAF5EE" />
          <stop offset="100%" stopColor="#E1D2BE" />
        </linearGradient>
        <filter id="softDrop" x="-15%" y="-15%" width="130%" height="140%">
          <feDropShadow dx="0" dy="10" stdDeviation="8" floodColor="#4A2C12" floodOpacity="0.18" />
        </filter>
      </defs>

      {/* Soft travertine plinth */}
      <rect x="35" y="218" width="330" height="44" rx="4" fill="#E8D8C2" opacity="0.7" />
      <line x1="35" y1="218" x2="365" y2="218" stroke="#D3BE9F" strokeWidth="1.5" />

      {variant === 'pearl-cuff' && (
        <g filter="url(#softDrop)">
          <ellipse cx="200" cy="154" rx="88" ry="56" fill="none" stroke="url(#goldGrad)" strokeWidth="22" />
          <ellipse cx="200" cy="154" rx="88" ry="56" fill="none" stroke="#FFF4D6" strokeWidth="2" opacity="0.55" />
          <rect x="190" y="198" width="20" height="24" fill="#EDE0CE" />
          {[140, 165, 190, 210, 235, 260].map((cx, i) => (
            <circle
              key={cx}
              cx={cx}
              cy={i % 2 === 0 ? 101 : 104}
              r="8.5"
              fill="url(#pearlGrad)"
              stroke="#C99A44"
              strokeWidth="1.5"
            />
          ))}
        </g>
      )}

      {variant === 'pearl-drops' && (
        <g filter="url(#softDrop)">
          {[150, 250].map((x) => (
            <g key={x}>
              <circle cx={x} cy="86" r="8" fill="url(#goldGrad)" />
              <rect x={x - 2} y="94" width="4" height="36" rx="2" fill="url(#goldGrad)" />
              <circle cx={x} cy="134" r="4.5" fill="url(#goldGrad)" />
              <ellipse cx={x} cy="164" rx="18" ry="24" fill="url(#pearlGrad)" />
              <ellipse cx={x - 5} cy="155" rx="4" ry="7" fill="#FFFFFF" opacity="0.85" />
            </g>
          ))}
        </g>
      )}

      {variant === 'snake-chain' && (
        <g filter="url(#softDrop)">
          <path
            d="M 85 78 Q 200 228 315 78"
            fill="none"
            stroke="url(#goldGrad)"
            strokeWidth="12"
            strokeLinecap="round"
          />
          <path
            d="M 108 92 Q 200 198 292 92"
            fill="none"
            stroke="#F6DF9F"
            strokeWidth="5"
            strokeLinecap="round"
            opacity="0.85"
          />
          <circle cx="200" cy="153" r="6" fill="url(#goldGrad)" />
        </g>
      )}

      {variant === 'medallion-necklace' && (
        <g filter="url(#softDrop)">
          <path d="M 110 66 Q 200 196 290 66" fill="none" stroke="url(#goldGrad)" strokeWidth="3.5" />
          <path d="M 128 70 Q 200 156 272 70" fill="none" stroke="url(#goldGrad)" strokeWidth="2.5" />
          <circle cx="200" cy="128" r="14" fill="url(#goldGrad)" stroke="#FFF2C6" strokeWidth="1.5" />
          <circle cx="200" cy="128" r="7" fill="none" stroke="#8C5F1B" strokeWidth="1" opacity="0.55" />
          <rect x="195" y="160" width="10" height="34" rx="3" fill="url(#goldGrad)" />
        </g>
      )}

      {variant === 'knit-top' && (
        <g filter="url(#softDrop)">
          <path
            d="M 145 72 L 175 66 Q 200 84 225 66 L 255 72 L 308 118 L 284 148 L 256 126 L 256 220 L 144 220 L 144 126 L 116 148 L 92 118 Z"
            fill="#4E3017"
          />
          <path d="M 172 68 Q 200 94 228 68" fill="none" stroke="#361E0B" strokeWidth="4" />
          <rect x="144" y="206" width="112" height="14" fill="#3E2410" />
        </g>
      )}

      {variant === 'wide-trouser' && (
        <g filter="url(#softDrop)">
          <rect x="142" y="60" width="116" height="18" rx="2" fill="#B58E5E" />
          <path d="M 142 78 L 258 78 L 278 232 L 210 232 L 200 135 L 190 232 L 122 232 Z" fill="#C7A172" />
          <line x1="168" y1="78" x2="156" y2="230" stroke="#A17B4C" strokeWidth="2" />
          <line x1="232" y1="78" x2="244" y2="230" stroke="#A17B4C" strokeWidth="2" />
          <circle cx="200" cy="69" r="3.5" fill="#4A2C12" />
        </g>
      )}

      {variant === 'quilted-sling' && (
        <g filter="url(#softDrop)">
          <path d="M 145 104 Q 200 32 255 104" fill="none" stroke="url(#goldGrad)" strokeWidth="5" strokeDasharray="6 4" />
          <rect x="122" y="104" width="156" height="114" rx="14" fill="url(#leatherIvory)" stroke="#CBB79F" strokeWidth="2" />
          <path d="M 124 118 Q 200 174 276 118" fill="#EFE4D5" stroke="#CDBBA3" strokeWidth="1.5" />
          <line x1="150" y1="146" x2="185" y2="216" stroke="#DFCBB5" strokeWidth="1.2" />
          <line x1="250" y1="146" x2="215" y2="216" stroke="#DFCBB5" strokeWidth="1.2" />
          <rect x="188" y="142" width="24" height="16" rx="4" fill="url(#goldGrad)" />
        </g>
      )}

      {variant === 'cognac-tote' && (
        <g filter="url(#softDrop)">
          <path d="M 160 100 C 160 54, 240 54, 240 100" fill="none" stroke="#6E3917" strokeWidth="9" strokeLinecap="round" />
          <path d="M 118 100 L 282 100 L 292 222 L 108 222 Z" rx="10" fill="#8E4E24" stroke="#5E3012" strokeWidth="2" />
          <path d="M 118 100 L 282 100 L 274 146 Q 200 162 126 146 Z" fill="#A05A2C" />
          <rect x="186" y="140" width="28" height="20" rx="4" fill="url(#goldGrad)" />
          <circle cx="200" cy="150" r="3" fill="#5E3012" />
        </g>
      )}
    </svg>
  );
}
