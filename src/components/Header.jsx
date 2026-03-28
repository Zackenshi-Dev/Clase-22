import { Link, useLocation } from 'react-router-dom';
import { TicketCheck } from 'lucide-react';

export default function Header() {
  const location = useLocation();
  
  const isActive = (path) => location.pathname === path;

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link 
            to="/"
            className="flex items-center gap-2 hover:opacity-80 transition-opacity" 
          >
            <div className="bg-indigo-600 p-2 rounded-lg">
              <TicketCheck className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-indigo-400">
              HelpDesk Pro
            </span>
          </Link>
          <nav className="flex gap-4 text-sm">
            <Link 
              to="/"
              className={`font-medium transition-colors ${isActive('/') ? 'text-indigo-600' : 'text-slate-600 hover:text-indigo-600'}`}
            >
              Dashboard
            </Link>
            <Link 
              to="/tickets"
              className={`font-medium transition-colors ${isActive('/tickets') ? 'text-indigo-600' : 'text-slate-600 hover:text-indigo-600'}`}
            >
              Tickets
            </Link>
            <Link 
              to="/categories"
              className={`font-medium transition-colors ${isActive('/categories') ? 'text-indigo-600' : 'text-slate-600 hover:text-indigo-600'}`}
            >
              Categorías
            </Link>
            <Link 
              to="/personal"
              className={`font-medium transition-colors ${isActive('/personal') ? 'text-indigo-600' : 'text-slate-600 hover:text-indigo-600'}`}
            >
              Personal
            </Link>
          </nav>
        </div>
      </div>
    </header>
  );
}

