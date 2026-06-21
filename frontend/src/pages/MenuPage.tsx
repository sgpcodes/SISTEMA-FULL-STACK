import { useState, useEffect } from 'react';
import { ShoppingCart, Plus, Minus, Trash2, CheckCircle, X, Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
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

const ITEM_IMAGES: Record<string, string> = {
  'Cheeseburger': 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&h=260&fit=crop&q=80',
  'Bacon Burger':  'https://images.unsplash.com/photo-1553979459-d2229ba7433b?w=400&h=260&fit=crop&q=80',
  'Batata Frita':  'https://images.unsplash.com/photo-1576107232684-1279f390859f?w=400&h=260&fit=crop&q=80',
  'Refrigerante':  'https://images.unsplash.com/photo-1504275107627-0c2ba7a43d60?w=400&h=260&fit=crop&q=80',
};

const CATEGORY_IMAGES: Record<string, string> = {
  'Lanches':         'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&h=260&fit=crop&q=80',
  'Acompanhamentos': 'https://images.unsplash.com/photo-1576107232684-1279f390859f?w=400&h=260&fit=crop&q=80',
  'Bebidas':         'https://images.unsplash.com/photo-1504275107627-0c2ba7a43d60?w=400&h=260&fit=crop&q=80',
  'Sobremesas':      'https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=400&h=260&fit=crop&q=80',
};

const EMOJI: Record<string, string> = {
  'Lanches': '🍔', 'Acompanhamentos': '🍟', 'Bebidas': '🥤', 'Sobremesas': '🍦',
};

const DEFAULT_IMG = 'https://images.unsplash.com/photo-1550547660-d9450f859349?w=400&h=260&fit=crop&q=80';

function getImage(name: string, category: string) {
  return ITEM_IMAGES[name] ?? CATEGORY_IMAGES[category] ?? DEFAULT_IMG;
}

export default function MenuPage() {
  const [items, setItems]           = useState<MenuItem[]>([]);
  const [cart, setCart]             = useState<CartItem[]>([]);
  const [loading, setLoading]       = useState(true);
  const [cartOpen, setCartOpen]     = useState(false);
  const [success, setSuccess]       = useState(false);
  const [placing, setPlacing]       = useState(false);
  const [category, setCategory]     = useState('Todos');
  const [search, setSearch]         = useState('');
  const [added, setAdded]           = useState<number | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/items').then(r => {
      setItems(r.data.filter((i: MenuItem) => i.status === 'ATIVO'));
      setLoading(false);
    });
  }, []);

  const addToCart = (item: MenuItem) => {
    setCart(prev => {
      const found = prev.find(c => c.id === item.id);
      return found
        ? prev.map(c => c.id === item.id ? { ...c, quantity: c.quantity + 1 } : c)
        : [...prev, { id: item.id, name: item.name, price: Number(item.price), quantity: 1 }];
    });
    setAdded(item.id);
    setTimeout(() => setAdded(null), 800);
    setCartOpen(true);
  };

  const updateQty = (id: number, delta: number) =>
    setCart(prev => prev.map(c => c.id === id ? { ...c, quantity: c.quantity + delta } : c).filter(c => c.quantity > 0));

  const total     = cart.reduce((s, c) => s + c.price * c.quantity, 0);
  const cartCount = cart.reduce((s, c) => s + c.quantity, 0);
  const cartQty   = (id: number) => cart.find(c => c.id === id)?.quantity ?? 0;

  const placeOrder = async () => {
    setPlacing(true);
    try {
      await api.post('/orders', { items: cart, total });
      setSuccess(true);
      setCart([]);
      setCartOpen(false);
      setTimeout(() => setSuccess(false), 4000);
    } finally {
      setPlacing(false);
    }
  };

  const categories = ['Todos', ...new Set(items.map(i => i.category))];

  const filtered = items.filter(i => {
    const matchCat = category === 'Todos' || i.category === category;
    const matchSearch = i.name.toLowerCase().includes(search.toLowerCase()) ||
                        i.description?.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  if (loading) return (
    <div className="flex justify-center items-center h-64">
      <div className="animate-spin rounded-full h-10 w-10 border-4 border-orange-200 border-t-orange-500" />
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto">

      {/* Toast de sucesso */}
      {success && (
        <div className="fixed top-5 right-5 z-50 flex items-center gap-3 bg-green-500 text-white px-5 py-3.5 rounded-2xl shadow-2xl">
          <CheckCircle size={20} />
          <div>
            <p className="font-bold text-sm">Pedido realizado com sucesso!</p>
            <button onClick={() => navigate('/meus-pedidos')} className="text-xs underline opacity-80 hover:opacity-100">
              Ver meus pedidos →
            </button>
          </div>
        </div>
      )}

      {/* Hero */}
      <div className="relative rounded-2xl overflow-hidden mb-8 h-52 sm:h-64"
        style={{ backgroundImage: `url('https://images.unsplash.com/photo-1550547660-d9450f859349?w=1400&h=600&fit=crop&q=80')`, backgroundSize: 'cover', backgroundPosition: 'center 60%' }}>
        <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/50 to-transparent" />
        <div className="relative z-10 h-full flex flex-col justify-center px-8 sm:px-12">
          <p className="text-orange-400 font-bold text-xs uppercase tracking-[0.2em] mb-1">🍔 Bem-vindo ao</p>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-white leading-tight">Burguer System</h1>
          <p className="text-gray-300 text-sm sm:text-base mt-2">Feito na hora, entregue com sabor</p>
        </div>
        {/* Stats rápidos no hero */}
        <div className="absolute bottom-4 right-6 hidden sm:flex gap-3">
          <div className="bg-white/10 backdrop-blur rounded-xl px-4 py-2 text-center text-white">
            <p className="text-lg font-extrabold">{items.length}</p>
            <p className="text-xs opacity-80">Itens</p>
          </div>
          <div className="bg-white/10 backdrop-blur rounded-xl px-4 py-2 text-center text-white">
            <p className="text-lg font-extrabold">{categories.length - 1}</p>
            <p className="text-xs opacity-80">Categorias</p>
          </div>
        </div>
      </div>

      {/* Busca + filtros + botão carrinho */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        {/* Campo de busca */}
        <div className="relative flex-1 max-w-xs">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Buscar no cardápio..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-orange-300 bg-white"
          />
          {search && (
            <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
              <X size={14} />
            </button>
          )}
        </div>

        {/* Categorias */}
        <div className="flex gap-2 flex-wrap flex-1">
          {categories.map(cat => (
            <button key={cat} onClick={() => setCategory(cat)}
              className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-all border ${
                category === cat
                  ? 'bg-orange-500 text-white border-orange-500 shadow'
                  : 'bg-white text-gray-600 border-gray-200 hover:border-orange-400 hover:text-orange-500'
              }`}>
              {cat === 'Todos' ? '🍽️ Todos' : `${EMOJI[cat] ?? '🍽️'} ${cat}`}
              {cat !== 'Todos' && (
                <span className={`ml-1.5 text-xs px-1.5 py-0.5 rounded-full ${category === cat ? 'bg-white/20' : 'bg-gray-100'}`}>
                  {items.filter(i => i.category === cat).length}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Botão carrinho */}
        <button onClick={() => setCartOpen(o => !o)}
          className="relative flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white px-5 py-2.5 rounded-xl font-bold text-sm transition-colors shadow-md self-start">
          <ShoppingCart size={18} />
          Carrinho
          {cartCount > 0 && (
            <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-extrabold rounded-full w-5 h-5 flex items-center justify-center">
              {cartCount}
            </span>
          )}
        </button>
      </div>

      {/* Resultado da busca */}
      {search && (
        <p className="text-sm text-gray-500 mb-4">
          {filtered.length === 0 ? 'Nenhum item encontrado para' : `${filtered.length} resultado(s) para`}{' '}
          <strong>"{search}"</strong>
        </p>
      )}

      <div className="flex gap-6 items-start">
        {/* Grid de itens */}
        <div className="flex-1 min-w-0">
          {filtered.length === 0 ? (
            <div className="text-center py-24 text-gray-400">
              <p className="text-5xl mb-4">🔍</p>
              <p className="font-semibold text-gray-500">Nenhum item encontrado</p>
              <button onClick={() => { setSearch(''); setCategory('Todos'); }}
                className="mt-3 text-sm text-orange-500 hover:underline">
                Limpar filtros
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {filtered.map(item => {
                const qty = cartQty(item.id);
                const isAdding = added === item.id;
                return (
                  <div key={item.id}
                    className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-xl transition-all duration-300 group flex flex-col">
                    <div className="relative h-44 overflow-hidden">
                      <img src={getImage(item.name, item.category)} alt={item.name}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                        onError={e => { (e.target as HTMLImageElement).src = DEFAULT_IMG; }} />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
                      <span className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm text-xs font-bold text-gray-700 px-2.5 py-1 rounded-full shadow-sm">
                        {EMOJI[item.category] ?? '🍽️'} {item.category}
                      </span>
                      {/* Badge de quantidade no carrinho */}
                      {qty > 0 && (
                        <span className="absolute top-3 right-3 bg-orange-500 text-white text-xs font-extrabold w-6 h-6 rounded-full flex items-center justify-center shadow">
                          {qty}
                        </span>
                      )}
                    </div>
                    <div className="p-4 flex flex-col flex-1">
                      <h3 className="font-extrabold text-gray-800 text-base leading-tight">{item.name}</h3>
                      {item.description && (
                        <p className="text-xs text-gray-500 mt-1.5 leading-relaxed line-clamp-2 flex-1">{item.description}</p>
                      )}
                      <div className="flex items-center justify-between mt-4">
                        <div>
                          <p className="text-xs text-gray-400 font-medium">Preço</p>
                          <p className="text-xl font-extrabold text-orange-500">
                            R$ {Number(item.price).toFixed(2).replace('.', ',')}
                          </p>
                        </div>
                        <button onClick={() => addToCart(item)}
                          className={`flex items-center gap-1.5 text-white text-sm font-bold px-4 py-2 rounded-xl transition-all shadow-sm ${
                            isAdding ? 'bg-green-500 scale-95' : 'bg-orange-500 hover:bg-orange-600 active:scale-95'
                          }`}>
                          {isAdding ? <CheckCircle size={15} /> : <Plus size={15} />}
                          {isAdding ? 'Adicionado!' : qty > 0 ? `+1 (${qty})` : 'Adicionar'}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Carrinho — desktop */}
        {cartOpen && (
          <div className="w-80 flex-shrink-0 hidden sm:block">
            <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden sticky top-4">
              <div className="bg-gradient-to-r from-orange-500 to-orange-600 px-5 py-4 flex items-center justify-between text-white">
                <div className="flex items-center gap-2 font-bold">
                  <ShoppingCart size={18} />
                  <span>Meu Pedido</span>
                  {cartCount > 0 && <span className="bg-white/20 text-xs px-2 py-0.5 rounded-full">{cartCount} {cartCount === 1 ? 'item' : 'itens'}</span>}
                </div>
                <button onClick={() => setCartOpen(false)} className="opacity-70 hover:opacity-100"><X size={18} /></button>
              </div>

              <div className="p-4">
                {cart.length === 0 ? (
                  <div className="text-center py-12 text-gray-400">
                    <ShoppingCart size={40} className="mx-auto mb-3 opacity-20" />
                    <p className="text-sm font-medium">Carrinho vazio</p>
                    <p className="text-xs mt-1 text-gray-300">Adicione itens do cardápio</p>
                  </div>
                ) : (
                  <>
                    <div className="space-y-3 mb-4 max-h-72 overflow-y-auto pr-1">
                      {cart.map(item => (
                        <div key={item.id} className="flex items-center gap-3 pb-3 border-b border-gray-50 last:border-0">
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-bold text-gray-800 truncate">{item.name}</p>
                            <p className="text-xs text-orange-500 font-semibold">
                              R$ {(item.price * item.quantity).toFixed(2).replace('.', ',')}
                            </p>
                          </div>
                          <div className="flex items-center gap-1 flex-shrink-0">
                            <button onClick={() => updateQty(item.id, -1)}
                              className="w-6 h-6 rounded-full bg-gray-100 hover:bg-orange-100 hover:text-orange-600 flex items-center justify-center transition-colors">
                              <Minus size={11} />
                            </button>
                            <span className="w-6 text-center text-sm font-extrabold text-gray-700">{item.quantity}</span>
                            <button onClick={() => updateQty(item.id, 1)}
                              className="w-6 h-6 rounded-full bg-gray-100 hover:bg-orange-100 hover:text-orange-600 flex items-center justify-center transition-colors">
                              <Plus size={11} />
                            </button>
                            <button onClick={() => updateQty(item.id, -item.quantity)}
                              className="ml-1 text-gray-300 hover:text-red-500 transition-colors">
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="bg-orange-50 rounded-xl p-3 mb-4 flex justify-between items-center">
                      <span className="text-sm text-gray-600 font-medium">Total do pedido</span>
                      <span className="text-lg font-extrabold text-orange-600">R$ {total.toFixed(2).replace('.', ',')}</span>
                    </div>

                    <button onClick={placeOrder} disabled={placing}
                      className="w-full bg-green-500 hover:bg-green-600 disabled:opacity-60 text-white py-3 rounded-xl font-bold text-sm transition-colors flex items-center justify-center gap-2 shadow-sm">
                      {placing ? <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <CheckCircle size={16} />}
                      {placing ? 'Enviando...' : 'Finalizar Pedido'}
                    </button>

                    <button onClick={() => navigate('/meus-pedidos')}
                      className="w-full mt-2 text-center text-xs text-gray-400 hover:text-orange-500 transition-colors py-1">
                      Ver histórico de pedidos →
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Carrinho — mobile bottom sheet */}
      {cartOpen && cart.length > 0 && (
        <div className="sm:hidden fixed bottom-0 left-0 right-0 z-40 bg-white rounded-t-2xl shadow-2xl border-t border-gray-100 p-5">
          <div className="flex items-center justify-between mb-4">
            <span className="font-bold text-gray-800">Meu Pedido ({cartCount} {cartCount === 1 ? 'item' : 'itens'})</span>
            <button onClick={() => setCartOpen(false)}><X size={18} className="text-gray-400" /></button>
          </div>
          <div className="space-y-2 max-h-40 overflow-y-auto mb-4">
            {cart.map(item => (
              <div key={item.id} className="flex justify-between items-center text-sm">
                <span className="text-gray-700 font-medium">{item.quantity}× {item.name}</span>
                <div className="flex items-center gap-2">
                  <span className="text-orange-500 font-bold">R$ {(item.price * item.quantity).toFixed(2).replace('.', ',')}</span>
                  <button onClick={() => updateQty(item.id, -1)} className="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center"><Minus size={11} /></button>
                  <button onClick={() => updateQty(item.id, 1)}  className="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center"><Plus  size={11} /></button>
                </div>
              </div>
            ))}
          </div>
          <div className="flex items-center justify-between mb-3">
            <span className="font-semibold text-gray-700">Total</span>
            <span className="text-xl font-extrabold text-orange-500">R$ {total.toFixed(2).replace('.', ',')}</span>
          </div>
          <button onClick={placeOrder} disabled={placing}
            className="w-full bg-green-500 hover:bg-green-600 disabled:opacity-60 text-white py-3 rounded-xl font-bold transition-colors flex items-center justify-center gap-2">
            {placing ? <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <CheckCircle size={16} />}
            {placing ? 'Enviando...' : 'Finalizar Pedido'}
          </button>
        </div>
      )}
    </div>
  );
}
