import { useState, useContext, useMemo } from "react";
import {
  FiAlertCircle,
  FiArrowRight,
  FiCheck,
  FiCopy,
  FiLink,
  FiMousePointer,
  FiTrendingUp,
  FiZap,
} from "react-icons/fi";
import { IoQrCodeOutline } from "react-icons/io5";
import styles from "../styles/shortner.module.css";
import { Context } from "../context/Context";
import { BACKEND_URL, parseJsonResponse } from "../config";
import QrCodeModal from "./QrCodeModal";

const Shortner = () => {
  const { allUrls, setAllUrls, setUser } = useContext(Context);
  const [inputUrl, setInputUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [copiedLatest, setCopiedLatest] = useState(false);
  const [latestQrUrl, setLatestQrUrl] = useState(null);

  const stats = useMemo(() => {
    const totalLinks = allUrls.length;
    const totalClicks = allUrls.reduce((sum, item) => sum + (item.clicks || 0), 0);
    const topClicks = allUrls.reduce(
      (max, item) => Math.max(max, item.clicks || 0),
      0
    );
    return { totalLinks, totalClicks, topClicks };
  }, [allUrls]);

  function handleSend(e) {
    e.preventDefault();
    setFeedback(null);
    setCopiedLatest(false);

    const trimmed = inputUrl.trim();
    if (!trimmed) {
      setFeedback({ type: "error", message: "Please paste a URL to shorten." });
      return;
    }

    setLoading(true);
    fetch(`${BACKEND_URL}/url/short`, {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ longUrls: trimmed }),
    })
      .then(async (res) => {
        const data = await parseJsonResponse(res);
        return { status: res.status, data };
      })
      .then(({ status, data }) => {
        if (data.success) {
          const newItem = {
            shortUrl: data.shortUrl,
            longUrl: data.longUrl,
            clicks: data.clicks ?? 0,
            isActive: data.isActive ?? true,
            createdAt: data.createdAt,
          };
          setAllUrls((prev) => [newItem, ...prev]);
          setInputUrl("");
          setFeedback({
            type: "success",
            message: "Short link created",
            shortUrl: `${window.location.origin}/${data.shortUrl}`,
            item: newItem,
          });
        } else if (
          status === 401 ||
          data.message === "Unauthorized - Invalid token"
        ) {
          localStorage.removeItem("isLogin");
          localStorage.removeItem("user");
          setUser(null);
          setAllUrls([]);
          setFeedback({
            type: "error",
            message: "Your session expired. Please sign in again.",
          });
        } else {
          setFeedback({
            type: "error",
            message: data.message || "Failed to create short URL.",
          });
        }
      })
      .catch((error) => {
        console.error("Error:", error);
        setFeedback({
          type: "error",
          message:
            error instanceof TypeError
              ? "Unable to reach the backend server."
              : error.message || "Error creating short URL.",
        });
      })
      .finally(() => {
        setLoading(false);
      });
  }

  const copyLatestUrl = async () => {
    if (!feedback?.shortUrl) return;
    try {
      await navigator.clipboard.writeText(feedback.shortUrl);
      setCopiedLatest(true);
      setTimeout(() => setCopiedLatest(false), 2000);
    } catch {
      // Clipboard API unavailable
    }
  };

  return (
    <section className={styles.shortner}>
      <div className={styles.badge}>
        <FiZap />
        <span>Fast, reliable link management</span>
      </div>

      <h1 className={styles.title}>
        Shorten long links,
        <span className={styles.titleAccent}> track every click.</span>
      </h1>

      <p className={styles.subtitle}>
        Turn unwieldy URLs into clean, shareable links in milliseconds and monitor
        engagement from one modern dashboard.
      </p>

      <form className={styles.inputContainer} onSubmit={handleSend}>
        <span className={styles.inputIcon}>
          <FiLink />
        </span>
        <input
          type="text"
          placeholder="Paste your long URL here (e.g. https://example.com/article)"
          value={inputUrl}
          onChange={(e) => {
            setInputUrl(e.target.value);
            if (feedback?.type === "error") setFeedback(null);
          }}
        />
        <button
          type="submit"
          className={styles.shortenBtn}
          disabled={loading}
        >
          <span>{loading ? "Shortening..." : "Shorten Link"}</span>
          {!loading && <FiArrowRight />}
        </button>
      </form>

      {feedback && (
        <div
          className={`${styles.feedbackBanner} ${
            feedback.type === "error" ? styles.feedbackError : styles.feedbackSuccess
          }`}
          role="status"
        >
          {feedback.type === "error" ? (
            <>
              <FiAlertCircle />
              <span>{feedback.message}</span>
            </>
          ) : (
            <>
              <div className={styles.feedbackText}>
                <FiCheck />
                <span>{feedback.message}:</span>
                <a
                  href={feedback.shortUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.feedbackLink}
                >
                  {feedback.shortUrl}
                </a>
              </div>
              <div className={styles.feedbackActions}>
                <button
                  type="button"
                  className={styles.copyChip}
                  onClick={() => setLatestQrUrl(feedback.item)}
                >
                  <IoQrCodeOutline />
                  <span>QR Code</span>
                </button>
                <button
                  type="button"
                  className={styles.copyChip}
                  onClick={copyLatestUrl}
                >
                  {copiedLatest ? <FiCheck /> : <FiCopy />}
                  <span>{copiedLatest ? "Copied" : "Copy"}</span>
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {latestQrUrl && (
        <QrCodeModal url={latestQrUrl} onClose={() => setLatestQrUrl(null)} />
      )}

      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <div className={styles.statHeader}>
            <span>Total Links</span>
            <FiLink className={styles.statIcon} />
          </div>
          <div className={styles.statValue}>{stats.totalLinks.toLocaleString()}</div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statHeader}>
            <span>Total Clicks</span>
            <FiMousePointer className={styles.statIcon} />
          </div>
          <div className={styles.statValue}>{stats.totalClicks.toLocaleString()}</div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statHeader}>
            <span>Top Link Clicks</span>
            <FiTrendingUp className={styles.statIcon} />
          </div>
          <div className={styles.statValue}>{stats.topClicks.toLocaleString()}</div>
        </div>
      </div>
    </section>
  );
};

export default Shortner;
