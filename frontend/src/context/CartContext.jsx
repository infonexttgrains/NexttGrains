import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { BACKEND_URL } from "../config/api";
import axios from "axios";
import { toast } from "react-toastify";
import { openAuthModal } from "../utils/authModalEvents";

const CartContext = createContext();

function getAuthSession() {
  try {
    const user = JSON.parse(localStorage.getItem("user") || "null");
    const token = localStorage.getItem("token");
    return {
      userId: user?.id || user?._id || null,
      token: token || null,
    };
  } catch {
    return { userId: null, token: null };
  }
}

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState(null);
  const [cartCount, setCartCount] = useState(0);
  const [cartOpen, setCartOpen] = useState(false);

  const openCart = () => setCartOpen(true);
  const closeCart = () => setCartOpen(false);

  const loadCart = useCallback(async () => {
    const { userId, token } = getAuthSession();
    if (!userId || !token) {
      setCart(null);
      setCartCount(0);
      return;
    }

    try {
      const res = await axios.get(`${BACKEND_URL}/api/cart/${userId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setCart(res.data);

      if (res.data?.cart?.items) {
        const total = res.data.cart.items.reduce(
          (sum, item) => sum + item.quantity,
          0
        );
        setCartCount(total);
      } else {
        setCartCount(0);
      }
    } catch (err) {
      console.log(err);
    }
  }, []);

  useEffect(() => {
    loadCart();
    const handleAuthChange = () => loadCart();
    window.addEventListener("ng-auth-changed", handleAuthChange);
    window.addEventListener("storage", handleAuthChange);
    return () => {
      window.removeEventListener("ng-auth-changed", handleAuthChange);
      window.removeEventListener("storage", handleAuthChange);
    };
  }, [loadCart]);

  const addToCart = async (productId, quantity = 1) => {
    const { userId, token } = getAuthSession();
    if (!userId || !token) {
      openAuthModal({
        mode: "login",
        role: "customer",
        notice: "Please sign in to add items to your cart.",
      });
      return;
    }

    try {
      await axios.post(
        `${BACKEND_URL}/api/cart/add`,
        { userId, productId, quantity },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success("Added to Cart");
      await loadCart();
      openCart();
    } catch (err) {
      console.log(err);
      toast.error("Unable to add product");
    }
  };

  const increase = async (productId) => {
    const { userId, token } = getAuthSession();
    if (!userId || !token) return;
    await axios.patch(
      `${BACKEND_URL}/api/cart/increase`,
      { userId, productId },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    await loadCart();
    toast.success("Quantity Updated");
  };

  const decrease = async (productId) => {
    const { userId, token } = getAuthSession();
    if (!userId || !token) return;
    await axios.patch(
      `${BACKEND_URL}/api/cart/decrease`,
      { userId, productId },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    await loadCart();
    toast.success("Quantity Updated");
  };

  const removeItem = async (productId) => {
    const { userId, token } = getAuthSession();
    if (!userId || !token) return;
    await axios.delete(`${BACKEND_URL}/api/cart/remove`, {
      headers: { Authorization: `Bearer ${token}` },
      data: { userId, productId },
    });
    await loadCart();
    toast.success("Removed from Cart");
  };

  const clearCart = async () => {
    const { userId, token } = getAuthSession();
    if (!userId || !token) return;
    await axios.delete(`${BACKEND_URL}/api/cart/clear`, {
      headers: { Authorization: `Bearer ${token}` },
      data: { userId },
    });
    await loadCart();
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        cartCount,
        cartOpen,
        openCart,
        closeCart,
        loadCart,
        addToCart,
        increaseQty: increase,
        decreaseQty: decrease,
        removeFromCart: removeItem,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
