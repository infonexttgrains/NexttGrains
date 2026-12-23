import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { toast } from "react-toastify";
import { getWishlist, toggleWishlist } from "../services/wishlistApi";
import { openAuthModal } from "../utils/authModalEvents";

const WishlistContext = createContext();

export const WishlistProvider = ({ children }) => {
  const [wishlist, setWishlist] = useState([]);
  const [wishlistCount, setWishlistCount] = useState(0);

  const loadWishlist = useCallback(async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      setWishlist([]);
      setWishlistCount(0);
      return;
    }

    try {
      const res = await getWishlist();
      const data = res.data?.products || [];
      setWishlist(data);
      setWishlistCount(data.length);
    } catch (err) {
      console.log(err);
    }
  }, []);

  useEffect(() => {
    loadWishlist();
    const handleAuthChange = () => loadWishlist();
    window.addEventListener("ng-auth-changed", handleAuthChange);
    window.addEventListener("storage", handleAuthChange);
    return () => {
      window.removeEventListener("ng-auth-changed", handleAuthChange);
      window.removeEventListener("storage", handleAuthChange);
    };
  }, [loadWishlist]);

  const toggle = async (productId) => {
    const token = localStorage.getItem("token");
    if (!token) {
      openAuthModal({
        mode: "login",
        role: "customer",
        notice: "Please sign in to save items to your wishlist.",
      });
      return;
    }

    try {
      const res = await toggleWishlist(productId);
      if (res.data?.action === "added") {
        toast.success("Added to Wishlist");
      } else {
        toast.success("Removed from Wishlist");
      }
      await loadWishlist();
    } catch (err) {
      console.log(err);
    }
  };

  const isWishlisted = (productId) => {
    return wishlist.some((item) => item.product?._id === productId);
  };

  return (
    <WishlistContext.Provider
      value={{
        wishlist,
        wishlistCount,
        loadWishlist,
        toggleWishlist: toggle,
        isWishlisted,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => useContext(WishlistContext);
