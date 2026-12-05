import "./styles.css";
import { AuthProvider, CartProvider, useCart } from "./context/store";
import {
  AdminPage,
  AuthPage,
  CartPage,
  CheckoutPage,
  OrdersPage,
  ProductPage,
} from "./pages/CommercePages";
import { Header } from "./components/Header";
import { Footer } from "./components/Footer";
import { BrowserRouter, Link, Route, Routes, useLocation } from "react-router-dom";
import { AccountPage } from "./components/user/AccountPage";
import { LandingPage } from "./landing/LandingPage";

function StoreApp() {
  const { items, count, remove } = useCart();
  // The landing page brings its own header and footer.
  const isLanding = useLocation().pathname === "/";
  return (
    <>
      {!isLanding && <Header
        cartCount={count}
        cart={items.map((line) => ({
          ...line.product,
          quantity: line.quantity,
        }))}
        onCartItemRemove={remove}
      />}
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/products/:slug" element={<ProductPage />} />
        <Route path="/login" element={<AuthPage mode="login" />} />
        <Route path="/register" element={<AuthPage mode="register" />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/checkout" element={<CheckoutPage />} />
        <Route path="/account" element={<AccountPage />} />
        <Route path="/orders" element={<OrdersPage />} />
        <Route path="/admin/*" element={<AdminPage />} />
        <Route
          path="*"
          element={
            <main className="commerce-page">
              <h1>Page not found.</h1>
              <Link to="/">Return home</Link>
            </main>
          }
        />
      </Routes>
      {!isLanding && <Footer />}
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <StoreApp />
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
