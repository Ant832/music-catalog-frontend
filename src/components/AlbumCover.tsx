import { getInitials, hashString } from '../lib/format';

interface AlbumCoverProps {
  title: string;
  seed: number | string;
  size?: 'sm' | 'md' | 'lg';
}

const PALETTES = [
  ['#2a2238', '#7d4d6b', '#e5a93c'],
  ['#162a33', '#2e6f73', '#8fd3c8'],
  ['#2e1f1d', '#8c3f32', '#f0a868'],
  ['#1d2438', '#3e548a', '#c9d7f8'],
  ['#212b1f', '#4d6b3c', '#d7e39d'],
  ['#2b1e2e', '#6f3e8c', '#e6a8d7'],
  ['#2c2418', '#7a5c29', '#f2cf7e'],
  ['#19282c', '#3c5e6e', '#9ec5d4'],
];

export function AlbumCover({ title, seed, size = 'md' }: AlbumCoverProps) {
  const index = hashString(`${seed}-${title}`) % PALETTES.length;
  const [from, mid, accent] = PALETTES[index];
  const initials = getInitials(title);

  return (
    <div
      className={`album-cover album-cover--${size}`}
      style={{
        background: `radial-gradient(circle at 80% 20%, ${accent}33 0%, transparent 46%), linear-gradient(135deg, ${from} 0%, ${mid} 100%)`,
      }}
      aria-hidden="true"
    >
      <div className="album-cover__groove" />
      <span className="album-cover__initials" style={{ color: accent }}>
        {initials}
      </span>
    </div>
  );
}
