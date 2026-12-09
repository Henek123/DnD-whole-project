import React from "react";
import { signInWithEmailAndPassword } from "firebase/auth";

export default function Login(props) {
  const [user, setUser] = React.useState({
    email: props.initialEmail,
    password: "",
  });

  function handleChange(event) {
    setUser((prevState) => ({
      ...prevState,
      [event.target.name]: event.target.value,
    }));
  }

  const [error, setError] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  async function handleLogin(event) {
    event.preventDefault();
    setError(false);
    setIsSubmitting(true);
    try {
      const userCredential = await signInWithEmailAndPassword(
        props.auth,
        user.email,
        user.password,
      );
      const firebaseUser = userCredential.user;
      props.setUserUID(firebaseUser.uid);
      props.setShowLogInModal(false);
    } catch {
      setError(true);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className="auth-form" onSubmit={handleLogin}>
      <label htmlFor="e-mail">Email</label>
      <input
        id="e-mail"
        type="email"
        name="email"
        required
        placeholder="you@example.com"
        autoComplete="email"
        onChange={handleChange}
        value={user.email}
      />
      <label htmlFor="password">Password</label>
      <input
        id="password"
        minLength="6"
        required
        type="password"
        name="password"
        placeholder="Enter your password"
        autoComplete="current-password"
        onChange={handleChange}
        value={user.password}
      />
      <button
        type="button"
        className="auth-link forgot-password"
        onClick={() => props.onForgotPassword(user.email)}
      >
        Forgot password?
      </button>
      {error && (
        <p className="error" role="alert">
          Couldn’t sign in. Check your email and password.
        </p>
      )}
      <button type="submit" className="auth-submit" disabled={isSubmitting}>
        {isSubmitting ? "Signing in…" : "Log In"}
      </button>
    </form>
  );
}
