import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { asset } from "../asset.js";

const API = import.meta.env.VITE_API_URL || "";
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 6;

function getLoginEmailError(email) {
  const value = email.trim();
  if (value === "") return "Email is required.";
  if (!EMAIL_PATTERN.test(value)) {
    return "Please enter a valid email, for example name@example.com.";
  }
  return "";
}

function getLoginPasswordError(password) {
  if (password === "") return "Password is required.";
  if (password.length < MIN_PASSWORD_LENGTH) {
    return `Password must contain at least ${MIN_PASSWORD_LENGTH} characters.`;
  }
  return "";
}

function fieldClass(error, checked) {
  if (!checked) return "";
  return error ? "invalid" : "valid";
}

export default function Login() {
  const navigate = useNavigate();
  const remembered = localStorage.getItem("dreamboardRememberEmail") || "";
  const [email, setEmail] = useState(remembered);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(Boolean(remembered));
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [emailChecked, setEmailChecked] = useState(false);
  const [passwordChecked, setPasswordChecked] = useState(false);
  const [apiError, setApiError] = useState("");
  const [success, setSuccess] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  function checkEmail(value = email) {
    setEmailChecked(true);
    setEmailError(getLoginEmailError(value));
  }

  function checkPassword(value = password) {
    setPasswordChecked(true);
    setPasswordError(getLoginPasswordError(value));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setApiError("");
    setSuccess("");

    const nextEmailError = getLoginEmailError(email);
    const nextPasswordError = getLoginPasswordError(password);
    setEmailChecked(true);
    setPasswordChecked(true);
    setEmailError(nextEmailError);
    setPasswordError(nextPasswordError);

    if (nextEmailError || nextPasswordError) {
      return;
    }

    setIsSubmitting(true);

    try {
      const { data } = await axios.post(`${API}/api/login`, {
        email: email.trim(),
        password,
      });

      if (remember) {
        localStorage.setItem("dreamboardRememberEmail", email.trim());
      } else {
        localStorage.removeItem("dreamboardRememberEmail");
      }

      sessionStorage.setItem("dreamboard-user", JSON.stringify(data.user));
      setSuccess(data.message || "Login successful! Redirecting...");
      window.setTimeout(() => navigate("/dashboard"), 800);
    } catch (error) {
      if (error.response?.data?.message) {
        setApiError(error.response.data.message);
      } else if (error.request) {
        setApiError("Could not reach the server. Check that the API is running.");
      } else {
        setApiError("Something went wrong. Please try again.");
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="auth-page">
      <main className="shell">
        <aside className="brand">
          <Link className="logo" to="/">
            <img src={asset("images/logo.png")} alt="DreamBoard" />
          </Link>
          <h2>Your personal space to stay productive and reach your goals.</h2>
          <div className="art">
            <img src={asset("images/login-banner.png")} alt="Sign in banner" />
          </div>
        </aside>

        <section className="form-side">
          {apiError ? <div className="banner error">⚠ {apiError}</div> : null}
          {success ? <div className="banner ok">✓ {success}</div> : null}

          <h1>Welcome Back!</h1>
          <p className="sub">Sign in to continue to your account</p>

          <form onSubmit={handleSubmit} noValidate>
            <div className="field">
              <div className={`field-box ${fieldClass(emailError, emailChecked)}`}>
                <img className="icon" src={asset("images/email.svg")} alt="" />
                <input
                  type="email"
                  placeholder="Email Address"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    checkEmail(event.target.value);
                  }}
                  onBlur={() => checkEmail()}
                  autoComplete="email"
                />
              </div>
              <p className="hint">{emailError}</p>
            </div>

            <div className="field">
              <div className={`field-box ${fieldClass(passwordError, passwordChecked)}`}>
                <img className="icon" src={asset("images/lock.svg")} alt="" />
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Password"
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value);
                    checkPassword(event.target.value);
                  }}
                  onBlur={() => checkPassword()}
                  autoComplete="current-password"
                />
                <button
                  className="eye"
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  <img
                    src={showPassword ? asset("images/eye-off.svg") : asset("images/eye.svg")}
                    alt=""
                  />
                </button>
              </div>
              <p className="hint">{passwordError}</p>
            </div>

            <div className="row">
              <label className="remember">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(event) => setRemember(event.target.checked)}
                />
                Remember me
              </label>
              <Link className="forgot" to="/forgot-password">
                Forgot password?
              </Link>
            </div>

            <button className="submit" type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Signing in…" : "Sign In"}
            </button>
          </form>

          <p className="or">or</p>
          <p className="switch">
            Don&apos;t have an account? <Link to="/signup">Create Account</Link>
          </p>
        </section>
      </main>
    </div>
  );
}
