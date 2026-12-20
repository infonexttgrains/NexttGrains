import axios from "axios";
import { BACKEND_URL } from "../config/api";
import { supabase } from "../config/supabase";

const AUTH_INTENT_KEY = "ng_auth_intent";

export function setAuthIntent(role) {
  localStorage.setItem(AUTH_INTENT_KEY, role === "vendor" ? "vendor" : "customer");
}

export function getAuthIntent() {
  const val = localStorage.getItem(AUTH_INTENT_KEY);
  return val === "vendor" ? "vendor" : "customer";
}

export function clearAuthIntent() {
  localStorage.removeItem(AUTH_INTENT_KEY);
}

function persistRoleSession(data, role) {
  if (role === "vendor") {
    if (data?.token) localStorage.setItem("vendorToken", data.token);
    if (data?.user) localStorage.setItem("vendor", JSON.stringify(data.user));
  } else {
    if (data?.token) localStorage.setItem("token", data.token);
    if (data?.user) localStorage.setItem("user", JSON.stringify(data.user));
  }
  window.dispatchEvent(new Event("ng-auth-changed"));
}

export async function syncSupabaseSession(accessToken, extra = {}) {
  const role = extra.role === "vendor" ? "vendor" : "customer";
  const res = await axios.post(`${BACKEND_URL}/api/auth/supabase-sync`, {
    accessToken,
    ...extra,
    role,
  });

  persistRoleSession(res.data, role);
  return res.data;
}

export async function signInWithEmail(email, password, role = "customer") {
  const targetRole = role === "vendor" ? "vendor" : "customer";

  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  });

  if (!error && data?.session?.access_token) {
    return syncSupabaseSession(data.session.access_token, { role: targetRole });
  }

  // Fallback for existing MongoDB accounts
  const fallbackEndpoint =
    targetRole === "vendor"
      ? `${BACKEND_URL}/api/auth/vendor-login`
      : `${BACKEND_URL}/api/auth/login`;

  try {
    const legacyRes = await axios.post(fallbackEndpoint, {
      email: email.trim(),
      password,
    });
    if (legacyRes.data?.token) {
      persistRoleSession(legacyRes.data, targetRole);
      const u = legacyRes.data.user || {};
      const profileComplete =
        targetRole === "vendor"
          ? Boolean((u.businessName || u.vendorProfile?.storeName) && u.phone)
          : true;
      return { ...legacyRes.data, profileComplete };
    }
  } catch {
    // Throw primary error below
  }

  throw new Error(error?.message || "Invalid email or password");
}

export async function signUpWithEmail({
  name,
  email,
  phone,
  password,
  role = "customer",
  businessName = "",
}) {
  const targetRole = role === "vendor" ? "vendor" : "customer";
  setAuthIntent(targetRole);

  const { data, error } = await supabase.auth.signUp({
    email: email.trim(),
    password,
    options: {
      data: {
        full_name: name.trim(),
        name: name.trim(),
        phone: phone.trim(),
        role: targetRole,
        businessName: businessName.trim(),
      },
      emailRedirectTo: `${window.location.origin}/auth/callback`,
    },
  });

  if (error) {
    throw new Error(error.message);
  }

  if (data?.session?.access_token) {
    const synced = await syncSupabaseSession(data.session.access_token, {
      name: name.trim(),
      phone: phone.trim(),
      role: targetRole,
      businessName: businessName.trim(),
    });
    return { requiresEmailConfirmation: false, ...synced };
  }

  return { requiresEmailConfirmation: true };
}

export async function signInWithGoogle(role = "customer") {
  setAuthIntent(role);

  const { error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${window.location.origin}/auth/callback`,
    },
  });

  if (error) {
    throw new Error(error.message);
  }
}

export async function sendPasswordReset(email) {
  const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
    redirectTo: `${window.location.origin}/reset-password`,
  });
  if (error) {
    throw new Error(error.message);
  }
}

export async function updateSupabasePassword(newPassword) {
  const { error } = await supabase.auth.updateUser({ password: newPassword });
  if (error) {
    throw new Error(error.message);
  }
}

export async function signOutAll() {
  try {
    await supabase.auth.signOut();
  } catch {
    // Ignore Supabase signout error during local cleanup
  }
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  clearAuthIntent();
  window.dispatchEvent(new Event("ng-auth-changed"));
}
