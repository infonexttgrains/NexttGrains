import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { X, Eye, EyeOff, Phone, Mail, AlertCircle } from "lucide-react";
import { FcGoogle } from "react-icons/fc";
import { toast } from "react-toastify";
import {
  sendPasswordReset,
  signInWithEmail,
  signInWithGoogle,
  signUpWithEmail,
} from "../../services/supabaseAuth";
import "./AuthModal.css";

export default function AuthModal() {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState("login"); // "login" | "register" | "forgot"
  const [role, setRole] = useState("customer"); // "customer" | "vendor"
  const [notice, setNotice] = useState("");
  const [inlineError, setInlineError] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const [form, setForm] = useState({
    name: "",
    businessName: "",
    email: "",
    phone: "",
    password: "",
  });

  useEffect(() => {
    const handleOpen = (e) => {
      const detail = e.detail || {};
      setMode(detail.mode || "login");
      setRole(detail.role === "vendor" ? "vendor" : "customer");
      setNotice(detail.notice || "");
      setInlineError("");
      setOpen(true);
    };

    const handleKeyDown = (e) => {
      if (e.key === "Escape") setOpen(false);
    };

    window.addEventListener("ng-open-auth", handleOpen);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("ng-open-auth", handleOpen);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  if (!open) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setInlineError("");
    if (name === "phone") {
      const digits = value.replace(/\D/g, "");
      if (digits.length <= 10) setForm((prev) => ({ ...prev, phone: digits }));
      return;
    }
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleGoogle = async () => {
    try {
      setInlineError("");
      setGoogleLoading(true);
      await signInWithGoogle(role);
    } catch (err) {
      setInlineError(err?.message || "Google sign-in failed");
      setGoogleLoading(false);
    }
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setInlineError("");

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(form.email.trim())) {
      setInlineError("Please enter a valid email address.");
      return;
    }
    if (form.password.length < 6) {
      setInlineError("Password must be at least 6 characters.");
      return;
    }

    try {
      setLoading(true);
      const res = await signInWithEmail(form.email, form.password, role);
      toast.success(role === "vendor" ? "Vendor login successful!" : "Welcome back!");
      setOpen(false);

      if (role === "vendor") {
        navigate(
          res?.profileComplete === false
            ? "/vendor/profile?onboarding=1"
            : "/vendor/dashboard"
        );
      }
    } catch (err) {
      setInlineError(
        err?.response?.data?.message || err?.message || "Invalid email or password."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setInlineError("");

    if (form.name.trim().length < 3) {
      setInlineError("Full name must be at least 3 characters.");
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(form.email.trim())) {
      setInlineError("Please enter a valid email address.");
      return;
    }
    if (form.phone && form.phone.length !== 10) {
      setInlineError("Phone number must be 10 digits.");
      return;
    }
    const passRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?#&]).{8,}$/;
    if (!passRegex.test(form.password)) {
      setInlineError(
        "Password needs 8+ chars with uppercase, lowercase, number, and symbol (@$!%*?#&)."
      );
      return;
    }

    try {
      setLoading(true);
      const res = await signUpWithEmail({ ...form, role });
      if (res.requiresEmailConfirmation) {
        toast.success("Account created! Check your email to verify, then sign in.");
        setMode("login");
        setNotice("Verification email sent. Please confirm your email before signing in.");
      } else {
        toast.success(
          role === "vendor"
            ? "Vendor account created! Complete your store profile."
            : "Account created successfully!"
        );
        setOpen(false);
        if (role === "vendor") {
          navigate("/vendor/profile?onboarding=1");
        }
      }
    } catch (err) {
      setInlineError(
        err?.response?.data?.message || err?.message || "Could not create account."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    setInlineError("");

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(form.email.trim())) {
      setInlineError("Please enter your registered email address.");
      return;
    }

    try {
      setLoading(true);
      await sendPasswordReset(form.email);
      toast.success("Password reset link sent! Check your email.");
      setMode("login");
      setNotice("Password reset link sent to your email.");
    } catch (err) {
      setInlineError(err?.message || "Failed to send reset link.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="ngModal_overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Authentication modal"
      onClick={() => setOpen(false)}
    >
      <div className="ngModal_card" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="ngModal_close"
          onClick={() => setOpen(false)}
          aria-label="Close login modal"
        >
          <X size={20} />
        </button>

        <div className="ngModal_brand">
          <span className="ngModal_logoDot">N</span>
          <span>NexttGrains</span>
        </div>

        {mode !== "forgot" && (
          <>
            <div className="ngModal_modeTabs">
              <button
                type="button"
                className={mode === "login" ? "active" : ""}
                onClick={() => {
                  setMode("login");
                  setInlineError("");
                }}
              >
                Sign In
              </button>
              <button
                type="button"
                className={mode === "register" ? "active" : ""}
                onClick={() => {
                  setMode("register");
                  setInlineError("");
                }}
              >
                Sign Up
              </button>
            </div>

            <div className="ngModal_rolePills">
              <button
                type="button"
                className={role === "customer" ? "active" : ""}
                onClick={() => {
                  setRole("customer");
                  setInlineError("");
                }}
              >
                Customer
              </button>
              <button
                type="button"
                className={role === "vendor" ? "active" : ""}
                onClick={() => {
                  setRole("vendor");
                  setInlineError("");
                }}
              >
                Vendor / Seller
              </button>
            </div>
          </>
        )}

        {notice && <div className="ngModal_notice">{notice}</div>}

        {inlineError && (
          <div className="ngModal_error" role="alert">
            <AlertCircle size={16} />
            <span>{inlineError}</span>
          </div>
        )}

        {mode === "forgot" ? (
          <form onSubmit={handleForgotSubmit} className="ngModal_form" noValidate>
            <h2>Reset Password</h2>
            <p className="ngModal_sub">
              Enter your email and we&apos;ll send you a reset link.
            </p>
            <input
              name="email"
              type="email"
              placeholder="you@email.com"
              value={form.email}
              onChange={handleChange}
            />
            <button type="submit" className="ngModal_primaryBtn" disabled={loading}>
              {loading ? "Sending..." : "Send Reset Link"}
            </button>
            <button
              type="button"
              className="ngModal_linkBtn"
              onClick={() => {
                setMode("login");
                setInlineError("");
              }}
            >
              Back to Sign In
            </button>
          </form>
        ) : (
          <>
            <button
              type="button"
              className="ngModal_googleBtn"
              onClick={handleGoogle}
              disabled={googleLoading}
            >
              <FcGoogle size={20} />
              <span>
                {googleLoading
                  ? "Connecting Google..."
                  : `Continue with Google (${role === "vendor" ? "Vendor" : "Customer"})`}
              </span>
            </button>

            <div className="ngModal_divider">
              <span />
              <small>OR</small>
              <span />
            </div>

            <form
              onSubmit={mode === "login" ? handleLoginSubmit : handleRegisterSubmit}
              className="ngModal_form"
              noValidate
            >
              {mode === "register" && (
                <>
                  <input
                    name="name"
                    type="text"
                    placeholder="Full name"
                    value={form.name}
                    onChange={handleChange}
                  />
                  {role === "vendor" && (
                    <input
                      name="businessName"
                      type="text"
                      placeholder="Store / Business name (can fill later)"
                      value={form.businessName}
                      onChange={handleChange}
                    />
                  )}
                </>
              )}

              <input
                name="email"
                type="email"
                placeholder="you@email.com"
                value={form.email}
                onChange={handleChange}
              />

              {mode === "register" && (
                <input
                  name="phone"
                  type="tel"
                  placeholder="Phone number (10 digits, optional)"
                  value={form.phone}
                  onChange={handleChange}
                  maxLength={10}
                />
              )}

              <div className="ngModal_passwordWrap">
                <input
                  name="password"
                  type={showPassword ? "text" : "password"}
                  placeholder={mode === "register" ? "Create strong password" : "Password"}
                  value={form.password}
                  onChange={handleChange}
                />
                <button
                  type="button"
                  className="ngModal_eyeBtn"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>

              {mode === "login" && (
                <div className="ngModal_forgotRow">
                  <button
                    type="button"
                    className="ngModal_linkBtn"
                    onClick={() => {
                      setMode("forgot");
                      setInlineError("");
                    }}
                  >
                    Forgot password?
                  </button>
                </div>
              )}

              <button type="submit" className="ngModal_primaryBtn" disabled={loading}>
                <Mail size={16} />
                <span>
                  {loading
                    ? mode === "login"
                      ? "Signing In..."
                      : "Creating Account..."
                    : mode === "login"
                    ? `Sign in as ${role === "vendor" ? "Vendor" : "Customer"}`
                    : `Create ${role === "vendor" ? "Vendor" : "Customer"} Account`}
                </span>
              </button>
            </form>

            <button
              type="button"
              className="ngModal_phoneBtn"
              onClick={() =>
                toast.info(
                  "Phone OTP login will be enabled soon. Please use Email or Google."
                )
              }
            >
              <Phone size={15} />
              <span>Continue with Phone OTP</span>
              <span className="ngModal_soon">Soon</span>
            </button>
          </>
        )}
      </div>
    </div>
  );
}
