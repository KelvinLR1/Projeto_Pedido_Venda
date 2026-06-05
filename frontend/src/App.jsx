import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import OrderList from './pages/OrderList';
import NewOrder from './pages/NewOrder';
import Settings from './pages/Settings';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      setIsAuthenticated(true);
    }
  }, []);

  return (
    <Router>
      <Routes>
        <Route 
          path="/login" 
          element={!isAuthenticated ? <Login setAuth={setIsAuthenticated} /> : <Navigate to="/" />} 
        />
        <Route 
          path="/" 
          element={isAuthenticated ? <Dashboard setAuth={setIsAuthenticated} /> : <Navigate to="/login" />} 
        />
        <Route 
          path="/pedidos" 
          element={isAuthenticated ? <OrderList setAuth={setIsAuthenticated} /> : <Navigate to="/login" />} 
        />
        <Route 
          path="/novo-pedido" 
          element={isAuthenticated ? <NewOrder setAuth={setIsAuthenticated} /> : <Navigate to="/login" />} 
        />
        <Route 
          path="/configuracoes" 
          element={isAuthenticated ? <Settings setAuth={setIsAuthenticated} /> : <Navigate to="/login" />} 
        />
        {/* Rota Fallback */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
}

export default App;
