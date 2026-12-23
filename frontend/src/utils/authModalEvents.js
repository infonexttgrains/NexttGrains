export function openAuthModal({
  mode = "login",
  role = "customer",
  notice = "",
} = {}) {
  window.dispatchEvent(
    new CustomEvent("ng-open-auth", {
      detail: { mode, role, notice },
    })
  );
}
