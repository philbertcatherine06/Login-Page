import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { asset } from "../asset.js";

const API = import.meta.env.VITE_API_URL || "";
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function getEmailError(email) {
  const value = email.trim();
  if (value === "") return "Email is required.";
  if (!EMAIL_PATTERN.test(value)) {
    return "Please enter a valid email, for example name@example.com.";
  }
  return "";
}

function fieldClass(error, checked) {
  if (!checked) return "";
  return error ? "invalid" : "valid";
}

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  const [emailChecked, setEmailChecked] = useState(false);
  const [apiError, setApiError] = useState("");
  const [success, setSuccess] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  function checkEmail(value = email) {
    setEmailChecked(true);
    setEmailError(getEmailError(value));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setApiError("");
    setSuccess("");

    const nextEmailError = getEmailError(email);
    setEmailChecked(true);
    setEmailError(nextEmailError);
    if (nextEmailError) {
      return;
    }

    setIsSubmitting(true);

    try {
      const { data } = await axios.post(`${API}/api/forgot-password`, {
        email: email.trim(),
      });
      setSuccess(data.message || "Reset link created.");
      window.setTimeout(() => {
        navigate(`/reset-password?token=${encodeURIComponent(data.token)}`);
      }, 700);
    } catch (error) {
      setApiError(
        error.response?.data?.message ||
          (error.request
            ? "Could not reach the server. Check that the API is running."
            : "Something went wrong. Please try again.")
      );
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
            <img src={asset("images/login-banner.png")} alt="Reset password banner" />
          </div>
        </aside>

        <section className="form-side">
          {apiError ? <div className="banner error">⚠ {apiError}</div> : null}
          {success ? <div className="banner ok">✓ {success}</div> : null}

          <h1>Forgot Password</h1>
          <p className="sub">Enter your email and we will help you set a new password</p>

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

            <button className="submit" type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Checking…" : "Continue"}
            </button>
          </form>

          <p className="or">or</p>
          <p className="switch">
            Remembered your password? <Link to="/">Sign In</Link>
          </p>
        </section>
      </main>
    </div>
  );
}
