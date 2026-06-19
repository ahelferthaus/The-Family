import { Heart } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="py-6 px-6 border-t border-border-light mt-auto">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-2">
        <p className="text-[11px] text-text-muted">
          The Family OS v0.1
        </p>
        <p className="text-[11px] text-text-muted flex items-center gap-1">
          Made with <Heart className="w-3 h-3 text-accent-coral fill-accent-coral" /> for The Hartleys
        </p>
      </div>
    </footer>
  );
}
