import React, { RefObject } from 'react';
import { QRCode } from '../utils/qr';
import { GeneratedData } from '../types';

interface BadgeProps {
  data: GeneratedData;
  badgeRef: RefObject<SVGSVGElement>;
}

export const BadgeSVG: React.FC<BadgeProps> = ({ data, badgeRef }) => {
  const { fullName, orcid, timestamp, hashShort, affiliation } = data;
  const date = new Date(timestamp).toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric' });
  const verifyUrl = `usoeticoia.org/v/${hashShort}`;
  const qrUrl = `https://orcid.org/${orcid}`;
  
  const qrModules = QRCode.generate(qrUrl, 21);
  const qrSize = 56;
  const qrPath = QRCode.toSVG(qrModules, qrSize, 1);
  
  return (
    <svg 
      ref={badgeRef} 
      width="480" 
      height="280" 
      viewBox="0 0 480 280" 
      xmlns="http://www.w3.org/2000/svg" 
      className="drop-shadow-2xl rounded-3xl"
    >
      <defs>
        <linearGradient id="cardBg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#f8fafc" />
        </linearGradient>
        <linearGradient id="accent" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#a3e635" />
          <stop offset="50%" stopColor="#22d3ee" />
          <stop offset="100%" stopColor="#a78bfa" />
        </linearGradient>
        <clipPath id="roundedCard">
          <rect width="480" height="280" rx="24" />
        </clipPath>
      </defs>
      
      <rect width="480" height="280" rx="24" fill="url(#cardBg)" />
      <rect width="480" height="280" rx="24" fill="none" stroke="#e2e8f0" strokeWidth="1" />
      
      <rect x="0" y="0" width="480" height="6" fill="url(#accent)" clipPath="url(#roundedCard)" />
      
      <circle cx="44" cy="52" r="20" fill="#f0fdf4" />
      <circle cx="44" cy="52" r="14" fill="#22c55e" />
      <path d="M38 52 L42 56 L50 48" stroke="white" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      
      <text x="76" y="48" fill="#0f172a" fontSize="13" fontWeight="500" fontFamily="sans-serif" letterSpacing="0.5">
        SIGNATARIO VERIFICADO
      </text>
      <text x="76" y="64" fill="#64748b" fontSize="11" fontFamily="sans-serif">
        Compromiso Ético en Inteligencia Artificial
      </text>
      
      <line x1="32" y1="88" x2="448" y2="88" stroke="#e2e8f0" strokeWidth="1" />
      
      <text x="32" y="124" fill="#0f172a" fontSize="22" fontWeight="600" fontFamily="sans-serif">
        {fullName.length > 30 ? fullName.substring(0, 30) + '…' : fullName}
      </text>
      
      <text x="32" y="148" fill="#64748b" fontSize="13" fontFamily="sans-serif">
        {affiliation.length > 44 ? affiliation.substring(0, 44) + '…' : affiliation}
      </text>
      
      <rect x="32" y="168" width="280" height="40" rx="10" fill="#f1f5f9" />
      <circle cx="56" cy="188" r="12" fill="#a6ce39" />
      <text x="52" y="193" fill="white" fontSize="12" fontWeight="700" fontFamily="sans-serif">iD</text>
      <text x="78" y="193" fill="#0f172a" fontSize="14" fontFamily="monospace" fontWeight="500">
        {orcid}
      </text>
      
      <rect x="384" y="112" width="72" height="72" rx="10" fill="#ffffff" stroke="#e2e8f0" strokeWidth="1" />
      <g transform="translate(392, 120)">
        <rect width={qrSize} height={qrSize} fill="white" rx="4" />
        <path d={qrPath} fill="#0f172a" />
      </g>
      <text x="420" y="198" fill="#94a3b8" fontSize="8" fontFamily="sans-serif" textAnchor="middle">
        Escanear ORCID
      </text>
      
      <text x="32" y="240" fill="#94a3b8" fontSize="11" fontFamily="sans-serif">
        Firmado el {date}
      </text>
      <text x="32" y="258" fill="#94a3b8" fontSize="11" fontFamily="monospace">
        ID: {hashShort}
      </text>
      
      <rect x="280" y="224" width="172" height="36" rx="8" fill="#f0fdf4" />
      <text x="366" y="247" fill="#16a34a" fontSize="10" fontFamily="sans-serif" textAnchor="middle" fontWeight="500">
        {verifyUrl}
      </text>
    </svg>
  );
};

interface QRCodeSVGProps {
  url: string;
  size?: number;
  color?: string;
}

export const QRCodeSVG: React.FC<QRCodeSVGProps> = ({ url, size = 64, color = "#0f172a" }) => {
  const modules = QRCode.generate(url, 21);
  const path = QRCode.toSVG(modules, size, 1);
  
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <rect width={size} height={size} fill="white" rx="4" />
      <path d={path} fill={color} />
    </svg>
  );
};