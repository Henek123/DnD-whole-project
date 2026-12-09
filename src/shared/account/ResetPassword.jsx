import React from "react";
import { sendPasswordResetEmail } from "firebase/auth";

export default function ResetPassword({ auth, initialEmail, onBack }) {
  const [email, setEmail] = React.useState(initialEmail);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [sent, setSent] = React.useState(false);
  const [error, setError] = React.useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setSent(false);
    setError(false);
    setIsSubmitting(true);
    try {
      await sendPasswordResetEmail(auth, email.trim());
      setSent(true);
    } catch {
      setError(true);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className="auth-form" onSubmit={handleSubmit}>
      <label htmlFor="reset-email">Email</label>
      <input
        id="reset-email"
        type="email"
        name="email"
        required
        autoComplete="email"
        placeholder="you@example.com"
        value={email}
        disabled={isSubmitting}
        onChange={(event) => {
          setEmail(event.target.value);
          setSent(false);
          setError(false);
        }}
      />
      {sent && (
        <p className="auth-status-message" role="status">
          If an account exists for this email, you’ll receive a password reset
          link.
        </p>
      )}
      {error && (
        <p className="error" role="alert">
          Couldn’t send the reset email. Check your email and try again.
        </p>
      )}
      <button type="submit" className="auth-submit" disabled={isSubmitting}>
        {isSubmitting ? "Sending…" : "Send reset link"}
      </button>
      <button
        type="button"
        className="auth-link reset-back"
        disabled={isSubmitting}
        onClick={() => onBack(email)}
      >
        Back to log in
      </button>
    </form>
  );
}
