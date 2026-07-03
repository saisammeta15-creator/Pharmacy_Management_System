import { useContext } from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Pill, Users, ShoppingCart, Truck, LogOut, FileText } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import clsx from 'clsx';

const Sidebar = () => {
  const { user, logout } = useContext(AuthContext);

  const links = [
    { name: 'Dashboard', path: '/', icon: <LayoutDashboard size={20} /> },
    { name: 'Medicines', path: '/medicines', icon: <Pill size={20} /> },
    { name: 'Inventory', path: '/inventory', icon: <Truck size={20} /> },
    { name: 'Sales & Billing', path: '/billing', icon: <ShoppingCart size={20} /> },
    { name: 'Customers', path: '/customers', icon: <Users size={20} /> },
    { name: 'Reports', path: '/reports', icon: <FileText size={20} /> },
  ];

  return (
    <div className="w-64 h-screen glass-panel flex flex-col justify-between border-r shrink-0 sticky top-0 left-0">
      <div>
        <div className="h-16 flex items-center justify-center border-b border-slate-200">
          <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-emerald-400">
            PharmaSys
          </h1>
        </div>
        <nav className="p-4 space-y-2">
          {links.map((link) => (
            <NavLink
              key={link.name}
              to={link.path}
              className={({ isActive }) =>
                clsx(
                  'flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200',
                  isActive
                    ? 'bg-primary text-primary-foreground shadow-md shadow-primary/20'
                    : 'text-muted-foreground hover:bg-slate-100 hover:text-foreground'
                )
              }
            >
              {link.icon}
              <span className="font-medium">{link.name}</span>
            </NavLink>
          ))}
        </nav>
      </div>
      <div className="p-4 border-t border-slate-200">
        <div className="mb-4 px-4 py-2 bg-slate-50 rounded-lg border border-slate-200">
          <p className="text-sm text-muted-foreground">Logged in as</p>
          <p className="font-semibold text-foreground">{user?.username}</p>
          <p className="text-xs text-primary">{user?.role}</p>
        </div>
        <button
          onClick={logout}
          className="w-full flex items-center justify-center space-x-2 px-4 py-2 rounded-lg bg-red-500/10 text-red-500 hover:bg-red-500/20 border border-red-500/20 transition-colors"
        >
          <LogOut size={18} />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
