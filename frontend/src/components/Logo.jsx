import { useId } from 'react';

export default function Logo({ width = 32, height = 24 }) {
  const uid = useId();
  const idL = `gL-${uid}`;
  const idR = `gR-${uid}`;
  return (
    <svg width={width} height={height} viewBox="0 0 120 80" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id={idL} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#2ecfc7" />
          <stop offset="100%" stopColor="#2a90d9" />
        </linearGradient>
        <linearGradient id={idR} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#2a90d9" />
          <stop offset="100%" stopColor="#1a3fa8" />
        </linearGradient>
      </defs>
      <ellipse cx="38" cy="40" rx="26" ry="26" fill={`url(#${idL})`} />
      <ellipse cx="82" cy="40" rx="26" ry="26" fill={`url(#${idR})`} />
      <ellipse cx="38" cy="40" rx="14" ry="14" fill="white" />
      <ellipse cx="82" cy="40" rx="14" ry="14" fill="white" />
      <polygon points="65,16 52,43 61,43 55,64 74,37 63,37" fill="white" />
    </svg>
  );
}
