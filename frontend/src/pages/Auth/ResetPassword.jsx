import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FiEye, FiEyeOff } from "react-icons/fi";
import { toast } from "react-toastify";
import { updateSupabasePassword } from "../../services/supabaseAuth";
import SEO from "../../components/SEO/SEO";
import grain from "../../assets/grains.jpg";
import "./Auth.css";

export default function ResetPassword() {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleReset = async (e) => {
    e.preventDefault();
    setError("");

    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);
      await updateSupabasePassword(password);
      toast.success("Password updated! Please sign in.");
      navigate("/login", { replace: true });
    } catch (err) {
      const msg = err?.message || "Failed to update password.";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ngAuth_page">
      <SEO title="Reset Password" path="/reset-password" noIndex />
      <div className="ngAuth_left">
        <div className="ngAuth_logo">
          <div className="ngAuth_logoCircle">N</div>
          <h2>NexttGrains</h2>
        </div>
        <img src={grain} alt="Organic grains" />
        <div className="ngAuth_overlay">
          <h1>
            Set a new
            <br />
            password.
          </h1>
          <p>Keep your NexttGrains account secure with a strong password.</p>
        </div>
      </div>

      <div className="ngAuth_right">
        <form className="ngAuth_box" onSubmit={handleReset}>
          <h1>Reset password</h1>
          <p className="ngAuth_sub">Enter your new password below.</p>

          <div className="ngAuth_inputGroup">
            <label>New Password</label>
            <div className="ngAuth_passwordBox">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="At least 8 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <span onClick={() => setShowPassword(!showPassword)}>
                {showPassword ? <FiEyeOff /> : <FiEye />}
              </span>
            </div>
          </div>

          <div className="ngAuth_inputGroup">
            <label>Confirm Password</label>
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Re-enter new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
            {error && <p className="ngAuth_errorText">{error}</p>}
          </div>

          <button type="submit" className="ngAuth_btn" disabled={loading}>
            {loading ? "Updating..." : "Update Password"}
          </button>

          <div className="ngAuth_switchText">
            Remembered it? <Link to="/login">Back to Sign in</Link>
          </div>
        </form>
      </div>
    </div>
  );
}
