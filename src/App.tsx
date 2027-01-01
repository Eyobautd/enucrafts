import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { ShopProvider } from './context/ShopContext'
import { About } from './pages/About'
import { Account } from './pages/Account'
import { Admin } from './pages/Admin'
import { AdminLogin } from './pages/AdminLogin'
import { AdminCategories } from './pages/AdminCategories'
import { AdminProducts } from './pages/AdminProducts'
import { AdminRequests } from './pages/AdminRequests'
import { AdminAcceptedRequests } from './pages/AdminAcceptedRequests'
import { RequestStatus } from './pages/RequestStatus'
import { AdminCustomers } from './pages/AdminCustomers'
import { AdminSettings } from './pages/AdminSettings'
import { AdminThemeGuard } from './components/AdminThemeGuard'
import { CustomerOrders } from './pages/CustomerOrders'
import { Login } from './pages/Login'
import { Register } from './pages/Register'
import { Unauthorized } from './pages/Unauthorized'
import { AuthProvider } from './context/AuthContext'
import { ProtectedRoute } from './components/ProtectedRoute'
import { Cart } from './pages/Cart'
import { Checkout } from './pages/Checkout'
import { Contact } from './pages/Contact'
import { CustomOrders } from './pages/CustomOrders'
import { Home } from './pages/Home'
import { NotFound } from './pages/NotFound'
import { ProductDetails } from './pages/ProductDetails'
import { Shop } from './pages/Shop'

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
      <ShopProvider>
        <Routes>
          <Route path="/admin/login" element={<AdminThemeGuard><AdminLogin /></AdminThemeGuard>} />
          <Route path="/unauthorized" element={<Unauthorized />} />
          <Route element={<AdminThemeGuard><ProtectedRoute admin /></AdminThemeGuard>}>
            <Route path="/admin" element={<Admin />} />
            <Route path="/admin/dashboard" element={<Admin />} />
            <Route path="/admin/products" element={<AdminProducts />} />
            <Route path="/admin/categories" element={<AdminCategories />} />
            <Route path="/admin/order-requests" element={<AdminRequests />} />
            <Route path="/admin/orders" element={<AdminAcceptedRequests />} />
            <Route path="/admin/customers" element={<AdminCustomers />} />
            <Route path="/admin/settings" element={<AdminSettings />} />
          </Route>
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="shop" element={<Shop />} />
            <Route path="products/:id" element={<ProductDetails />} />
            <Route path="product/:id" element={<ProductDetails />} />
            <Route path="cart" element={<Cart />} />
            <Route path="checkout" element={<Checkout />} />
            <Route path="request-status/:requestNumber" element={<RequestStatus />} />
            <Route path="request-status" element={<RequestStatus />} />
            <Route path="track-request" element={<RequestStatus />} />
            <Route path="about" element={<About />} />
            <Route path="contact" element={<Contact />} />
            <Route path="custom-orders" element={<CustomOrders />} />
            <Route path="auth" element={<Login />} />
            <Route path="login" element={<Login />} />
            <Route path="register" element={<Register />} />
            <Route element={<ProtectedRoute />}>
              <Route path="account" element={<Account />} />
              <Route path="profile" element={<Account />} />
              <Route path="account/orders" element={<CustomerOrders />} />
            </Route>
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </ShopProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}
