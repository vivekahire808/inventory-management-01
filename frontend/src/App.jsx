import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import MobileNav from './components/MobileNav';
import MetricCards from './components/MetricCards';
import InventoryPage from './pages/InventoryPage';
import Dashboard from './pages/Dashboard';
import VendorsPage from './pages/VendorsPage';
import ReordersPage from './pages/ReordersPage';
import AnalyticsPage from './pages/AnalyticsPage';
import ErrorBoundary from './components/ErrorBoundary';
import ToastProvider, { useToast } from './components/Toast';
import ThemeProvider from './context/ThemeContext';
import { SocketProvider } from './context/SocketContext';
import { getProducts, getReorders, getAnalyticsOverview, getInventoryValue, getVendors } from './services/api';

function DashboardContent() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [products, setProducts] = useState([]);
  const [reorders, setReorders] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [inventoryValue, setInventoryValue] = useState(null);
  const [vendors, setVendors] = useState([]);
  const { success, error: showError } = useToast();

  const fetchProductsData = async () => {
    try {
      const res = await getProducts();
      if (res.data.success) setProducts(res.data.data);
    } catch (err) {
      console.error('Failed to fetch products:', err);
      showError('Failed to fetch products', 3000);
    }
  };

  const fetchReordersData = async () => {
    try {
      const res = await getReorders();
      if (res.data.success) setReorders(res.data.data);
    } catch (err) {
      console.error('Failed to fetch reorders:', err);
      showError('Failed to fetch reorders', 3000);
    }
  };

  const fetchAnalyticsData = async () => {
    try {
      const [overviewRes, valueRes] = await Promise.all([
        getAnalyticsOverview(),
        getInventoryValue()
      ]);
      if (overviewRes.data.success) setAnalytics(overviewRes.data.data);
      if (valueRes.data.success) setInventoryValue(valueRes.data);
    } catch (err) {
      console.error('Failed to fetch analytics:', err);
      showError('Failed to fetch analytics', 3000);
    }
  };

  const fetchVendorsData = async () => {
    try {
      const res = await getVendors();
      if (res.data.success) setVendors(res.data.data);
    } catch (err) {
      console.error('Failed to fetch vendors:', err);
      showError('Failed to fetch vendors', 3000);
    }
  };

  useEffect(() => {
    fetchProductsData();
    fetchReordersData();
    fetchAnalyticsData();
    fetchVendorsData();
  }, []);

  const lowStockCount = products.filter(p => p.available_quantity < p.low_stock_threshold).length;

  // Calculate unread notifications count
  const unreadCount = reorders.filter(r => r.reorder_status === 'PENDING').length + lowStockCount;

  return (
    <div className="app-layout">
      {/* Skip link for keyboard navigation */}
      <a href="#main-content" className="skip-link">Skip to main content</a>

      {/* Screen reader live region for toasts */}
      <div id="toast-announcer" role="status" aria-live="polite" aria-atomic="true" className="sr-only" />

      {/* Fixed Left Sidebar */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        lowStockCount={lowStockCount}
        onAddProduct={() => setActiveTab('add-product')}
      />

      {/* Main Area */}
      <div className="main-content" role="main" id="main-content">
        {/* Top Header */}
        <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />

        {/* Page Content */}
        <div className="page-content">
          {activeTab === 'dashboard' && (
            <Dashboard products={products} reorders={reorders} analytics={analytics} />
          )}

          {activeTab === 'inventory' && (
            <>
              <MetricCards products={products} reorders={reorders} analytics={analytics} />
              <InventoryPage products={products} vendors={vendors} fetchProducts={fetchProductsData} fetchReorders={fetchReordersData} />
            </>
          )}

          {activeTab === 'add-product' && (
            <InventoryPage products={products} vendors={vendors} fetchProducts={fetchProductsData} fetchReorders={fetchReordersData} forceAddModal onProductSaved={() => setActiveTab('inventory')} onModalClose={() => setActiveTab('inventory')} />
          )}

          {activeTab === 'vendors' && (
            <VendorsPage products={products} vendors={vendors} />
          )}

          {activeTab === 'reorders' && (
            <ReordersPage products={products} reorders={reorders} fetchProducts={fetchProductsData} fetchReorders={fetchReordersData} />
          )}

          {activeTab === 'analytics' && (
            <AnalyticsPage analytics={analytics} inventoryValue={inventoryValue} />
          )}
        </div>
      </div>

      {/* Mobile Navigation */}
      <MobileNav 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        unreadCount={unreadCount}
      />
    </div>
  );
}

export default function App({ onMount }) {
  useEffect(() => {
    onMount?.();
  }, [onMount]);

  return (
    <ThemeProvider>
      <SocketProvider>
        <ErrorBoundary>
          <ToastProvider>
            <DashboardContent />
          </ToastProvider>
        </ErrorBoundary>
      </SocketProvider>
    </ThemeProvider>
  );
}

