"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { FiArrowRight, FiEye, FiEyeOff, FiLock, FiUser } from "react-icons/fi";

export function AdminLoginForm({ nextPath }: { nextPath: string }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);
  const [passwordVisible, setPasswordVisible] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let disposed = false;
    let context: { revert: () => void } | undefined;

    void import("gsap").then(({ gsap }) => {
      if (disposed) return;
      context = gsap.context(() => {
        gsap.fromTo(
          ".mc-login-reveal",
          { opacity: 0, y: 12 },
          {
            opacity: 1,
            y: 0,
            duration: 0.52,
            ease: "power3.out",
            stagger: 0.07,
          },
        );
      });
    });

    return () => {
      disposed = true;
      context?.revert();
    };
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;

    setError(null);
    setIsPending(true);

    try {
      const formData = new FormData(form);
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: formData.get("username"),
          password: formData.get("password"),
          remember: formData.get("remember") === "on",
        }),
      });
      const data = (await response.json().catch(() => null)) as {
        error?: string;
      } | null;

      if (!response.ok) {
        setError(data?.error ?? "Unable to enter the workspace. Try again.");
        return;
      }

      router.replace(nextPath);
      router.refresh();
    } catch {
      setError("Network error while signing in. Try again.");
    } finally {
      setIsPending(false);
    }
  }

  return (
    <form
      className="mc-login-form mc-login-reveal"
      onSubmit={handleSubmit}
      noValidate
    >
      <label className="mc-field" htmlFor="username">
        <span>Username</span>
        <div>
          <FiUser aria-hidden="true" />
          <input
            autoComplete="username"
            id="username"
            name="username"
            placeholder="Your administrator username"
            required
            spellCheck={false}
            type="text"
          />
        </div>
      </label>

      <label className="mc-field" htmlFor="password">
        <span>Password</span>
        <div>
          <FiLock aria-hidden="true" />
          <input
            autoComplete="current-password"
            id="password"
            minLength={8}
            name="password"
            placeholder="Your administrator password"
            required
            type={passwordVisible ? "text" : "password"}
          />
          <button
            aria-label={passwordVisible ? "Hide password" : "Show password"}
            onClick={() => setPasswordVisible((value) => !value)}
            type="button"
          >
            {passwordVisible ? <FiEyeOff /> : <FiEye />}
          </button>
        </div>
      </label>

      <label className="mc-remember">
        <input name="remember" type="checkbox" />
        <span>Remember this secure device</span>
      </label>

      {error ? (
        <p className="mc-login-error" role="alert">
          {error}
        </p>
      ) : null}

      <button className="mc-login-submit" disabled={isPending} type="submit">
        <span>{isPending ? "Verifying access…" : "Enter workspace"}</span>
        <FiArrowRight aria-hidden="true" />
      </button>
    </form>
  );
}
