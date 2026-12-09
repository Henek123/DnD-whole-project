import React from "react";
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import {
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
} from "firebase/auth";
import LogInModal from "./LogInModal";

vi.mock("firebase/auth", () => ({
  signInWithEmailAndPassword: vi.fn(),
  createUserWithEmailAndPassword: vi.fn(),
  sendPasswordResetEmail: vi.fn(),
}));

function renderModal(overrides = {}) {
  const props = {
    auth: {},
    userUID: false,
    setUserUID: vi.fn(),
    setShowLogInModal: vi.fn(),
    ...overrides,
  };
  return { props, ...render(<LogInModal {...props} />) };
}

beforeEach(() => {
  vi.clearAllMocks();
});

test("switches between login and registration and focuses the email field", () => {
  renderModal();
  expect(
    screen.getByRole("dialog", { name: "Welcome back" }),
  ).toBeInTheDocument();
  expect(screen.getByLabelText("Email")).toHaveFocus();
  fireEvent.click(screen.getByRole("button", { name: "Create account" }));
  expect(
    screen.getByRole("dialog", { name: "Create account" }),
  ).toBeInTheDocument();
  expect(screen.getByLabelText("Email")).toHaveFocus();
  expect(screen.getByLabelText("Confirm password")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Log in" }));
  expect(
    screen.getByRole("dialog", { name: "Welcome back" }),
  ).toBeInTheDocument();
});

test("reports login errors and closes after a successful login", async () => {
  signInWithEmailAndPassword
    .mockRejectedValueOnce(new Error("Invalid credentials"))
    .mockResolvedValueOnce({ user: { uid: "user-1" } });
  const { props } = renderModal();
  fireEvent.change(screen.getByLabelText("Email"), {
    target: { value: "test@example.com" },
  });
  fireEvent.change(screen.getByLabelText("Password"), {
    target: { value: "password" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Log In" }));
  expect(await screen.findByRole("alert")).toHaveTextContent(
    "Couldn’t sign in",
  );
  fireEvent.click(screen.getByRole("button", { name: "Log In" }));
  await waitFor(() =>
    expect(props.setShowLogInModal).toHaveBeenCalledWith(false),
  );
  expect(signInWithEmailAndPassword).toHaveBeenCalledWith(
    props.auth,
    "test@example.com",
    "password",
  );
  expect(props.setUserUID).toHaveBeenCalledWith("user-1");
});

test("validates matching passwords before registering", async () => {
  createUserWithEmailAndPassword.mockResolvedValue({ user: { uid: "user-2" } });
  const { props } = renderModal();
  fireEvent.click(screen.getByRole("button", { name: "Create account" }));
  fireEvent.change(screen.getByLabelText("Email"), {
    target: { value: "test@example.com" },
  });
  fireEvent.change(screen.getByLabelText("Password"), {
    target: { value: "password" },
  });
  fireEvent.change(screen.getByLabelText("Confirm password"), {
    target: { value: "different" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Sign Up" }));
  expect(screen.getByRole("alert")).toHaveTextContent(
    "Passwords do not match.",
  );
  expect(screen.getByLabelText("Confirm password")).toHaveAttribute(
    "aria-invalid",
    "true",
  );
  expect(createUserWithEmailAndPassword).not.toHaveBeenCalled();

  fireEvent.change(screen.getByLabelText("Confirm password"), {
    target: { value: "password" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Sign Up" }));
  await waitFor(() =>
    expect(props.setShowLogInModal).toHaveBeenCalledWith(false),
  );
  expect(createUserWithEmailAndPassword).toHaveBeenCalledWith(
    props.auth,
    "test@example.com",
    "password",
  );
  expect(props.setUserUID).toHaveBeenCalledWith("user-2");
});

test("closes on Escape and restores body scrolling and focus", () => {
  const originalOverflow = document.body.style.overflow;
  document.body.style.overflow = "scroll";
  const trigger = document.createElement("button");
  document.body.appendChild(trigger);
  trigger.focus();
  try {
    const { props, unmount } = renderModal();
    expect(document.body.style.overflow).toBe("hidden");
    fireEvent.keyDown(window, { key: "Escape" });
    expect(props.setShowLogInModal).toHaveBeenCalledWith(false);
    unmount();
    expect(document.body.style.overflow).toBe("scroll");
    expect(trigger).toHaveFocus();
  } finally {
    trigger.remove();
    document.body.style.overflow = originalOverflow;
  }
});

test("sends a reset link and returns to login with the entered email", async () => {
  let resolveRequest;
  sendPasswordResetEmail.mockReturnValue(
    new Promise((resolve) => {
      resolveRequest = resolve;
    }),
  );
  const { props } = renderModal();
  fireEvent.change(screen.getByLabelText("Email"), {
    target: { value: "test@example.com" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Forgot password?" }));
  expect(
    screen.getByRole("dialog", { name: "Reset password" }),
  ).toBeInTheDocument();
  const email = screen.getByLabelText("Email");
  expect(email).toHaveValue("test@example.com");
  expect(email).toHaveFocus();

  fireEvent.click(screen.getByRole("button", { name: "Send reset link" }));
  expect(sendPasswordResetEmail).toHaveBeenCalledWith(
    props.auth,
    "test@example.com",
  );
  expect(screen.getByRole("button", { name: "Sending…" })).toBeDisabled();
  expect(screen.getByRole("button", { name: "Back to log in" })).toBeDisabled();
  expect(email).toBeDisabled();
  await act(async () => resolveRequest());
  expect(screen.getByRole("status")).toHaveTextContent("If an account exists");
  expect(props.setShowLogInModal).not.toHaveBeenCalled();

  fireEvent.change(email, { target: { value: "other@example.com" } });
  expect(screen.queryByRole("status")).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Back to log in" }));
  expect(
    screen.getByRole("dialog", { name: "Welcome back" }),
  ).toBeInTheDocument();
  expect(screen.getByLabelText("Email")).toHaveValue("other@example.com");
});

test("requires a valid email and reports reset failures before allowing a retry", async () => {
  sendPasswordResetEmail
    .mockRejectedValueOnce(new Error("Network failed"))
    .mockResolvedValueOnce();
  renderModal();
  fireEvent.click(screen.getByRole("button", { name: "Forgot password?" }));
  expect(sendPasswordResetEmail).not.toHaveBeenCalled();
  expect(screen.getByLabelText("Email")).toBeInvalid();
  fireEvent.change(screen.getByLabelText("Email"), {
    target: { value: "not-an-email" },
  });
  expect(screen.getByLabelText("Email")).toBeInvalid();

  fireEvent.change(screen.getByLabelText("Email"), {
    target: { value: "test@example.com" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Send reset link" }));
  expect(await screen.findByRole("alert")).toHaveTextContent(
    "Couldn’t send the reset email",
  );
  expect(screen.queryByRole("status")).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Send reset link" }));
  expect(await screen.findByRole("status")).toHaveTextContent(
    "If an account exists",
  );
  expect(sendPasswordResetEmail).toHaveBeenCalledTimes(2);
});
