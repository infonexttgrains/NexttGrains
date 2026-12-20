import React, { useState, useEffect } from "react";
import "./Auth.css";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { FiMail, FiEye, FiEyeOff, FiPhone } from "react-icons/fi";
import { FcGoogle } from "react-icons/fc";
import { FaArrowRight } from "react-icons/fa";
import { toast } from "react-toastify";
import grain from "../../assets/grains.jpg";
import SEO from "../../components/SEO/SEO";
import { signInWithGoogle, signUpWithEmail } from "../../services/supabaseAuth";

function Register() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialRole = searchParams.get("role") === "vendor" ? "vendor" : "customer";

  const [role, setRole] = useState(initialRole);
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
    const { name, value } = e.target;
    if (name === "phone") {
      const phone = value.replace(/\D/g, "");
      if (phone.length <= 10) {
        setForm({ ...form, phone });
      }
      return;
    }
    setForm({ ...form, [name]: value });
  };

  const validate = () => {
    const err = {};
    if (form.name.trim().length < 3) {
      err.name = "Enter valid name (min 3 characters)";
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(form.email.trim())) {
      err.email = "Invalid Email";
    }
    if (form.phone && form.phone.length !== 10) {
      err.phone = "Phone must be 10 digits";
    }
    const passRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?#&]).{8,}$/;
    if (!passRegex.test(form.password)) {
      err.password =
        "Min 8 chars with uppercase, lowercase, number & special symbol";
    }

    setErrors(err);
    return Object.keys(err).length === 0;
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      setLoading(true);
      const result = await signUpWithEmail({ ...form, role });
      if (result.requiresEmailConfirmation) {
        toast.success(
          "Account created! Please check your email to verify, then sign in."
        );
        navigate(`/login?role=${role}`);
      } else {
        toast.success(
          role === "vendor"
            ? "Vendor account created! Complete your store details."
            : "Account created successfully!"
        );
        if (role === "vendor") {
          navigate("/vendor/profile?onboarding=1", { replace: true });
        } else {
          navigate("/account", { replace: true });
        }
      }
    } catch (err) {
      toast.error(err?.message || "Could not create account");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignup = async () => {
    try {
      setGoogleLoading(true);
      await signInWithGoogle(role);
    } catch (err) {
      toast.error(err?.message || "Google sign-up failed");
      setGoogleLoading(false);
    }
  };

  const handlePhonePlaceholder = () => {
    toast.info("Phone OTP sign-up will be enabled soon. Please use Email or Google.");
  };

  return (
    <div className="ngAuth_page">
      <SEO
        title={role === "vendor" ? "Vendor Sign Up" : "Customer Sign Up"}
        description="Create a NexttGrains customer or vendor account."
        path="/register"
        noIndex
      />

      {/* LEFT */}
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
                Partner with
                <br />
                NexttGrains.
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
              ? "Register your organic farm or mill store and start selling directly to customers."
              : "Sign up and enjoy fresh grains, exclusive offers and faster checkout."}
          </p>
        </div>
      </div>

      {/* RIGHT */}
      <div className="ngAuth_right">
        <form className="ngAuth_box" onSubmit={handleRegister}>
          <div className="ngAuth_roleTabs" role="tablist" aria-label="Sign up role">
            <button
              type="button"
              role="tab"
              aria-selected={role === "customer"}
              className={`ngAuth_roleTab ${role === "customer" ? "active" : ""}`}
              onClick={() => switchRole("customer")}
            >
              Sign up as Customer
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={role === "vendor"}
              className={`ngAuth_roleTab ${role === "vendor" ? "active" : ""}`}
              onClick={() => switchRole("vendor")}
            >
              Sign up as Vendor
            </button>
          </div>

          <h1>{role === "vendor" ? "Create Vendor Account" : "Create Customer Account"}</h1>
          <p className="ngAuth_sub">
            {role === "vendor"
              ? "Start with Google or Email—you can complete store details right after."
              : "Join thousands eating better grains."}
          </p>

          <button
            type="button"
            className="ngAuth_googleBtn"
            onClick={handleGoogleSignup}
            disabled={googleLoading}
          >
            <FcGoogle size={22} />
            {googleLoading
              ? "Connecting Google..."
              : `Continue with Google (${role === "vendor" ? "Vendor" : "Customer"})`}
          </button>

          <button
            type="button"
            className="ngAuth_phoneBtn"
            onClick={handlePhonePlaceholder}
          >
            <FiPhone size={18} />
            <span>Sign up with Phone OTP</span>
            <span className="ngAuth_soonBadge">Soon</span>
          </button>

          <div className="ngAuth_or">
            <hr />
            <span>OR</span>
            <hr />
          </div>

          <div className="ngAuth_inputGroup">
            <input
              name="name"
              type="text"
              placeholder="Full name"
              value={form.name}
              onChange={handleChange}
            />
            {errors.name && <p className="ngAuth_errorText">{errors.name}</p>}
          </div>

          {role === "vendor" && (
            <div className="ngAuth_inputGroup">
              <input
                name="businessName"
                type="text"
                placeholder="Store / Business name (can fill later)"
                value={form.businessName}
                onChange={handleChange}
              />
            </div>
          )}

          <div className="ngAuth_inputGroup">
            <input
              name="email"
              type="email"
              placeholder="you@email.com"
              value={form.email}
              onChange={handleChange}
            />
            {errors.email && <p className="ngAuth_errorText">{errors.email}</p>}
          </div>

          <div className="ngAuth_inputGroup">
            <input
              name="phone"
              type="tel"
              placeholder="Phone number (10 digits, optional)"
              value={form.phone}
              onChange={handleChange}
              maxLength={10}
            />
            {errors.phone && <p className="ngAuth_errorText">{errors.phone}</p>}
          </div>

          <div className="ngAuth_inputGroup">
            <div className="ngAuth_passwordBox">
              <input
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder="Password"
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

          <button
            type="submit"
            className="ngAuth_createBtn"
            disabled={loading}
          >
            <FiMail />
            {loading
              ? "Creating..."
              : role === "vendor"
              ? "Create Vendor Account"
              : "Create Customer Account"}
            <FaArrowRight />
          </button>

          <div className="ngAuth_switchText">
            Have an account?{" "}
            <Link to={`/login?role=${role}`}>
              {role === "vendor" ? "Sign in as Vendor" : "Sign in as Customer"}
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}

export default Register;
