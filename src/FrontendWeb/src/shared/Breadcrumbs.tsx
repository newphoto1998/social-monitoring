import React from 'react';
import { ChevronRight, Home } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import type { RootState } from '../redux/store';

const Breadcrumbs: React.FC = () => {
  const paths = useSelector((state: RootState) => state.breadcrumb.paths);

  if (!paths.length) return null;

  return (
    <nav className="flex items-center space-x-2 text-sm font-medium py-4 px-8 bg-slate-50/50 border-b border-slate-200">
      {paths.map((item, index) => (
        <React.Fragment key={index}>
          <div className="flex items-center">
            {index === 0 && <Home size={14} className="mr-2 text-slate-400" />}
            {item.path && index < paths.length - 1 ? (
              <Link
                to={item.path}
                className="text-slate-500 hover:text-indigo-600 transition-colors whitespace-nowrap"
              >
                {item.label}
              </Link>
            ) : (
              <span className="flex items-center px-2 py-0.5  text-indigo-700 rounded-md font-bold truncate max-w-[200px] md:max-w-none transition-all">
                {item.label}
              </span>
            )}
          </div>

          {index < paths.length - 1 && (
            <ChevronRight size={16} className="text-slate-300 shrink-0" />
          )}
        </React.Fragment>
      ))}
    </nav>
  );
};

export default Breadcrumbs;