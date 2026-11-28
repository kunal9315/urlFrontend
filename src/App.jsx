import { useEffect, useState } from "react";
import {
  Routes,
  Route,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";
import { FiAlertCircle, FiArrowLeft, FiLink2 } from "react-icons/fi";
import "./App.css";
import authStyles from "./styles/Auth.module.css";
import HomePage from "./pages/HomePage";
import Login from "./components/Login.jsx";
import Signup from "./components/Signup.jsx";
import ContextProvider from "./context/ContextProvider";
import { BACKEND_URL, parseJsonResponse } from "./config";

function ShortUrlRedirect({ code: propCode }) {
  const { code: paramCode } = useParams();
  const navigate = useNavigate();
  const code = propCode || paramCode;
  const [error, setError] = useState("");

  useEffect(() => {
    if (!code) return;

    fetch(`${BACKEND_URL}/url/${encodeURIComponent(code)}`, {
      method: "GET",
      credentials: "include",
    })
      .then(parseJsonResponse)
      .then((data) => {
        if (data.longUrl && /^https?:\/\//i.test(data.longUrl)) {
          window.location.href = data.longUrl;
        } else {
          setError(data.message || data.error || "Short URL not found");
        }
      })
      .catch(() => {
        setError("Invalid or unreachable short URL");
      });
  }, [code]);

  return (
    <div className={authStyles.container}>
      <div className={authStyles.card} style={{ textAlign: "center" }}>
        <div className={authStyles.brandBtn}>
          <span className={authStyles.brandIcon}>
            {error ? <FiAlertCircle /> : <FiLink2 />}
          </span>
          <span className={authStyles.brandText}>SortSortLink</span>
        </div>

        {error ? (
          <>
            <div className={authStyles.header}>
              <h2>Link unavailable</h2>
              <p>{error}</p>
            </div>
            <button
              type="button"
              className={authStyles.submitBtn}
              style={{ width: "100%", display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "8px" }}
              onClick={() => navigate("/")}
            >
              <FiArrowLeft />
              <span>Back to Home</span>
            </button>
          </>
        ) : (
          <div className={authStyles.header} style={{ marginBottom: 0 }}>
            <h2>Redirecting...</h2>
            <p>Taking you to your destination URL.</p>
          </div>
        )}
      </div>
    </div>
  );
}

function App() {
  const [searchParams] = useSearchParams();
  const queryCode = searchParams.get("code");

  return (
    <ContextProvider>
      <Routes>
        <Route
          path="/"
          element={
            queryCode ? <ShortUrlRedirect code={queryCode} /> : <HomePage />
          }
        />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/:code" element={<ShortUrlRedirect />} />
      </Routes>
    </ContextProvider>
  );
}

export default App;
