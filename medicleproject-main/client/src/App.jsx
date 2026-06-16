import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { useUser } from './components/UserContext';

// Admin Core Shell & Pages
import { Layout } from './components/Layout';
import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { MedicalDetails } from './pages/MedicalDetails';
import { AddCustomer } from './pages/AddCustomer';
import { CustomerList } from './pages/CustomerList';
import { AddSupplier } from './pages/AddSupplier';
import { SupplierList } from './pages/SupplierList';
import { VendorPurchases } from './pages/VendorPurchases';
import { StocksList } from './pages/StocksList';
import { AddPurchase } from './pages/AddPurchase';
import { PurchaseList } from './pages/PurchaseList';
import { BillingPage } from './pages/BillingPage';
import { BillList } from './pages/BillList';
import { Invoice } from './pages/Invoice';
import { TotalSalesReport } from './pages/TotalSalesReport';
import { TotalExpenseReport } from './pages/TotalExpenseReport';
import { CreditList } from './pages/CreditList';
import { CreditHistory } from './pages/CreditHistory';
import { NotesList } from './pages/NotesList';
import { Profile } from './pages/Profile';
import { DeliveryReport } from './pages/DeliveryReport';
import { CustomerOrders } from './pages/CustomerOrders';
import { AdminUserList } from './pages/AdminUserList';

// Customer Panel Shell & Pages
import { UserLayout } from './components/UserLayout';
import { UserLogin } from './pages/UserLogin';
import { UserRegister } from './pages/UserRegister';
import { Home } from './pages/Home';
import { Medicines } from './pages/Medicines';
import { MedicineDetail } from './pages/MedicineDetail';
import { Cart } from './pages/Cart';
import { Checkout } from './pages/Checkout';
import { Payment } from './pages/Payment';
import { PaymentSuccess } from './pages/PaymentSuccess';
import { PaymentFailed } from './pages/PaymentFailed';
import { Orders } from './pages/Orders';
import { OrderTracking } from './pages/OrderTracking';
import { Wishlist } from './pages/Wishlist';
import UserAnalytics from './pages/UserAnalytics';
import UserProfile from './pages/UserProfile';
import UserSettings from './pages/UserSettings';
import Notifications from './pages/Notifications';
import AboutUs from './pages/AboutUs';
import ContactUs from './pages/ContactUs';
import HelpSupport from './pages/HelpSupport';

export default function App() {
  const { token, user: customerUser, loading: customerLoading } = useUser();
  const [adminUser, setAdminUser] = useState(null);
  const [adminLoading, setAdminLoading] = useState(true);
  const navigate = useNavigate();
  const location = useLocation();

  // Verify Admin Session
  const checkAdminSession = async () => {
    try {
      const response = await fetch('/api/check-session');
      const result = await response.json();
      if (result.success && result.user) {
        setAdminUser(result.user);
      } else {
        setAdminUser(null);
      }
    } catch (err) {
      console.error('Admin Session verification failure:', err);
      setAdminUser(null);
    } finally {
      setAdminLoading(false);
    }
  };

  useEffect(() => {
    checkAdminSession();
  }, []);

  const handleAdminLoginSuccess = (userData) => {
    setAdminUser(userData);
    navigate('/admin');
  };

  const handleAdminLogout = async () => {
    try {
      await fetch('/api/logout');
      setAdminUser(null);
      navigate('/admin/login');
    } catch (err) {
      console.error('Admin Logout request failed:', err);
    }
  };

  const handleAdminProfileUpdate = (updatedUserData) => {
    setAdminUser(updatedUserData);
  };

  const isCurrentPathAdmin = location.pathname.startsWith('/admin');

  // Customer Route Guard Wrapper
  const ProtectedCustomerRoute = ({ children }) => {
    if (customerLoading) {
      return (
        <div className="flex justify-center items-center min-h-[60vh] text-slate-500">
          <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-emerald-500 mr-2"></div>
          <span>Verifying secure customer session...</span>
        </div>
      );
    }
    if (!token) {
      return <Navigate to="/login" replace />;
    }
    return children;
  };

  // Admin Route Guard Wrapper
  const ProtectedAdminRoute = ({ children }) => {
    if (adminLoading) {
      return (
        <div className="flex justify-center items-center min-h-[60vh] text-slate-500">
          <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-emerald-500 mr-2"></div>
          <span>Verifying secure admin credentials...</span>
        </div>
      );
    }
    if (!adminUser) {
      return <Navigate to="/admin/login" replace />;
    }
    return children;
  };

  // If path is administrative, render administrative routes tree
  if (isCurrentPathAdmin) {
    return (
      <Routes>
        {/* Admin Public Entrance */}
        <Route 
          path="/admin/login" 
          element={
            adminUser ? <Navigate to="/admin" replace /> : <Login onLoginSuccess={handleAdminLoginSuccess} />
          } 
        />

        {/* Guarded Admin Pages inside <Layout> shell */}
        <Route
          path="/admin/*"
          element={
            <ProtectedAdminRoute>
              <Layout user={adminUser} onLogout={handleAdminLogout}>
                <Routes>
                  <Route path="/" element={<Dashboard />} />
                  <Route path="/medical-details" element={<MedicalDetails />} />
                  <Route path="/customer/add" element={<AddCustomer />} />
                  <Route path="/customer/list" element={<CustomerList />} />
                  <Route path="/supplier/add" element={<AddSupplier />} />
                  <Route path="/supplier/list" element={<SupplierList />} />
                  <Route path="/supplier/tracking" element={<DeliveryReport />} />
                  <Route path="/supplier/orders/:id" element={<VendorPurchases />} />
                  <Route path="/purchase/stocks" element={<StocksList />} />
                  <Route path="/purchase/add" element={<AddPurchase />} />
                  <Route path="/purchase/list" element={<PurchaseList />} />
                  <Route path="/purchase/invoice/:id" element={<Invoice type="purchase" />} />
                  <Route path="/purchase/deliveries" element={<DeliveryReport />} />
                  <Route path="/online-orders" element={<CustomerOrders />} />
                  <Route path="/sale/billing" element={<BillingPage />} />
                  <Route path="/sale/bills" element={<BillList />} />
                  <Route path="/sale/invoice/:id" element={<Invoice type="sale" />} />
                  <Route path="/expense/sales" element={<TotalSalesReport />} />
                  <Route path="/expense/purchases" element={<TotalExpenseReport />} />
                  <Route path="/expense/credits" element={<CreditList />} />
                  <Route path="/expense/credits/history/:id" element={<CreditHistory />} />
                  <Route path="/expense/notes" element={<NotesList />} />
                  <Route path="/system-users" element={<AdminUserList currentUser={adminUser} />} />
                  <Route path="/profile" element={<Profile user={adminUser} onProfileUpdate={handleAdminProfileUpdate} />} />
                  <Route path="*" element={<Navigate to="/admin" replace />} />
                </Routes>
              </Layout>
            </ProtectedAdminRoute>
          }
        />
      </Routes>
    );
  }

  // Otherwise, render Premium Customer Portal pages inside <UserLayout> shell
  return (
    <UserLayout>
      <Routes>
        {/* Public Customer Routes */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={token ? <Navigate to="/" replace /> : <UserLogin />} />
        <Route path="/register" element={token ? <Navigate to="/" replace /> : <UserRegister />} />
        <Route path="/medicines" element={<Medicines />} />
        <Route path="/medicines/:id" element={<MedicineDetail />} />
        <Route path="/about" element={<AboutUs />} />
        <Route path="/contact" element={<ContactUs />} />
        <Route path="/support" element={<HelpSupport />} />

        {/* Guarded Customer Routes */}
        <Route path="/cart" element={<Cart />} />
        <Route path="/checkout" element={<ProtectedCustomerRoute><Checkout /></ProtectedCustomerRoute>} />
        <Route path="/payment" element={<ProtectedCustomerRoute><Payment /></ProtectedCustomerRoute>} />
        <Route path="/payment-success" element={<ProtectedCustomerRoute><PaymentSuccess /></ProtectedCustomerRoute>} />
        <Route path="/payment-failed" element={<ProtectedCustomerRoute><PaymentFailed /></ProtectedCustomerRoute>} />
        <Route path="/orders" element={<ProtectedCustomerRoute><Orders /></ProtectedCustomerRoute>} />
        <Route path="/orders/track/:id" element={<ProtectedCustomerRoute><OrderTracking /></ProtectedCustomerRoute>} />
        <Route path="/wishlist" element={<ProtectedCustomerRoute><Wishlist /></ProtectedCustomerRoute>} />
        <Route path="/analytics" element={<ProtectedCustomerRoute><UserAnalytics /></ProtectedCustomerRoute>} />
        <Route path="/profile" element={<ProtectedCustomerRoute><UserProfile /></ProtectedCustomerRoute>} />
        <Route path="/settings" element={<ProtectedCustomerRoute><UserSettings /></ProtectedCustomerRoute>} />
        <Route path="/notifications" element={<ProtectedCustomerRoute><Notifications /></ProtectedCustomerRoute>} />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </UserLayout>
  );
}
