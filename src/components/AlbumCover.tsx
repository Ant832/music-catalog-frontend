import { getInitials, hashString } from '../lib/format';

interface AlbumCoverProps {
  title: string;
  seed: number | string;
  size?: 'sm' | 'md' | 'lg';
}

const PALETTES = [
  ['#4a3d61', '#9a6887', '#f3c66c'],
  ['#2d4a57', '#4b8f94', '#b4e5dd'],
  ['#523936', '#ad5d4e', '#f5bf8a'],
  ['#35405f', '#5b72a8', '#d7e2fc'],
  ['#3a4836', '#698a55', '#e0ebb2'],
  ['#4c3852', '#8c5ba8', '#efc0e3'],
  ['#4d402c', '#9c783f', '#f7dc9c'],
  ['#31464d', '#587e8f', '#bcd9e5'],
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
