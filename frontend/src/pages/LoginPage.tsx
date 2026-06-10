import { KeyRound } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "../components/Button";
import { api, authStore } from "../lib/api";
import { signInWithGoogle } from "../lib/firebase";

export const LoginPage = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("admin@example.com");
  const [password, setPassword] = useState("ChangeMe123!");
  const [error, setError] = useState("");

  const login = async () => {
    setError("");
    try {
      const result = await api.login(email, password);
      authStore.token = result.token;
      navigate("/admin");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    }
  };

  const googleLogin = async () => {
    setError("");
    try {
      const credential = await signInWithGoogle();
      const firebaseIdToken = await credential.user.getIdToken();
      const result = await api.login(credential.user.email ?? email, "firebase-login", firebaseIdToken);
      authStore.token = result.token;
      navigate("/admin");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Firebase login failed");
    }
  };

  return (
    <main className="grid min-h-screen place-items-center bg-slate-100 p-4">
      <section className="w-full max-w-md rounded-lg border border-line bg-white p-6 shadow-sm">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-ink">Dynamic Vehicle QR Manager</h1>
          <p className="mt-1 text-sm text-slate-600">Admin access for vehicle records and QR stickers.</p>
        </div>
        {api.isDemoMode ? (
          <div className="mb-4 rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
            Demo mode is active. Use any email and an 8+ character password.
          </div>
        ) : null}
        <div className="grid gap-3">
          <input className="h-11 rounded-md border border-line px-3" value={email} onChange={(e) => setEmail(e.target.value)} />
          <input className="h-11 rounded-md border border-line px-3" type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
          {error ? <div className="rounded-md bg-red-50 p-3 text-sm text-alert">{error}</div> : null}
          <Button type="button" onClick={login} icon={<KeyRound size={17} />}>Login</Button>
          <Button type="button" variant="secondary" onClick={googleLogin}>Continue with Firebase Google</Button>
        </div>
      </section>
    </main>
  );
};
