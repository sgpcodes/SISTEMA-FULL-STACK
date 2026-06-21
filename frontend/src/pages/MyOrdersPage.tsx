import { useState, useEffect } from 'react';
import { ClipboardList, ShoppingBag } from 'lucide-react';
import api from '../services/api';

interface Order {
  id: number;
  items: { name: string; price: number; quantity: number }[];
  total: number;
  status: string;
  created_at: string;
}

const STATUS_STYLE: Record<string, string> = {
  PENDENTE:   'bg-yellow-100 text-yellow-700',
  PREPARANDO: 'bg-blue-100 text-blue-700',
  ENTREGUE:   'bg-green-100 text-green-700',
};

export default function MyOrdersPage() {
  const [orders, setOrders]   = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/orders/mine').then(r => {
      setOrders(r.data);
      setLoading(false);
    });
  }, []);

  if (loading) return (
    <div className="flex justify-center items-center h-64">
      <div className="animate-spin rounded-full h-10 w-10 border-4 border-orange-200 border-t-orange-500" />
    </div>
  );

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Meus Pedidos</h2>
        <p className="text-sm text-gray-500 mt-0.5">Histórico dos seus pedidos</p>
      </div>

      {orders.length === 0 ? (
        <div className="text-center py-24 text-gray-400">
          <ShoppingBag size={52} className="mx-auto mb-4 opacity-20" />
          <p className="font-semibold text-gray-500">Você ainda não fez nenhum pedido</p>
          <p className="text-sm mt-1">Acesse o <strong>Cardápio</strong> e faça seu primeiro pedido!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map(order => (
            <div key={order.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="flex items-center justify-between px-5 py-4 border-b border-gray-50">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-orange-50 flex items-center justify-center">
                    <ClipboardList size={18} className="text-orange-500" />
                  </div>
                  <div>
                    <p className="font-bold text-gray-800 text-sm">Pedido #{order.id}</p>
                    <p className="text-xs text-gray-400">
                      {new Date(order.created_at).toLocaleString('pt-BR')}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-extrabold text-orange-500 text-lg">
                    R$ {Number(order.total).toFixed(2).replace('.', ',')}
                  </p>
                  <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${STATUS_STYLE[order.status] ?? 'bg-gray-100 text-gray-600'}`}>
                    {order.status}
                  </span>
                </div>
              </div>
              <div className="px-5 py-3 flex flex-wrap gap-2">
                {order.items.map((item, i) => (
                  <span key={i} className="bg-orange-50 text-orange-700 text-xs font-semibold px-3 py-1 rounded-full">
                    {item.quantity}× {item.name}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
