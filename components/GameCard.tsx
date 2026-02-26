'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';

interface Props {
  title: string;
  description: string;
  icon: string;
  href: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  concept: string;
  bestScore?: number;
  isNew?: boolean;
}

const difficultyColors = {
  Beginner: 'text-green-400 border-green-400/30 bg-green-400/5',
  Intermediate: 'text-amber-400 border-amber-400/30 bg-amber-400/5',
  Advanced: 'text-red-400 border-red-400/30 bg-red-400/5',
};

export default function GameCard({ title, description, icon, href, difficulty, concept, bestScore, isNew }: Props) {
  return (
    <motion.div
      whileHover={{ scale: 1.02, y: -2 }}
      whileTap={{ scale: 0.98 }}
      transition={{ duration: 0.15 }}
    >
      <Link href={href} className="block h-full">
        <div className="relative h-full bg-[#111] border border-gray-800 rounded-xl p-5 hover:border-gray-600 transition-colors cursor-pointer group">
          {isNew && (
            <span className="absolute top-3 right-3 text-xs font-bold text-black bg-[#00ff88] px-2 py-0.5 rounded-full">
              NEW
            </span>
          )}
          <div className="flex items-start gap-3 mb-3">
            <span className="text-3xl">{icon}</span>
            <div className="flex-1 min-w-0">
              <h3 className="font-bold text-white text-base leading-tight group-hover:text-[#00ff88] transition-colors">
                {title}
              </h3>
              <p className="text-xs text-gray-500 mt-0.5">{concept}</p>
            </div>
          </div>
          <p className="text-gray-400 text-sm leading-relaxed mb-4">{description}</p>
          <div className="flex items-center justify-between mt-auto">
            <span className={`text-xs font-medium border px-2 py-0.5 rounded-full ${difficultyColors[difficulty]}`}>
              {difficulty}
            </span>
            {bestScore !== undefined && (
              <span className="text-xs text-gray-500">
                Best: <span className="text-[#00ff88] font-mono">{bestScore}</span>
              </span>
            )}
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
