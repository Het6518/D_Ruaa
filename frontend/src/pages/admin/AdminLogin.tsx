import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAdminAuth } from "../../context/AdminAuthContext";

export function AdminLogin() {
  const { login } = useAdminAuth();
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const fields = new FormData(event.currentTarget);
    setBusy(true);
    setError("");
    try {
      await login(String(fields.get("email")), String(fields.get("password")));
      navigate("/admin");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Sign-in failed.");
    } finally { setBusy(false); }
  }

  return <main className="container-px section-y mx-auto max-w-lg">
    <form onSubmit={submit} className="panel grid gap-5 p-7">
      <h1 className="font-display text-5xl">Admin sign-in</h1>
      <label className="field-label">Email<input className="field" name="email" type="email" autoComplete="username" required /></label>
      <label className="field-label">Password<input className="field" name="password" type="password" autoComplete="current-password" required /></label>
      {error && <p className="text-clay" role="alert">{error}</p>}
      <button className="btn-dark" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
      <Link to="/" className="link-line justify-self-start text-sm">Back to storefront</Link>
    </form>
  </main>;
}
