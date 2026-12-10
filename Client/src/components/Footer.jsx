import { Sprout } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-emerald-900/15 bg-emerald-950 text-emerald-100 no-print">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-8 sm:flex-row">
        <div className="flex items-center gap-2.5">
          <Sprout className="h-5 w-5 text-amber-400" aria-hidden="true" />
          <span className="font-bold text-white">AgriTech</span>
          <span className="text-xs text-emerald-300">· Smart Farming & Digital Agriculture Platform</span>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap gap-4 text-xs text-emerald-200">
          <Link to="/crop-guides" className="hover:text-white">
            Crop Encyclopedia
          </Link>
          <Link to="/marketplace" className="hover:text-white">
            Marketplace
          </Link>
          <Link to="/pest-alerts" className="hover:text-white">
            Pest Radar
          </Link>
          <Link to="/auth" className="hover:text-white">
            Sign In
          </Link>
        </nav>
      </div>
    </footer>
  );
}

