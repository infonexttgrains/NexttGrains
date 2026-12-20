import "./Auth.css";
import React, { useState, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { FiEye, FiEyeOff, FiPhone } from "react-icons/fi";
import { FcGoogle } from "react-icons/fc";
import { toast } from "react-toastify";
import grain from "../../assets/grains.jpg";
import SEO from "../../components/SEO/SEO";
import {
  sendPasswordReset,
  signInWithEmail,
  signInWithGoogle,
} from "../../services/supabaseAuth";

function Login() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialRole = searchParams.get("role") === "vendor" ? "vendor" : "customer";

  const [role, setRole] = useState(initialRole);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [forgotMode, setForgotMode] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [resetLoading, setResetLoading] = useState(false);

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    const paramRole = searchParams.get("role") === "vendor" ? "vendor" : "customer";
    setRole(paramRole);

    if (paramRole === "vendor" && localStorage.getItem("vendorToken")) {
      navigate("/vendor/dashboard", { replace: true });
    } else if (paramRole === "customer" && localStorage.getItem("token")) {
      navigate("/account", { replace: true });
    }
  }, [searchParams, navigate]);

  const switchRole = (nextRole) => {
    setRole(nextRole);
    setSearchParams({ role: nextRole }, { replace: true });
    setErrors({});
  };

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const validate = () => {
    const err = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(form.email.trim())) {
      err.email = "Enter a valid email address";
    }
    if (form.password.length < 6) {
      err.password = "Password must be at least 6 characters";
    }

    setErrors(err);
    return Object.keys(err).length === 0;
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      setLoading(true);
      const res = await signInWithEmail(form.email, form.password, role);
      toast.success(
        role === "vendor" ? "Vendor login successful!" : "Login successful!"
      );

      if (role === "vendor") {
        navigate(
          res?.profileComplete === false
            ? "/vendor/profile?onboarding=1"
            : "/vendor/dashboard",
          { replace: true }
        );
      } else {
        navigate("/account", { replace: true });
      }
    } catch (err) {
      toast.error(err?.message || "Failed to sign in");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      setGoogleLoading(true);
      await signInWithGoogle(role);
    } catch (err) {
      toast.error(err?.message || "Google sign-in failed");
      setGoogleLoading(false);
    }
  };

  const handlePhonePlaceholder = () => {
    toast.info("Phone OTP login will be enabled soon. Please use Email or Google sign-in.");
  };

  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(resetEmail.trim())) {
      toast.error("Please enter a valid email address");
      return;
    }

    try {
      setResetLoading(true);
      await sendPasswordReset(resetEmail);
      toast.success("Password reset link sent! Check your email.");
      setForgotMode(false);
    } catch (err) {
      toast.error(err?.message || "Could not send reset email");
    } finally {
      setResetLoading(false);
    }
  };

  return (
    <div className="ngAuth_page">
      <SEO
        title={role === "vendor" ? "Vendor Sign In" : "Customer Sign In"}
        description="Sign in to your NexttGrains customer or vendor account."
        path="/login"
        noIndex
      />

      <div className="ngAuth_left">
        <Link to="/" className="ngAuth_logo" style={{ textDecoration: "none" }}>
          <div className="ngAuth_logoCircle">N</div>
          <h2>NexttGrains</h2>
        </Link>

        <img src={grain} alt="NexttGrains organic grains" />

        <div className="ngAuth_overlay">
          <h1>
            {role === "vendor" ? (
              <>
                Sell Organic Grains
                <br />
                Across India.
              </>
            ) : (
              <>
                The Future of Every Grain
                <br />
                delivered to your door.
              </>
            )}
          </h1>
          <p>
            {role === "vendor"
              ? "Manage your farm store, catalog, orders, and payouts with NexttGrains."
              : "Sign in to track orders, manage wishlist and unlock offers."}
          </p>
        </div>
      </div>

      <div className="ngAuth_right">
        <div className="ngAuth_box">
          {forgotMode ? (
            <form onSubmit={handleForgotSubmit}>
              <h1>Forgot password?</h1>
              <p className="ngAuth_sub">
                Enter your registered email and we&apos;ll send a reset link.
              </p>

              <div className="ngAuth_inputGroup">
                <label>Email</label>
                <input
                  type="email"
                  placeholder="you@email.com"
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                />
              </div>

              <button
                type="submit"
                className="ngAuth_btn"
                disabled={resetLoading}
              >
                {resetLoading ? "Sending link..." : "Send reset link"}
              </button>

              <div className="ngAuth_switchText">
                <button
                  type="button"
                  className="ngAuth_textBtn"
                  onClick={() => setForgotMode(false)}
                >
                  Back to Sign in
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleLogin}>
              <div className="ngAuth_roleTabs" role="tablist" aria-label="Account type">
                <button
                  type="button"
                  role="tab"
                  aria-selected={role === "customer"}
                  className={`ngAuth_roleTab ${role === "customer" ? "active" : ""}`}
                  onClick={() => switchRole("customer")}
                >
                  Login as Customer
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={role === "vendor"}
                  className={`ngAuth_roleTab ${role === "vendor" ? "active" : ""}`}
                  onClick={() => switchRole("vendor")}
                >
                  Login as Vendor
                </button>
              </div>

              <h1>{role === "vendor" ? "Vendor Sign In" : "Customer Sign In"}</h1>
              <p className="ngAuth_sub">
                {role === "vendor"
                  ? "Sign in to your NexttGrains seller store with Google or Email."
                  : "Sign in to your NexttGrains customer account with Google or Email."}
              </p>

              <button
                type="button"
                className="ngAuth_googleBtn"
                onClick={handleGoogleLogin}
                disabled={googleLoading}
              >
                <FcGoogle size={22} />
                {googleLoading
                  ? "Connecting Google..."
                  : `Continue with Google (${role === "vendor" ? "Vendor" : "Customer"})`}
              </button>

              <div className="ngAuth_or">
                <hr />
                <span>OR</span>
                <hr />
              </div>

              <div className="ngAuth_inputGroup">
                <label>Email</label>
                <input
                  name="email"
                  type="email"
                  placeholder="you@email.com"
                  value={form.email}
                  onChange={handleChange}
                />
                {errors.email && (
                  <p className="ngAuth_errorText">{errors.email}</p>
                )}
              </div>

              <div className="ngAuth_inputGroup">
                <div className="ngAuth_labelRow">
                  <label>Password</label>
                  <button
                    type="button"
                    className="ngAuth_forgotLink"
                    onClick={() => {
                      setResetEmail(form.email);
                      setForgotMode(true);
                    }}
                  >
                    Forgot password?
                  </button>
                </div>

                <div className="ngAuth_passwordBox">
                  <input
                    name="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    value={form.password}
                    onChange={handleChange}
                  />
                  <span onClick={() => setShowPassword(!showPassword)}>
                    {showPassword ? <FiEyeOff /> : <FiEye />}
                  </span>
                </div>
                {errors.password && (
                  <p className="ngAuth_errorText">{errors.password}</p>
                )}
              </div>

              <button type="submit" className="ngAuth_btn" disabled={loading}>
                {loading
                  ? "Signing In..."
                  : role === "vendor"
                  ? "Sign in as Vendor"
                  : "Sign in as Customer"}
              </button>

              <button
                type="button"
                className="ngAuth_phoneBtn"
                onClick={handlePhonePlaceholder}
              >
                <FiPhone size={18} />
                <span>Continue with Phone OTP</span>
                <span className="ngAuth_soonBadge">Soon</span>
              </button>

              <div className="ngAuth_switchText">
                New here?{" "}
                <Link to={`/register?role=${role}`}>
                  {role === "vendor" ? "Sign up as Vendor" : "Sign up as Customer"}
                </Link>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export default Login;
