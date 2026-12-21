import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import ForgotPassword from './pages/ForgotPassword';
import Login from './pages/Login';
import Overview from './pages/Overview';
import UsersPage from './pages/Users';
import Products from './pages/Products';
import Orders from './pages/Orders';
import Categories from './pages/Categories';
import Banners from './pages/Banners';
import Reports from './pages/Reports';
import Feedback from './pages/Feedback';
import Admins from './pages/Admins';
import Settings from './pages/Settings';
import Tutorials from './pages/Tutorials';
import Notifications from './pages/Notifications';
import Profile from './pages/Profile';
import Chats from './pages/Chats';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route element={<Layout />}>
        <Route index element={<Overview />} />
        <Route path="users" element={<UsersPage />} />
        <Route path="products" element={<Products />} />
        <Route path="orders" element={<Orders />} />
        <Route path="categories" element={<Categories />} />
        <Route path="banners" element={<Banners />} />
        <Route path="reports" element={<Reports />} />
        <Route path="feedback" element={<Feedback />} />
        <Route path="admins" element={<Admins />} />
        <Route path="settings" element={<Settings />} />
        <Route path="tutorials" element={<Tutorials />} />
        <Route path="notifications" element={<Notifications />} />
        <Route path="profile" element={<Profile />} />
        <Route path="chats" element={<Chats />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
