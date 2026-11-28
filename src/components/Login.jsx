import { useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { FiArrowLeft, FiLink2 } from "react-icons/fi";
import styles from "../styles/Auth.module.css";
import { Context } from "../context/Context";
import { BACKEND_URL, parseJsonResponse } from "../config";
import PasswordInput from "./PasswordInput";
import ThemeToggle from "./ThemeToggle";

const Login = () => {
  const navigate = useNavigate();
  const { setUser } = useContext(Context);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    fetch(`${BACKEND_URL}/user/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify({ email: email.trim(), password }),
    })
      .then(parseJsonResponse)
      .then((data) => {
        if (data.success) {
          localStorage.setItem("isLogin", "true");
          localStorage.setItem("user", JSON.stringify(data.user));
          setUser(data.user);
          navigate("/");
        } else {
          setError(data.message || "Login failed");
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
          <h2>Welcome back</h2>
          <p>Sign in to manage your shortened links</p>
        </div>

        <form className={styles.form} onSubmit={handleSubmit}>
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
            placeholder="Enter your password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (error) setError(null);
            }}
            required
            styles={styles}
          />

          {error && <p className={styles.error}>{error}</p>}

          <button type="submit" className={styles.submitBtn} disabled={loading}>
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <div className={styles.divider}>
          <span>or</span>
        </div>

        <div className={styles.footer}>
          <p>Don&apos;t have an account?</p>
          <button
            type="button"
            className={styles.secondaryBtn}
            onClick={() => navigate("/signup")}
          >
            Create an account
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

export default Login;
