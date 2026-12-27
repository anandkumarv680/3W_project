import { useEffect, useRef, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { resendOtp, verifyOtp } from "../services/authService";
import { PENDING_EMAIL_STORAGE_KEY } from "../services/api";
import { ApiError } from "../types";
import "./Auth.css";

const OTP_LENGTH = 6;

const EXPIRY_SECONDS = 600;

interface LocationState {
  email?: string;
}

export function VerifyOTP() {
  const location = useLocation();
  const navigate = useNavigate();
  const email =
    (location.state as LocationState | null)?.email ??
    sessionStorage.getItem(PENDING_EMAIL_STORAGE_KEY) ??
    localStorage.getItem(PENDING_EMAIL_STORAGE_KEY) ??
    "";

  const [digits, setDigits] = useState<string[]>(Array(OTP_LENGTH).fill(""));
  const [serverError, setServerError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(EXPIRY_SECONDS);
  const [isResending, setIsResending] = useState(false);
  const inputsRef = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    inputsRef.current[0]?.focus();
  }, []);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = setInterval(
      () => setSecondsLeft((s) => Math.max(0, s - 1)),
      1000,
    );
    return () => clearInterval(timer);
  }, [secondsLeft]);

  const code = digits.join("");

  const handleChange = (
    index: number,
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    const raw = event.target.value.replace(/\D/g, "");
    if (!raw) {
      setDigits((prev) => prev.map((d, i) => (i === index ? "" : d)));
      return;
    }
    setDigits((prev) => {
      const next = [...prev];
      raw.split("").forEach((char, offset) => {
        if (index + offset < OTP_LENGTH) next[index + offset] = char;
      });
      return next;
    });
    const target = Math.min(index + raw.length, OTP_LENGTH - 1);
    inputsRef.current[target]?.focus();
  };

  const handleKeyDown = (index: number, key: string) => {
    if (key === "Backspace" && !digits[index] && index > 0) {
      inputsRef.current[index - 1]?.focus();
    }
    if (key === "ArrowLeft" && index > 0) inputsRef.current[index - 1]?.focus();
    if (key === "ArrowRight" && index < OTP_LENGTH - 1)
      inputsRef.current[index + 1]?.focus();
  };

  const handlePaste = (event: React.ClipboardEvent) => {
    event.preventDefault();
    const pasted = event.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, OTP_LENGTH);
    if (!pasted) return;
    setDigits((prev) => {
      const next = [...prev];
      pasted.split("").forEach((char, i) => (next[i] = char));
      return next;
    });
    inputsRef.current[Math.min(pasted.length, OTP_LENGTH - 1)]?.focus();
  };

  const handleVerify = async (event: FormEvent) => {
    event.preventDefault();
    setServerError(null);
    setSuccessMessage(null);

    if (code.length < OTP_LENGTH) {
      setServerError("Please enter all six digits.");
      return;
    }
    if (!email) {
      setServerError("Missing signup email. Please sign up again.");
      return;
    }

    setIsVerifying(true);
    try {
      await verifyOtp(email, code);
      setSuccessMessage("Your account is verified. Redirecting to login...");
      setTimeout(() => navigate("/login", { replace: true }), 1400);
    } catch (error) {
      setServerError(
        error instanceof ApiError
          ? error.message
          : "Invalid or expired code. Please try again.",
      );
    } finally {
      setIsVerifying(false);
    }
  };

  const handleResend = async () => {
    setServerError(null);
    if (!email) {
      setServerError("Missing signup email. Please sign up again.");
      return;
    }
    setIsResending(true);
    try {
      const expiresIn = await resendOtp(email);
      setSecondsLeft(expiresIn || EXPIRY_SECONDS);
      setSuccessMessage("A new code is on its way to your email.");
      setDigits(Array(OTP_LENGTH).fill(""));
      inputsRef.current[0]?.focus();
    } catch (error) {
      setServerError(
        error instanceof ApiError
          ? error.message
          : "Could not resend the code. Please try again.",
      );
    } finally {
      setIsResending(false);
    }
  };

  const minutes = Math.floor(secondsLeft / 60);
  const seconds = secondsLeft % 60;
  const expired = secondsLeft === 0;

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-brand">
          <span className="auth-logo">T</span>
        </div>
        <h1 className="auth-title">Verify your email</h1>
        <p className="auth-subtitle">
          {email ? (
            <>We sent a 6-digit code to {email}</>
          ) : (
            <>Enter the 6-digit code sent to your email</>
          )}
        </p>

        {serverError && <div className="alert alert-error">{serverError}</div>}
        {successMessage && (
          <div className="alert alert-success">{successMessage}</div>
        )}

        <form onSubmit={handleVerify} noValidate>
          <div className="otp-row" onPaste={handlePaste}>
            {digits.map((digit, index) => (
              <input
                key={index}
                ref={(el) => {
                  inputsRef.current[index] = el;
                }}
                className="otp-input"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={OTP_LENGTH}
                value={digit}
                onChange={(e) => handleChange(index, e)}
                onKeyDown={(e) => handleKeyDown(index, e.key)}
                aria-label={`Digit ${index + 1}`}
              />
            ))}
          </div>

          <p className="otp-expiry">
            {expired ? (
              <strong>Your code has expired. Resend a new one below.</strong>
            ) : (
              <>
                Code expires in{" "}
                <strong>{`${minutes}:${String(seconds).padStart(2, "0")}`}</strong>
              </>
            )}
          </p>

          <button
            type="submit"
            className="btn btn-primary auth-submit"
            disabled={isVerifying}
          >
            {isVerifying ? <span className="spinner" /> : "Verify OTP"}
          </button>
        </form>

        <p className="otp-resend">
          Didn&apos;t get the code?{" "}
          <button type="button" onClick={handleResend} disabled={isResending}>
            {isResending ? "Sending..." : "Resend OTP"}
          </button>
        </p>

        <p className="auth-switch">
          <Link to="/signup">Back to signup</Link>
        </p>
      </div>
    </div>
  );
}
