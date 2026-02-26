'use client';

interface Props {
  title: string;
  content: string;
  tip?: string;
  className?: string;
}

export default function ExplainerPanel({ title, content, tip, className = '' }: Props) {
  return (
    <div className={`bg-[#0d1117] border border-blue-500/20 rounded-xl p-4 ${className}`}>
      <div className="flex items-center gap-2 mb-2">
        <span className="text-blue-400 text-sm">💡</span>
        <h4 className="text-blue-400 font-semibold text-sm">{title}</h4>
      </div>
      <p className="text-gray-300 text-sm leading-relaxed">{content}</p>
      {tip && (
        <div className="mt-3 pt-3 border-t border-white/5">
          <p className="text-xs text-amber-400/80">
            <span className="font-semibold text-amber-400">Pro tip: </span>
            {tip}
          </p>
        </div>
      )}
    </div>
  );
}
