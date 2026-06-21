import { useEffect, useState } from 'react';
import { Users, Package, CheckCircle, ClipboardList } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../contexts/AuthContext';

interface Stats {
  totalUsers:  number;
  totalItems:  number;
  activeItems: number;
  totalOrders: number;
}

function StatCard({
  icon, label, value, color,
}: {
  icon: React.ReactNode;
  label: string;
  value: number | string;
  color: string;
}) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6 flex items-center gap-4 shadow-sm">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}>{icon}</div>
      <div>
        <p className="text-sm text-gray-500 font-medium">{label}</p>
        <p className="text-2xl font-bold text-gray-900">{value}</p>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get<Stats>('/stats')
      .then(({ data }) => setStats(data))
      .catch(() => setError('Não foi possível carregar os dados.'));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Dashboard</h2>
        <p className="text-gray-500 text-sm mt-1">Bem-vindo, {user?.name}! 🍔</p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 text-sm">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={<Users size={22} className="text-blue-600" />}        label="Usuários"        value={stats?.totalUsers  ?? '—'} color="bg-blue-50"   />
        <StatCard icon={<Package size={22} className="text-purple-600" />}    label="Itens no Cardápio" value={stats?.totalItems ?? '—'} color="bg-purple-50" />
        <StatCard icon={<CheckCircle size={22} className="text-green-600" />} label="Itens Ativos"    value={stats?.activeItems ?? '—'} color="bg-green-50"  />
        <StatCard icon={<ClipboardList size={22} className="text-orange-600" />} label="Pedidos Realizados" value={stats?.totalOrders ?? '—'} color="bg-orange-50" />
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
        <h3 className="font-semibold text-gray-900 mb-3">Guia Rápido</h3>
        <ul className="text-sm text-gray-600 space-y-2">
          <li>• Acesse <strong>Cardápio</strong> para ver os produtos e montar seu pedido.</li>
          {user?.role === 'ADMIN' && (
            <>
              <li>• Em <strong>Pedidos</strong> você vê todos os pedidos realizados.</li>
              <li>• Em <strong>Itens</strong> você gerencia o cardápio (adicionar, editar, remover).</li>
              <li>• Em <strong>Usuários</strong> você gerencia as contas de acesso.</li>
            </>
          )}
          <li>• Use o botão <strong>Sair</strong> no canto superior direito para encerrar a sessão.</li>
        </ul>
      </div>
    </div>
  );
}
