"use client";

import { useRouter } from "next/navigation";
import Image from "next/image";
import { useState } from "react";
import styles from "./login.module.css";

function Clover({ className }) {
  const leaf =
    "M47 47C28 48 6 47 4 31C3 22 9 16 16 16C16 9 22 3 31 4C47 6 48 28 47 47Z";

  return (
    <svg className={className} viewBox="0 0 100 100" aria-hidden="true">
      <path d={leaf} fill="#1f8a50" />
      <path d={leaf} fill="#3fa46c" transform="translate(100 0) scale(-1 1)" />
      <path d={leaf} fill="#1f8a50" transform="translate(0 100) scale(1 -1)" />
      <path
        d={leaf}
        fill="#218b52"
        transform="translate(100 100) scale(-1 -1)"
      />
    </svg>
  );
}

const icon = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
};

export default function LoginPage() {
  const router = useRouter();

  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  async function handleLogin(event) {
    event.preventDefault();

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Login failed.");
        return;
      }

      router.push("/dashboard");
    } catch (error) {
      console.error("Login error:", error);
      alert("Unable to connect to the server.");
    }
  }

  return (
    <main className={styles.container}>
      <svg
        className={styles.topWave}
        viewBox="0 0 400 150"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path d="M0 0H390C300 75 140 100 0 150Z" fill="#e8f4ec" />
      </svg>

      <svg
        className={styles.bottomWave}
        viewBox="0 0 400 250"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="greenWave" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0" stopColor="#1f8a50" />
            <stop offset="1" stopColor="#8fd0a8" />
          </linearGradient>
        </defs>

        <path d="M0 250C90 130 240 50 400 0V250Z" fill="#e3f1e8" />
        <path
          d="M185 250C240 180 310 135 400 120V250Z"
          fill="url(#greenWave)"
        />
      </svg>

      <Clover className={styles.bigClover} />

      <div className={styles.brand}>
        <Image
          src="/clover-info.jpg"
          alt="Clover Infotech"
          width={150}
          height={75}
          priority
        />
      </div>

      <div className={styles.mainLayout}>
        <div className={styles.illustration}>
          <Image
            src="/login-illustration.png"
            alt="Workforce management illustration"
            width={330}
            height={330}
            priority
          />
        </div>

        <section className={styles.loginCard}>
          <div className={styles.logo}>
            <Image src="/clover.png" alt="Clover logo" width={70} height={70} />
            <div className={styles.divider} />
            <div className={styles.logoText}>
              Clover
              <br />
              <span>Bench</span> Tracker
            </div>
          </div>

          <div className={styles.heading}>
            <h1>Sign in to your account</h1>
            <p>Manage your workforce and bench operations.</p>
          </div>

          <form onSubmit={handleLogin}>
            <div className={styles.formGroup}>
              <label htmlFor="email">Email address</label>

              <div className={styles.inputWrapper}>
                <svg {...icon} className={styles.inputIcon}>
                  <rect x="3" y="5" width="18" height="14" rx="2" />
                  <path d="m3 7 9 6 9-6" />
                </svg>

                <input
                  id="email"
                  type="email"
                  placeholder="Enter your email"
                  autoComplete="username"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="password">Password</label>

              <div className={styles.inputWrapper}>
                <svg {...icon} className={styles.inputIcon}>
                  <rect x="5" y="10" width="14" height="11" rx="2" />
                  <path d="M8 10V7a4 4 0 0 1 8 0v3" />
                </svg>

                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />

                <button
                  type="button"
                  className={styles.showPassword}
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  <svg {...icon}>
                    <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z" />
                    <circle cx="12" cy="12" r="3" />
                    {!showPassword && <path d="M4 3l16 18" />}
                  </svg>
                </button>
              </div>
            </div>

            <div className={styles.formOptions}>
              <label className={styles.remember}>
                <input type="checkbox" />
                Remember me
              </label>

              <button type="button" className={styles.forgot}>
                Forgot password?
              </button>
            </div>

            <button type="submit" className={styles.loginButton}>
              Sign In
            </button>
          </form>

          <div className={styles.footer}>
            <div>
              <svg {...icon}>
                <path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6Z" />
                <path d="m9 12 2 2 4-4" />
              </svg>
              Authorized administrators only
            </div>

            <div>© 2026 Clover Bench Tracker</div>
          </div>
        </section>

        <div className={styles.tagline}>
          <p>
            Track. Manage. <span>Grow.</span>
          </p>

          <svg viewBox="0 0 110 18" aria-hidden="true">
            <path d="M2 16C30 2 70 0 108 6C70 5 32 7 2 16Z" fill="#1f8a50" />
          </svg>
        </div>
      </div>
    </main>
  );
}
