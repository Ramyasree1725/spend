import { Link, NavLink } from 'react-router-dom';
import { Wallet } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function PublicNavbar() {
  const { user } = useAuth();

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-violet-600 to-blue-600 flex items-center justify-center text-white shadow-sm">
            <Wallet className="h-5 w-5" />
          </div>
          <span className="text-lg font-bold text-slate-900">
            SmartSpend <span className="text-violet-600">AI</span>
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
          <NavLink to="/" className={({ isActive }) => (isActive ? 'text-violet-600 font-semibold' : 'hover:text-slate-900')}>
            Home
          </NavLink>
          <NavLink to="/features" className={({ isActive }) => (isActive ? 'text-violet-600 font-semibold' : 'hover:text-slate-900')}>
            Features
          </NavLink>
          <NavLink to="/about" className={({ isActive }) => (isActive ? 'text-violet-600 font-semibold' : 'hover:text-slate-900')}>
            About Us
          </NavLink>
        </nav>

        <div className="flex items-center gap-2.5">
          {user ? (
            <Link to="/dashboard" className="btn-primary">
              Open Dashboard
            </Link>
          ) : (
            <>
              <Link to="/login" className="btn-secondary">
                Sign In
              </Link>
              <Link to="/register" className="btn-primary">
                Get Started
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
