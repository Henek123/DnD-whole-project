import React from "react";
import "./styles/LogInModal.css";
import Login from "./Login";
import Register from "./Register";
import { X } from "lucide-react";

export default function LogInModal(props) {
  const [singUp, setSingUp] = React.useState(false);
  function decideWhatToDisplay(signUp, userUID) {
    if (signUp && !userUID) {
      return (
        <>
          <Register
            auth={props.auth}
            setUserUID={props.setUserUID}
            setShowLogInModal={props.setShowLogInModal}
          />
          <div className="modal-switch">
            Already have an account?{" "}
            <button
              type="button"
              onClick={() => setSingUp((prevState) => !prevState)}
            >
              Log in
            </button>
          </div>
        </>
      );
    } else if (!userUID) {
      return (
        <>
          <Login
            auth={props.auth}
            setUserUID={props.setUserUID}
            setShowLogInModal={props.setShowLogInModal}
          />
          <div className="modal-switch">
            New here?{" "}
            <button
              type="button"
              onClick={() => setSingUp((prevState) => !prevState)}
            >
              Create account
            </button>
          </div>
        </>
      );
    } else {
      setTimeout(() => props.setShowLogInModal(false), 1000);
      return null;
    }
  }

  function handleChildElementClick(e) {
    e.stopPropagation();
  }

  return (
    <div className="login-container">
      <div className="dimmed" onClick={() => props.setShowLogInModal(false)}>
        <div
          className="modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="auth-modal-title"
          onClick={(e) => handleChildElementClick(e)}
        >
          <div className="modal-header">
            <div>
              <h1 id="auth-modal-title">
                {props.userUID
                  ? "You are logged in"
                  : singUp
                    ? "Create account"
                    : "Welcome back"}
              </h1>
              {!props.userUID && (
                <p>
                  {singUp
                    ? "Create an account to get started."
                    : "Log in to your account."}
                </p>
              )}
            </div>
            <button
              type="button"
              className="close-btn"
              aria-label="Close"
              onClick={() => props.setShowLogInModal(false)}
            >
              <X aria-hidden="true" />
            </button>
          </div>
          {decideWhatToDisplay(singUp, props.userUID)}
        </div>
      </div>
    </div>
  );
}
