import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { LovableMark } from "@lovable.dev/cloud-auth-js/react";
import { pageHead } from "@/lib/catalog";
import { toast } from "sonner";
export const Route = createFileRoute("/auth")({
  head: () =>
    pageHead(
      "Shop Management Sign In",
      "Secure sign-in for authorized furniture showroom administrators.",
    ),
  component: AuthPage,
});
function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"login" | "signup" | "reset" | "password">("login");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const recovery = window.location.hash.includes("type=recovery");
    if (recovery) {
      setMode("password");
      return;
    }
    void supabase.auth.getUser().then(({ data }) => {
      if (data.user) void navigate({ to: "/admin" });
    });
  }, [navigate]);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    const fd = new FormData(e.currentTarget);
    const email = String(fd.get("email") ?? "");
    const password = String(fd.get("password") ?? "");
    try {
      if (mode === "reset") {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/auth`,
        });
        if (error) throw error;
        toast.success("Check your email for the password reset link.");
        return;
      }
      if (mode === "password") {
        const { error } = await supabase.auth.updateUser({ password });
        if (error) throw error;
        toast.success("Password updated.");
        void navigate({ to: "/admin" });
        return;
      }
      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: `${window.location.origin}/auth` },
        });
        if (error) throw error;
        toast.success("Check your email to confirm your account. Admin access requires approval.");
        return;
      }
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      void navigate({ to: "/admin" });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Sign-in failed. Please try again.");
    } finally {
      setBusy(false);
    }
  }
  async function social(provider: "google" | "lovable") {
    const result = await lovable.auth.signInWithOAuth(provider, {
      redirect_uri: `${window.location.origin}/auth`,
    });
    if (result.error) {
      toast.error(result.error.message);
      return;
    }
    if (!result.redirected) void navigate({ to: "/admin" });
  }
  return (
    <div className="wrap">
      <div className="auth-panel">
        <div className="eyebrow mb-4">Shop management</div>
        <h1>
          {mode === "signup"
            ? "Create an account"
            : mode === "reset"
              ? "Reset your password"
              : mode === "password"
                ? "Choose a new password"
                : "Welcome back."}
        </h1>
        <form onSubmit={submit}>
          {mode !== "password" && (
            <label>
              Email address
              <input name="email" type="email" required maxLength={255} />
            </label>
          )}
          {mode !== "reset" && (
            <label>
              Password
              <input name="password" type="password" required minLength={8} maxLength={128} />
            </label>
          )}
          <Button size="lg" disabled={busy}>
            {busy
              ? "Please wait…"
              : mode === "signup"
                ? "Create account"
                : mode === "reset"
                  ? "Send reset link"
                  : mode === "password"
                    ? "Update password"
                    : "Sign in"}
          </Button>
        </form>
        {(mode === "login" || mode === "signup") && (
          <div className="auth-providers">
            <Button variant="outline" size="lg" onClick={() => social("google")}>
              <svg aria-hidden="true" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
                />
              </svg>
              Continue with Google
            </Button>
            <Button variant="outline" size="lg" onClick={() => social("lovable")}>
              <LovableMark />
              Continue with Lovable
            </Button>
          </div>
        )}
        <div className="flex flex-wrap gap-3 mt-5">
          <Button
            variant="link"
            size="sm"
            onClick={() => setMode(mode === "signup" ? "login" : "signup")}
          >
            {mode === "signup" ? "Already have an account?" : "Create account"}
          </Button>
          <Button
            variant="link"
            size="sm"
            onClick={() => setMode(mode === "reset" ? "login" : "reset")}
          >
            {mode === "reset" ? "Back to sign in" : "Forgot password?"}
          </Button>
        </div>
        <p className="inspiration-note">Only approved administrators can manage the showroom.</p>
      </div>
    </div>
  );
}
