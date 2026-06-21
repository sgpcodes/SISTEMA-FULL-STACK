import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import PrivateRoute from './components/PrivateRoute';
import Layout from './components/Layout';
import LoginPage     from './pages/LoginPage';
import MenuPage      from './pages/MenuPage';
import MyOrdersPage  from './pages/MyOrdersPage';
import OrdersPage    from './pages/OrdersPage';
import ItemsPage     from './pages/ItemsPage';
import UsersPage     from './pages/UsersPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login"    element={<LoginPage />} />
          <Route path="/"         element={<Navigate to="/cardapio" replace />} />
          <Route path="/cardapio" element={<PrivateRoute><Layout><MenuPage /></Layout></PrivateRoute>} />
          <Route path="/meus-pedidos" element={<PrivateRoute><Layout><MyOrdersPage /></Layout></PrivateRoute>} />
          <Route path="/pedidos"  element={<PrivateRoute adminOnly><Layout><OrdersPage /></Layout></PrivateRoute>} />
          <Route path="/items"    element={<PrivateRoute adminOnly><Layout><ItemsPage /></Layout></PrivateRoute>} />
          <Route path="/users"    element={<PrivateRoute adminOnly><Layout><UsersPage /></Layout></PrivateRoute>} />
          <Route path="*"         element={<Navigate to="/cardapio" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
