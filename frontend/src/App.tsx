import { Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/Layout'
import Home from './pages/Home'
import ProductDetail from './pages/ProductDetail'
import Search from './pages/Search'
import Cart from './pages/Cart'
import Checkout from './pages/Checkout'
import OrderConfirmation from './pages/OrderConfirmation'
import AdminLayout from './components/AdminLayout'
import AdminLogin from './pages/admin/Login'
import AdminDashboard from './pages/admin/Dashboard'
import AdminProducts from './pages/admin/Products'
import AdminProductForm from './pages/admin/ProductForm'
import AdminOrders from './pages/admin/Orders'
import AdminOrderDetail from './pages/admin/OrderDetail'
import AdminCategories from './pages/admin/Categories'
import AdminTags from './pages/admin/Tags'
import AdminBanners from './pages/admin/Banners'
import AdminCoupons from './pages/admin/Coupons'
import AdminCouponForm from './pages/admin/CouponForm'
import AdminDesignEditor from './pages/admin/DesignEditor'
import AdminUsers from './pages/admin/Users'
import Login from './pages/Login'
import Register from './pages/Register'
import ForgotPassword from './pages/ForgotPassword'
import ResetPassword from './pages/ResetPassword'
import Account from './pages/Account'
import Wishlist from './pages/Wishlist'
import MyOrders from './pages/MyOrders'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="producto/:slug" element={<ProductDetail />} />
        <Route path="buscar" element={<Search />} />
        <Route path="carrito" element={<Cart />} />
        <Route path="checkout" element={<Checkout />} />
        <Route path="orden/:id" element={<OrderConfirmation />} />
        <Route path="ingresar" element={<Login />} />
        <Route path="registro" element={<Register />} />
        <Route path="olvide-mi-password" element={<ForgotPassword />} />
        <Route path="restablecer-password" element={<ResetPassword />} />
        <Route path="cuenta" element={<Account />} />
        <Route path="mis-ordenes" element={<MyOrders />} />
        <Route path="favoritos" element={<Wishlist />} />
      </Route>
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="login" element={<AdminLogin />} />
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="productos" element={<AdminProducts />} />
        <Route path="productos/nuevo" element={<AdminProductForm />} />
        <Route path="productos/:id" element={<AdminProductForm />} />
        <Route path="ordenes" element={<AdminOrders />} />
        <Route path="ordenes/:id" element={<AdminOrderDetail />} />
        <Route path="categorias" element={<AdminCategories />} />
        <Route path="tags" element={<AdminTags />} />
        <Route path="banners" element={<AdminBanners />} />
        <Route path="cupones" element={<AdminCoupons />} />
        <Route path="cupones/nuevo" element={<AdminCouponForm />} />
        <Route path="cupones/:id" element={<AdminCouponForm />} />
        <Route path="diseno" element={<AdminDesignEditor />} />
        <Route path="usuarios" element={<AdminUsers />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
