import { useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { FiArrowLeft, FiLink2 } from "react-icons/fi";
import styles from "../styles/Auth.module.css";
import { Context } from "../context/Context";
import { BACKEND_URL, parseJsonResponse } from "../config";
import PasswordInput from "./PasswordInput";
import ThemeToggle from "./ThemeToggle";

const Signup = () => {
  const navigate = useNavigate();
  const { setUser } = useContext(Context);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError(null);

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    if (!trimmedName || !trimmedEmail) {
      setError("Name and Email are required");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters long");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setLoading(true);
    fetch(`${BACKEND_URL}/user/signup`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify({
        name: trimmedName,
        email: trimmedEmail,
        password,
      }),
    })
      .then(parseJsonResponse)
      .then((data) => {
        if (data.success) {
          localStorage.setItem("isLogin", "true");
          localStorage.setItem("user", JSON.stringify(data.user));
          setUser(data.user);
          navigate("/");
        } else {
          setError(data.message || "Signup failed");
        }
      })
      .catch((err) => {
        console.error("Error:", err);
        setError(
          err instanceof TypeError
            ? `Unable to reach backend server at ${BACKEND_URL}. Please start the backend server.`
            : err.message
        );
      })
      .finally(() => {
        setLoading(false);
      });
  };

  return (
    <div className={styles.container}>
      <ThemeToggle floating />
      <div className={styles.card}>
        <div className={styles.header}>
          <button
            type="button"
            className={styles.brandBtn}
            onClick={() => navigate("/")}
          >
            <span className={styles.brandIcon}>
              <FiLink2 />
            </span>
            <span className={styles.brandText}>SortSortLink</span>
          </button>
          <h2>Create your account</h2>
          <p>Save your links and track clicks across sessions</p>
        </div>

        <form className={styles.form} onSubmit={handleSubmit}>
          <div className={styles.inputGroup}>
            <label htmlFor="name">Full Name</label>
            <input
              id="name"
              type="text"
              placeholder="Jane Doe"
              className={styles.input}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError(null);
              }}
              required
            />
          </div>

          <div className={styles.inputGroup}>
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              placeholder="you@example.com"
              className={styles.input}
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (error) setError(null);
              }}
              required
            />
          </div>

          <PasswordInput
            id="password"
            label="Password"
            placeholder="At least 6 characters"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (error) setError(null);
            }}
            required
            styles={styles}
          />

          <PasswordInput
            id="confirmPassword"
            label="Confirm Password"
            placeholder="Re-enter your password"
            value={confirmPassword}
            onChange={(e) => {
              setConfirmPassword(e.target.value);
              if (error) setError(null);
            }}
            required
            styles={styles}
            showLabel="Show confirm password"
            hideLabel="Hide confirm password"
          />

          {error && <p className={styles.error}>{error}</p>}

          <button type="submit" className={styles.submitBtn} disabled={loading}>
            {loading ? "Creating account..." : "Create Account"}
          </button>
        </form>

        <div className={styles.divider}>
          <span>or</span>
        </div>

        <div className={styles.footer}>
          <p>Already have an account?</p>
          <button
            type="button"
            className={styles.secondaryBtn}
            onClick={() => navigate("/login")}
          >
            Sign In
          </button>
          <button
            type="button"
            className={styles.homeBtn}
            onClick={() => navigate("/")}
          >
            <FiArrowLeft />
            <span>Back to Home</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Signup;
