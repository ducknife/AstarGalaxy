import React from 'react';
import { BrowserRouter as Router } from 'react-router-dom';
import ParticleGrid from './components/ui/ParticleGrid';
import ScrollToTop from './components/ui/buttons/ScrollToTop';
import AppRoutes from './routes/AppRoutes';
import { AuthProvider } from './contexts/useAuth';
import { WishlistProvider } from './contexts/WishlistContext';
import { CartProvider } from './contexts/CartContext';

function App() {
  return (
    <AuthProvider>
      <WishlistProvider>
        <CartProvider>
          <Router>
            <ParticleGrid />
            <AppRoutes />
            <ScrollToTop />
          </Router>
        </CartProvider>
      </WishlistProvider>
    </AuthProvider>
  );
}

export default App;
