import React, { useMemo } from 'react';

// Clean deterministic 21x21 QR-like SVG matrix with real finder patterns
// (for visual prototype token display, crisp at any DPI)
export default function QrCodeSvg({ value = 'UB-204', size = 136 }) {
  const matrix = useMemo(() => {
    const dim = 21;
    const grid = Array.from({ length: dim }, () => Array(dim).fill(false));
    const reserved = Array.from({ length: dim }, () => Array(dim).fill(false));

    const drawFinder = (r0, c0) => {
      for (let r = -1; r <= 7; r++) {
        for (let c = -1; c <= 7; c++) {
          const rr = r0 + r;
          const cc = c0 + c;
          if (rr < 0 || rr >= dim || cc < 0 || cc >= dim) continue;
          reserved[rr][cc] = true;
          const inOuter = r >= 0 && r <= 6 && c >= 0 && c <= 6;
          if (!inOuter) {
            grid[rr][cc] = false;
            continue;
          }
          const isBorder = r === 0 || r === 6 || c === 0 || c === 6;
          const isCenter = r >= 2 && r <= 4 && c >= 2 && c <= 4;
          grid[rr][cc] = isBorder || isCenter;
        }
      }
    };

    drawFinder(0, 0);
    drawFinder(0, dim - 7);
    drawFinder(dim - 7, 0);

    // Timing patterns
    for (let i = 8; i < dim - 8; i++) {
      grid[6][i] = i % 2 === 0;
      reserved[6][i] = true;
      grid[i][6] = i % 2 === 0;
      reserved[i][6] = true;
    }

    // Simple deterministic hash seeded by token string
    let seed = 2166136261;
    for (let i = 0; i < value.length; i++) {
      seed ^= value.charCodeAt(i);
      seed = Math.imul(seed, 16777619);
    }

    const nextBit = () => {
      seed ^= seed << 13;
      seed ^= seed >>> 17;
      seed ^= seed << 5;
      return (seed >>> 0) % 100 < 52;
    };

    for (let r = 0; r < dim; r++) {
      for (let c = 0; c < dim; c++) {
        if (!reserved[r][c]) {
          grid[r][c] = nextBit();
        }
      }
    }

    return grid;
  }, [value]);

  const dim = matrix.length;
  const cell = 100 / dim;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      className="rounded-lg border border-[#E5DDD3] bg-white p-2"
      role="img"
      aria-label={`Pickup QR Code for ${value}`}
    >
      <rect x="0" y="0" width="100" height="100" fill="#FFFFFF" />
      {matrix.map((row, r) =>
        row.map((on, c) =>
          on ? (
            <rect
              key={`${r}-${c}`}
              x={c * cell}
              y={r * cell}
              width={cell + 0.08}
              height={cell + 0.08}
              rx={0.5}
              fill="#282C3F"
            />
          ) : null
        )
      )}
    </svg>
  );
}
