'use client';

import Link from 'next/link';

interface Props {
  title: string;
  description: string;
  icon: string;
  score?: number;
  maxScore?: number;
}

export default function GameHeader({ title, description, icon, score, maxScore }: Props) {
  return (
    <div className="flex items-center justify-between mb-6">
      <div className="flex items-center gap-3">
        <Link href="/" className="text-gray-500 hover:text-gray-300 transition-colors text-sm">
          ← Home
        </Link>
        <span className="text-gray-700">/</span>
        <div className="flex items-center gap-2">
          <span className="text-2xl">{icon}</span>
          <div>
            <h1 className="text-white font-bold text-lg leading-tight">{title}</h1>
            <p className="text-gray-500 text-xs">{description}</p>
          </div>
        </div>
      </div>
      {score !== undefined && (
        <div className="text-right">
          <div className="text-2xl font-bold font-mono text-[#00ff88]">{score}</div>
          {maxScore && <div className="text-xs text-gray-500">/ {maxScore} pts</div>}
        </div>
      )}
    </div>
  );
}
