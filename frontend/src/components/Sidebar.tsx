import { NavLink } from 'react-router-dom';
import { LayoutDashboard, UtensilsCrossed, ClipboardList, Package, Users, X } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

interface SidebarProps {
  onClose?: () => void;
}

const navItems = [
  { to: '/',         label: 'Dashboard',  icon: LayoutDashboard,  adminOnly: false, end: true  },
  { to: '/cardapio', label: 'Cardápio',   icon: UtensilsCrossed,  adminOnly: false, end: false },
  { to: '/pedidos',  label: 'Pedidos',    icon: ClipboardList,    adminOnly: true,  end: false },
  { to: '/items',    label: 'Itens',      icon: Package,          adminOnly: true,  end: false },
  { to: '/users',    label: 'Usuários',   icon: Users,            adminOnly: true,  end: false },
];

const base   = 'flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors';
const active = 'bg-orange-50 text-orange-600';
const inact  = 'text-gray-600 hover:bg-gray-100 hover:text-gray-800';

export default function Sidebar({ onClose }: SidebarProps) {
  const { isAdmin } = useAuth();

  return (
    <aside className="w-64 shrink-0 bg-white border-r border-gray-200 flex flex-col py-6 px-3 min-h-screen">
      <div className="flex items-center justify-between px-4 mb-8">
        <div className="flex items-center gap-3">
          <span className="text-3xl">🍔</span>
          <div>
            <p className="text-sm font-bold text-gray-900 leading-tight">Burguer System</p>
            <p className="text-xs text-gray-400">Sistema de Pedidos</p>
          </div>
        </div>
        {/* Botão fechar — só aparece no mobile */}
        {onClose && (
          <button
            onClick={onClose}
            className="md:hidden p-1.5 rounded-lg text-gray-400 hover:bg-gray-100"
          >
            <X size={18} />
          </button>
        )}
      </div>

      <nav className="flex flex-col gap-1">
        {navItems
          .filter(item => !item.adminOnly || isAdmin)
          .map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={onClose}
              className={({ isActive }) => `${base} ${isActive ? active : inact}`}
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
      </nav>
    </aside>
  );
}
