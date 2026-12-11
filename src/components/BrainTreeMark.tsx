import React from 'react';

interface BrainTreeMarkProps {
  className?: string;
  size?: number;
  variant?: 'white' | 'teal' | 'crt-glow';
}

/**
 * Crisp geometric Brain-Tree emblem extracted from ORSC.png.
 * Strictly white or teal-blue (NEVER red).
 */
export const BrainTreeMark: React.FC<BrainTreeMarkProps> = ({
  className = '',
  size = 24,
  variant = 'white',
}) => {
  const stroke =
    variant === 'teal'
      ? '#2DD4BF'
      : variant === 'crt-glow'
        ? '#E6FFFA'
        : '#F5F5F4';
  const nodeFill =
    variant === 'teal'
      ? '#5EEAD4'
      : variant === 'crt-glow'
        ? '#2DD4BF'
        : '#F5F5F4';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Horizon / ground arc */}
      <path
        d="M16 90 C32 82, 42 80, 44 76 C45 70, 45 58, 45 48"
        stroke={stroke}
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M84 90 C68 82, 58 80, 56 76 C55 70, 55 58, 55 48"
        stroke={stroke}
        strokeWidth="2.4"
        strokeLinecap="round"
      />

      {/* Left Hemisphere Branches */}
      <path
        d="M47 56 V16 C42 16, 36 18, 34 24 C27 23, 21 28, 20 35 C15 38, 15 47, 19 52 C19 60, 26 67, 36 67 C41 67, 45 63, 47 59"
        stroke={stroke}
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M45 58 C40 54, 34 49, 34 40 C34 33, 39 28, 44 26"
        stroke={stroke}
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <path
        d="M36 62 C29 59, 25 53, 26 44 C26 39, 29 36, 33 35"
        stroke={stroke}
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M18 47 H28"
        stroke={stroke}
        strokeWidth="2"
        strokeLinecap="round"
      />

      {/* Right Hemisphere Branches (Symmetrical) */}
      <path
        d="M53 56 V16 C58 16, 64 18, 66 24 C73 23, 79 28, 80 35 C85 38, 85 47, 81 52 C81 60, 74 67, 64 67 C59 67, 55 63, 53 59"
        stroke={stroke}
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M55 58 C60 54, 66 49, 66 40 C66 33, 61 28, 56 26"
        stroke={stroke}
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <path
        d="M64 62 C71 59, 75 53, 74 44 C74 39, 71 36, 67 35"
        stroke={stroke}
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M82 47 H72"
        stroke={stroke}
        strokeWidth="2"
        strokeLinecap="round"
      />

      {/* Circuit Nodes (20 symmetrical nodes from ORSC.png) */}
      {[
        [47, 16],
        [53, 16],
        [34, 24],
        [66, 24],
        [22, 31],
        [78, 31],
        [17, 42],
        [83, 42],
        [28, 47],
        [72, 47],
        [37, 36],
        [63, 36],
        [41, 47],
        [59, 47],
        [26, 59],
        [74, 59],
        [36, 65],
        [64, 65],
        [43, 77],
        [57, 77],
      ].map(([cx, cy], idx) => (
        <circle key={idx} cx={cx} cy={cy} r="2.7" fill={nodeFill} />
      ))}
    </svg>
  );
};
