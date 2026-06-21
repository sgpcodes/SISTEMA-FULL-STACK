import { useState, useEffect } from 'react';
import { ClipboardList } from 'lucide-react';
import api from '../services/api';

interface Order {
  id: number;
  user_name: string;
  items: { name: string; price: number; quantity: number }[];
  total: number;
  status: string;
  created_at: string;
}

export default function OrdersPage() {
  const [orders, setOrders]   = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/orders').then(res => {
      setOrders(res.data);
      setLoading(false);
    });
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500" />
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Pedidos</h2>
        <p className="text-sm text-gray-500 mt-0.5">Histórico de todos os pedidos realizados</p>
      </div>

      {orders.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <ClipboardList size={48} className="mx-auto mb-3 opacity-30" />
          <p>Nenhum pedido realizado ainda</p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map(order => (
            <div key={order.id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <span className="font-semibold text-gray-800">Pedido #{order.id}</span>
                  <span className="ml-3 text-sm text-gray-500">{order.user_name}</span>
                </div>
                <div className="text-right">
                  <p className="font-bold text-orange-600 text-lg">
                    R$ {Number(order.total).toFixed(2).replace('.', ',')}
                  </p>
                  <p className="text-xs text-gray-400">
                    {new Date(order.created_at).toLocaleString('pt-BR')}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2 pt-3 border-t border-gray-50">
                {order.items.map((item, i) => (
                  <span
                    key={i}
                    className="bg-orange-50 text-orange-700 text-xs font-medium px-2.5 py-1 rounded-full"
                  >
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
