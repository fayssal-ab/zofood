"use client";

import { useMemo } from "react";
import QRCode from "qrcode";

/**
 * Branded QR code: soft rounded modules in brand ink, with the Zo Food badge in the middle.
 * Uses high error correction (H) so the centre logo never breaks scanning.
 */
export default function QrCode({ value, size = 200, color = "#2b1708", className = "" }: { value: string; size?: number; color?: string; className?: string }) {
  const { cells, n } = useMemo(() => {
    const qr = QRCode.create(value, { errorCorrectionLevel: "H" });
    return { cells: qr.modules.data, n: qr.modules.size };
  }, [value]);

  const logo = Math.round(n * 0.26) | 1; // odd size, centred
  const lo = (n - logo) / 2;
  const inFinder = (x: number, y: number) => (x < 7 && y < 7) || (x >= n - 7 && y < 7) || (x < 7 && y >= n - 7);
  const inLogo = (x: number, y: number) => x >= lo - 0.5 && x < lo + logo + 0.5 && y >= lo - 0.5 && y < lo + logo + 0.5;

  const dots: React.ReactNode[] = [];
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++)
      if (cells[y * n + x] && !inFinder(x, y) && !inLogo(x, y))
        // Soft rounded squares: rounder looks nicer but round dots break some scanners (tested with jsQR).
        dots.push(<rect key={`${x}-${y}`} x={x + 0.04} y={y + 0.04} width={0.92} height={0.92} rx={0.3} />);

  const finder = (x: number, y: number) => (
    <g key={`f${x}${y}`}>
      <rect x={x + 0.5} y={y + 0.5} width={6} height={6} rx={1.8} fill="none" stroke={color} strokeWidth={1} />
      <rect x={x + 2} y={y + 2} width={3} height={3} rx={0.9} fill={color} />
    </g>
  );

  return (
    <svg viewBox={`-3 -3 ${n + 6} ${n + 6}`} width={size} height={size} className={className} role="img" aria-label={value}>
      <rect x={-3} y={-3} width={n + 6} height={n + 6} rx={3} fill="#fff" />
      <g fill={color}>{dots}</g>
      {finder(0, 0)}
      {finder(n - 7, 0)}
      {finder(0, n - 7)}
      <g transform={`translate(${lo} ${lo})`}>
        <rect width={logo} height={logo} rx={logo * 0.28} fill="#f26b1d" />
        <text x={logo / 2} y={logo * 0.68} textAnchor="middle" fontFamily="'Lilita One', 'Arial Black', sans-serif" fontSize={logo * 0.5} fill="#fff">
          ZO
        </text>
      </g>
    </svg>
  );
}
