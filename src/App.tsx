import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider } from './contexts/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import CustomerLayout from './layouts/CustomerLayout'
import StaffLayout from './layouts/StaffLayout'
import AdminLayout from './layouts/AdminLayout'

// Auth pages
import Login from './pages/auth/Login'
import Register from './pages/auth/Register'

// Customer pages
import HomePage from './pages/customer/HomePage'
import MenuPage from './pages/customer/MenuPage'
import CartPage from './pages/customer/CartPage'
import CheckoutPage from './pages/customer/CheckoutPage'
import DishDetailPage from './pages/customer/DishDetailPage'
import BookingPage from './pages/customer/BookingPage'
import OrderPage from './pages/customer/OrderPage'
import OrderDetailPage from './pages/customer/OrderDetailPage'
import ReviewsPage from './pages/customer/ReviewsPage'
import PaymentReturn from './pages/customer/PaymentReturn'
import PromotionsPage from './pages/customer/PromotionsPage'
import LoyaltyPage from './pages/customer/LoyaltyPage'
import ComplaintsPage from './pages/customer/ComplaintsPage'
import ProfilePage from './pages/customer/ProfilePage'
import BookingHistoryPage from './pages/customer/BookingHistoryPage'

// Staff pages
import StaffDashboard from './pages/staff/Dashboard'
import MenuManagement from './pages/staff/MenuManagement'
import OrderManagement from './pages/staff/OrderManagement'
import StaffOrderDetailPage from './pages/staff/OrderDetailPage'
import BookingManagement from './pages/staff/BookingManagement'
import StaffComplaintsManagement from './pages/staff/ComplaintsManagement'
import Reports from './pages/staff/Reports'

// Admin pages
import AdminDashboard from './pages/admin/Dashboard'
import UserManagement from './pages/admin/UserManagement'
import OrdersManagement from './pages/admin/OrdersManagement'
import AdminOrderDetailPage from './pages/admin/OrderDetailPage'
import BookingsManagement from './pages/admin/BookingsManagement'
import CategoriesManagement from './pages/admin/CategoriesManagement'
import DishesManagement from './pages/admin/DishesManagement'
import ReviewsManagement from './pages/admin/ReviewsManagement'
import PromotionsManagement from './pages/admin/PromotionsManagement'
import ComplaintsManagement from './pages/admin/ComplaintsManagement'
import LoyaltyManagement from './pages/admin/LoyaltyManagement'
import AdminReports from './pages/admin/Reports'

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/payment/return" element={<PaymentReturn />} />

          {/* Customer routes */}
          <Route path="/" element={
            <ProtectedRoute allowedRoles={['customer', 'staff', 'admin']}>
              <CustomerLayout />
            </ProtectedRoute>
          }>
            <Route index element={<HomePage />} />
            <Route path="menu" element={<MenuPage />} />
            <Route path="dish/:id" element={<DishDetailPage />} />
            <Route path="cart" element={<CartPage />} />
            <Route path="checkout" element={<CheckoutPage />} />
            <Route path="booking" element={<BookingPage />} />
            <Route path="booking-history" element={<BookingHistoryPage />} />
            <Route path="orders" element={<OrderPage />} />
            <Route path="orders/:id" element={<OrderDetailPage />} />
            <Route path="promotions" element={<PromotionsPage />} />
            <Route path="loyalty" element={<LoyaltyPage />} />
            <Route path="complaints" element={<ComplaintsPage />} />
            <Route path="reviews" element={<ReviewsPage />} />
            <Route path="profile" element={<ProfilePage />} />
          </Route>

          {/* Staff routes */}
          <Route path="/staff" element={
            <ProtectedRoute allowedRoles={['staff', 'admin']}>
              <StaffLayout />
            </ProtectedRoute>
          }>
            <Route index element={<StaffDashboard />} />
            <Route path="menu" element={<MenuManagement />} />
            <Route path="orders" element={<OrderManagement />} />
            <Route path="orders/:id" element={<StaffOrderDetailPage />} />
            <Route path="bookings" element={<BookingManagement />} />
            <Route path="complaints" element={<StaffComplaintsManagement />} />
            <Route path="reports" element={<Reports />} />
          </Route>

          {/* Admin routes */}
          <Route path="/admin" element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminLayout />
            </ProtectedRoute>
          }>
            <Route index element={<AdminDashboard />} />
            <Route path="users" element={<UserManagement />} />
            <Route path="orders" element={<OrdersManagement />} />
            <Route path="orders/:id" element={<AdminOrderDetailPage />} />
            <Route path="bookings" element={<BookingsManagement />} />
            <Route path="categories" element={<CategoriesManagement />} />
            <Route path="dishes" element={<DishesManagement />} />
            <Route path="reviews" element={<ReviewsManagement />} />
            <Route path="promotions" element={<PromotionsManagement />} />
            <Route path="complaints" element={<ComplaintsManagement />} />
            <Route path="reports" element={<AdminReports />} />
            <Route path="loyalty" element={<LoyaltyManagement />} />
          </Route>

          {/* 404 */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
      <Toaster 
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            background: '#333',
            color: '#fff',
          },
        }}
      />
    </AuthProvider>
  )
}

export default App
