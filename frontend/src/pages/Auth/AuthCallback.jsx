import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { supabase } from "../../config/supabase";
import {
  clearAuthIntent,
  getAuthIntent,
  syncSupabaseSession,
} from "../../services/supabaseAuth";
import SEO from "../../components/SEO/SEO";
import "./Auth.css";

export default function AuthCallback() {
  const navigate = useNavigate();
  const [status, setStatus] = useState("Completing sign-in...");

  useEffect(() => {
    let active = true;

    const completeAuth = async () => {
      const intentRole = getAuthIntent();
      try {
        const { data, error } = await supabase.auth.getSession();
        if (error) throw error;

        const accessToken = data?.session?.access_token;
        if (!accessToken) {
          if (active) {
            setStatus("Session not found. Redirecting to login...");
            setTimeout(
              () => navigate(`/login?role=${intentRole}`, { replace: true }),
              1200
            );
          }
          return;
        }

        const synced = await syncSupabaseSession(accessToken, {
          role: intentRole,
        });
        clearAuthIntent();

        if (active) {
          toast.success(
            intentRole === "vendor"
              ? "Vendor signed in successfully!"
              : "Signed in successfully!"
          );
          if (intentRole === "vendor") {
            navigate(
              synced.profileComplete
                ? "/vendor/dashboard"
                : "/vendor/profile?onboarding=1",
              { replace: true }
            );
          } else {
            navigate("/account", { replace: true });
          }
        }
      } catch (err) {
        console.error(err);
        if (active) {
          toast.error(err?.message || "Authentication failed");
          navigate(`/login?role=${intentRole}`, { replace: true });
        }
      }
    };

    completeAuth();
    return () => {
      active = false;
    };
  }, [navigate]);

  return (
    <div className="ngAuth_callbackPage">
      <SEO title="Signing In" path="/auth/callback" noIndex />
      <div className="ngAuth_callbackCard">
        <div className="ngAuth_logoCircle">N</div>
        <h2>NexttGrains</h2>
        <p>{status}</p>
      </div>
    </div>
  );
}
