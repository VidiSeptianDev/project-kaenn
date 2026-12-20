import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import ScrollIndicator from './components/ui/ScrollIndicator';
import Home from './pages/Home';
import Catalog from './pages/Catalog';
import ListingDetail from './pages/ListingDetail';
import Checkout from './pages/Checkout';
import Admin from './pages/Admin';
import AdminLogin from './pages/AdminLogin';
import Terms from './pages/legal/Terms';
import License from './pages/legal/License';
import Refund from './pages/legal/Refund';
import Privacy from './pages/legal/Privacy';
import NotFound from './pages/NotFound';

export default function App() {
  return (
    <Router>
      <div className="min-h-[100dvh] flex flex-col bg-white text-black font-sans antialiased">
        <Navbar />
        <ScrollIndicator />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/catalog" element={<Catalog />} />
            <Route path="/listings/:slug" element={<ListingDetail />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/terms" element={<Terms />} />
            <Route path="/license-policy" element={<License />} />
            <Route path="/refund-policy" element={<Refund />} />
            <Route path="/privacy-policy" element={<Privacy />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </Router>
  );
}
