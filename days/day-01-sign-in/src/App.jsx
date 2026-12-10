import React, { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import googleLogo from "./assets/google-logo.png";
import eyeAsset from "./assets/visibility-eye.svg";

function SignupForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({ firstName: "", lastName: "", email: "", password: "" });
  const [message, setMessage] = useState("");

  const update = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
    setMessage("");
  };

  const submit = (event) => {
    event.preventDefault();
    if (!form.firstName.trim() || !form.lastName.trim() || !form.email.trim() || !form.password) {
      setMessage("Please complete all fields.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      setMessage("Please enter a valid email address.");
      return;
    }
    setMessage("Your form is ready. Connect an authentication service to create real accounts.");
  };

  return (
    <section className="form-card" aria-label="Create an account form">
      <button className="google-button" type="button" onClick={() => setMessage("Google sign-in needs OAuth configuration.")}>
        <img src={googleLogo} alt="" />
        <span>Sign in with Google</span>
      </button>

      <div className="or-divider"><span>or</span></div>

      <form onSubmit={submit} noValidate>
        <div className="name-row">
          <input aria-label="First Name" name="firstName" placeholder="First Name" value={form.firstName} onChange={update} autoComplete="given-name" />
          <input aria-label="Last Name" name="lastName" placeholder="Last Name" value={form.lastName} onChange={update} autoComplete="family-name" />
        </div>
        <input className="full-input" aria-label="Email" name="email" type="email" placeholder="Email" value={form.email} onChange={update} autoComplete="email" />
        <div className="password-wrap">
          <input aria-label="Password" name="password" type={showPassword ? "text" : "password"} placeholder="Password" value={form.password} onChange={update} autoComplete="new-password" />
          <button className="visibility-button" type="button" aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword((v) => !v)}>
            {showPassword ? <EyeOff size={18} /> : <img src={eyeAsset} alt="" />}
          </button>
        </div>
        <button className="create-button" type="submit">Create account</button>
        {message && <p className="form-message" role="status">{message}</p>}
      </form>

      <p className="legal-copy">
        Signing up for a Webflow account means you<br className="desktop-break" /> agree to the <a href="#privacy">Privacy Policy</a> and <a href="#terms">Terms of Service</a>.
      </p>
      <p className="login-copy">Have an account? <a href="#login">Log in here</a></p>
    </section>
  );
}

export default function App() {
  return (
    <main className="page-shell">
      <div className="artboard">
        <div className="coral-header">
          <div className="yellow-accent" />
          <div className="green-accent" />
          <h1>Create an<br />account</h1>
        </div>
        <SignupForm />
      </div>
    </main>
  );
}
