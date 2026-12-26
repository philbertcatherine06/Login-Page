import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { asset } from "../asset.js";

const API = import.meta.env.VITE_API_URL || "";
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 6;

function getNameError(name) {
  if (name.trim() === "") return "Name is required. Please enter your name.";
  return "";
}

function getEmailError(email) {
  const value = email.trim();
  if (value === "") return "Email is required.";
  if (!EMAIL_PATTERN.test(value)) {
    return "Please enter a valid email, for example name@example.com.";
  }
  return "";
}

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

function getTermsError(terms) {
  if (!terms) return "Please agree to the Terms and Privacy Policy.";
  return "";
}

function fieldClass(error, checked) {
  if (!checked) return "";
  return error ? "invalid" : "valid";
}

export default function Signup() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [terms, setTerms] = useState(false);
  const [errors, setErrors] = useState({});
  const [checked, setChecked] = useState({});
  const [apiError, setApiError] = useState("");
  const [success, setSuccess] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  function mark(field, message) {
    setChecked((current) => ({ ...current, [field]: true }));
    setErrors((current) => ({ ...current, [field]: message }));
  }

  function validateAll() {
    const next = {
      name: getNameError(name),
      email: getEmailError(email),
      password: getPasswordError(password),
      confirmPassword: getConfirmPasswordError(confirmPassword, password),
      terms: getTermsError(terms),
    };
    setErrors(next);
    setChecked({
      name: true,
      email: true,
      password: true,
      confirmPassword: true,
      terms: true,
    });
    return Object.values(next).every((message) => message === "");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setApiError("");
    setSuccess("");

    if (!validateAll()) {
      return;
    }

    setIsSubmitting(true);

    try {
      const { data } = await axios.post(`${API}/api/signup`, {
        name: name.trim(),
        email: email.trim(),
        password,
        confirmPassword,
        terms,
      });
      setSuccess(data.message || "Account created successfully!");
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
            <img src={asset("images/Signup-banner.png")} alt="Create account banner" />
          </div>
        </aside>

        <section className="form-side">
          {apiError ? <div className="banner error">⚠ {apiError}</div> : null}
          {success ? <div className="banner ok">✓ {success}</div> : null}

          <h1>Create Account</h1>
          <p className="sub">Sign up to start planning your goals</p>

          <form onSubmit={handleSubmit} noValidate>
            <div className="field">
              <div className={`field-box ${fieldClass(errors.name, checked.name)}`}>
                <img className="icon" src={asset("images/user.svg")} alt="" />
                <input
                  placeholder="Full name"
                  value={name}
                  onChange={(event) => {
                    setName(event.target.value);
                    mark("name", getNameError(event.target.value));
                  }}
                  onBlur={() => mark("name", getNameError(name))}
                />
              </div>
              <p className="hint">{errors.name || ""}</p>
            </div>

            <div className="field">
              <div className={`field-box ${fieldClass(errors.email, checked.email)}`}>
                <img className="icon" src={asset("images/email.svg")} alt="" />
                <input
                  type="email"
                  placeholder="Email Address"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    mark("email", getEmailError(event.target.value));
                  }}
                  onBlur={() => mark("email", getEmailError(email))}
                />
              </div>
              <p className="hint">{errors.email || ""}</p>
            </div>

            <div className="field">
              <div className={`field-box ${fieldClass(errors.password, checked.password)}`}>
                <img className="icon" src={asset("images/lock.svg")} alt="" />
                <input
                  type="password"
                  placeholder="Password"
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
                />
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
                  placeholder="Confirm password"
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
                />
              </div>
              <p className="hint">{errors.confirmPassword || ""}</p>
            </div>

            <label className="terms">
              <input
                type="checkbox"
                checked={terms}
                onChange={(event) => {
                  setTerms(event.target.checked);
                  mark("terms", getTermsError(event.target.checked));
                }}
              />
              <span>I agree to the Terms and Privacy Policy</span>
            </label>
            <p className="hint">{errors.terms || ""}</p>

            <button className="submit" type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Creating…" : "Create Account"}
            </button>
          </form>

          <p className="or">or</p>
          <p className="switch">
            Already have an account? <Link to="/">Sign In</Link>
          </p>
        </section>
      </main>
    </div>
  );
}
