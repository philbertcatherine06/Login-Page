import { useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import axios from "axios";
import { asset } from "../asset.js";

const API = import.meta.env.VITE_API_URL || "";
const MIN_PASSWORD_LENGTH = 6;

function getPasswordError(password) {
  if (password === "") return "Password is required.";
  if (password.length < MIN_PASSWORD_LENGTH) {
    return `Password must contain at least ${MIN_PASSWORD_LENGTH} characters.`;
  }
  return "";
}

function getConfirmPasswordError(confirmPassword, password) {
  if (confirmPassword === "") return "Confirm password is required.";
  if (confirmPassword !== password) return "Passwords do not match!";
  return "";
}

function fieldClass(error, checked) {
  if (!checked) return "";
  return error ? "invalid" : "valid";
}

export default function ResetPassword() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = useMemo(() => searchParams.get("token") || "", [searchParams]);

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [checked, setChecked] = useState({});
  const [apiError, setApiError] = useState(
    token ? "" : "This reset link is missing or invalid."
  );
  const [success, setSuccess] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  function mark(field, message) {
    setChecked((current) => ({ ...current, [field]: true }));
    setErrors((current) => ({ ...current, [field]: message }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setApiError("");
    setSuccess("");

    const next = {
      password: getPasswordError(password),
      confirmPassword: getConfirmPasswordError(confirmPassword, password),
    };
    setErrors(next);
    setChecked({ password: true, confirmPassword: true });

    if (!token) {
      setApiError("This reset link is missing or invalid.");
      return;
    }
    if (next.password || next.confirmPassword) {
      return;
    }

    setIsSubmitting(true);

    try {
      const { data } = await axios.post(`${API}/api/reset-password`, {
        token,
        password,
        confirmPassword,
      });
      setSuccess(data.message || "Password updated.");
      window.setTimeout(() => navigate("/"), 900);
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

          <h1>Reset Password</h1>
          <p className="sub">Choose a new password for your account</p>

          <form onSubmit={handleSubmit} noValidate>
            <div className="field">
              <div className={`field-box ${fieldClass(errors.password, checked.password)}`}>
                <img className="icon" src={asset("images/lock.svg")} alt="" />
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="New password"
                  value={password}
                  onChange={(event) => {
                    const next = event.target.value;
                    setPassword(next);
                    mark("password", getPasswordError(next));
                    if (confirmPassword) {
                      mark("confirmPassword", getConfirmPasswordError(confirmPassword, next));
                    }
                  }}
                  onBlur={() => mark("password", getPasswordError(password))}
                  autoComplete="new-password"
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
              <p className="hint">{errors.password || ""}</p>
            </div>

            <div className="field">
              <div
                className={`field-box ${fieldClass(errors.confirmPassword, checked.confirmPassword)}`}
              >
                <img className="icon" src={asset("images/lock.svg")} alt="" />
                <input
                  type="password"
                  placeholder="Confirm new password"
                  value={confirmPassword}
                  onChange={(event) => {
                    setConfirmPassword(event.target.value);
                    mark(
                      "confirmPassword",
                      getConfirmPasswordError(event.target.value, password)
                    );
                  }}
                  onBlur={() =>
                    mark("confirmPassword", getConfirmPasswordError(confirmPassword, password))
                  }
                  autoComplete="new-password"
                />
              </div>
              <p className="hint">{errors.confirmPassword || ""}</p>
            </div>

            <button className="submit" type="submit" disabled={isSubmitting || !token}>
              {isSubmitting ? "Updating…" : "Update Password"}
            </button>
          </form>

          <p className="or">or</p>
          <p className="switch">
            Back to <Link to="/">Sign In</Link>
          </p>
        </section>
      </main>
    </div>
  );
}
