import { useState, useEffect } from 'react';
import { ShoppingCart, Plus, Minus, Trash2, CheckCircle, UtensilsCrossed } from 'lucide-react';
import api from '../services/api';

interface MenuItem {
  id: number;
  name: string;
  description: string;
  category: string;
  price: number;
  status: string;
}

interface CartItem {
  id: number;
  name: string;
  price: number;
  quantity: number;
}

const CATEGORY_EMOJI: Record<string, string> = {
  'Lanches': '🍔',
  'Acompanhamentos': '🍟',
  'Bebidas': '🥤',
  'Sobremesas': '🍦',
};

export default function MenuPage() {
  const [menuItems, setMenuItems]     = useState<MenuItem[]>([]);
  const [cart, setCart]               = useState<CartItem[]>([]);
  const [loading, setLoading]         = useState(true);
  const [showCart, setShowCart]       = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [orderLoading, setOrderLoading] = useState(false);

  useEffect(() => {
    api.get('/items').then(res => {
      setMenuItems(res.data.filter((i: MenuItem) => i.status === 'ATIVO'));
      setLoading(false);
    });
  }, []);

  const addToCart = (item: MenuItem) => {
    setCart(prev => {
      const existing = prev.find(c => c.id === item.id);
      if (existing) {
        return prev.map(c => c.id === item.id ? { ...c, quantity: c.quantity + 1 } : c);
      }
      return [...prev, { id: item.id, name: item.name, price: Number(item.price), quantity: 1 }];
    });
    setShowCart(true);
  };

  const updateQty = (id: number, delta: number) => {
    setCart(prev =>
      prev
        .map(c => c.id === id ? { ...c, quantity: c.quantity + delta } : c)
        .filter(c => c.quantity > 0)
    );
  };

  const removeFromCart = (id: number) => setCart(prev => prev.filter(c => c.id !== id));

  const total     = cart.reduce((sum, c) => sum + c.price * c.quantity, 0);
  const cartCount = cart.reduce((sum, c) => sum + c.quantity, 0);

  const finalizeOrder = async () => {
    setOrderLoading(true);
    try {
      await api.post('/orders', { items: cart, total });
      setOrderSuccess(true);
      setCart([]);
      setShowCart(false);
      setTimeout(() => setOrderSuccess(false), 4000);
    } catch {
      // silently ignore — toast is enough
    } finally {
      setOrderLoading(false);
    }
  };

  const categories = [...new Set(menuItems.map(i => i.category))];

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500" />
      </div>
    );
  }

  return (
    <div className="relative">
      {/* Toast de sucesso */}
      {orderSuccess && (
        <div className="fixed top-4 right-4 z-50 bg-green-500 text-white px-5 py-3 rounded-xl shadow-lg flex items-center gap-3 animate-bounce">
          <CheckCircle size={20} />
          <span className="font-medium">Pedido realizado com sucesso!</span>
        </div>
      )}

      {/* Cabeçalho */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Cardápio</h2>
          <p className="text-sm text-gray-500 mt-0.5">Escolha seus itens e monte seu pedido</p>
        </div>
        <button
          onClick={() => setShowCart(s => !s)}
          className="relative flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-xl font-medium transition-colors shadow-sm"
        >
          <ShoppingCart size={18} />
          Carrinho
          {cartCount > 0 && (
            <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
              {cartCount}
            </span>
          )}
        </button>
      </div>

      <div className="flex gap-6 items-start">
        {/* Lista de produtos */}
        <div className="flex-1 min-w-0">
          {menuItems.length === 0 ? (
            <div className="text-center py-20 text-gray-400">
              <UtensilsCrossed size={48} className="mx-auto mb-3 opacity-30" />
              <p>Nenhum item disponível no cardápio</p>
            </div>
          ) : (
            categories.map(cat => (
              <div key={cat} className="mb-8">
                <h3 className="text-base font-semibold text-gray-700 mb-3 pb-2 border-b border-gray-200 flex items-center gap-2">
                  <span>{CATEGORY_EMOJI[cat] ?? '🍽️'}</span>
                  {cat}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {menuItems.filter(i => i.category === cat).map(item => (
                    <div
                      key={item.id}
                      className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 flex flex-col gap-3 hover:shadow-md transition-shadow"
                    >
                      <div className="bg-orange-50 rounded-lg h-20 flex items-center justify-center text-4xl select-none">
                        {CATEGORY_EMOJI[item.category] ?? '🍽️'}
                      </div>
                      <div className="flex-1">
                        <p className="font-semibold text-gray-800">{item.name}</p>
                        {item.description && (
                          <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">{item.description}</p>
                        )}
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-lg font-bold text-orange-600">
                          R$ {Number(item.price).toFixed(2).replace('.', ',')}
                        </span>
                        <button
                          onClick={() => addToCart(item)}
                          className="flex items-center gap-1 bg-orange-500 hover:bg-orange-600 text-white text-sm font-medium px-3 py-1.5 rounded-lg transition-colors"
                        >
                          <Plus size={14} />
                          Adicionar
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Painel do carrinho */}
        {showCart && (
          <div className="w-72 flex-shrink-0">
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 sticky top-4">
              <h3 className="font-bold text-gray-800 text-base mb-4 flex items-center gap-2">
                <ShoppingCart size={16} />
                Meu Pedido
              </h3>

              {cart.length === 0 ? (
                <p className="text-gray-400 text-sm text-center py-8">Nenhum item adicionado</p>
              ) : (
                <>
                  <div className="space-y-3 mb-4 max-h-60 overflow-y-auto pr-1">
                    {cart.map(item => (
                      <div key={item.id} className="flex items-center gap-2">
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-700 truncate">{item.name}</p>
                          <p className="text-xs text-orange-600">
                            R$ {(item.price * item.quantity).toFixed(2).replace('.', ',')}
                          </p>
                        </div>
                        <div className="flex items-center gap-1 flex-shrink-0">
                          <button
                            onClick={() => updateQty(item.id, -1)}
                            className="w-6 h-6 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center"
                          >
                            <Minus size={11} />
                          </button>
                          <span className="w-5 text-center text-sm font-semibold">{item.quantity}</span>
                          <button
                            onClick={() => updateQty(item.id, 1)}
                            className="w-6 h-6 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center"
                          >
                            <Plus size={11} />
                          </button>
                          <button onClick={() => removeFromCart(item.id)} className="ml-1 text-red-400 hover:text-red-600">
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="border-t border-gray-100 pt-3 mb-4 flex justify-between items-center font-bold text-gray-800">
                    <span>Total</span>
                    <span className="text-orange-600">R$ {total.toFixed(2).replace('.', ',')}</span>
                  </div>

                  <button
                    onClick={finalizeOrder}
                    disabled={orderLoading}
                    className="w-full bg-green-500 hover:bg-green-600 disabled:opacity-60 text-white py-2.5 rounded-xl font-semibold transition-colors"
                  >
                    {orderLoading ? 'Enviando...' : '✓ Finalizar Pedido'}
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
