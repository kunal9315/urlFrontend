import { useState, useContext, useMemo } from "react";
import { Link } from "react-router-dom";
import {
  FiAlertCircle,
  FiBarChart2,
  FiCheck,
  FiClock,
  FiCopy,
  FiExternalLink,
  FiGlobe,
  FiLink2,
  FiPower,
  FiSearch,
  FiShield,
  FiTrash2,
} from "react-icons/fi";
import { IoQrCodeOutline } from "react-icons/io5";
import styles from "../styles/UrlList.module.css";
import { Context } from "../context/Context";
import { BACKEND_URL, parseJsonResponse } from "../config";
import QrCodeModal from "./QrCodeModal";

function getDomainInfo(rawUrl) {
  try {
    const parsed = new URL(rawUrl);
    return {
      hostname: parsed.hostname.replace(/^www\./, ""),
      favicon: `https://www.google.com/s2/favicons?domain=${encodeURIComponent(
        parsed.hostname
      )}&sz=32`,
    };
  } catch {
    return { hostname: "", favicon: null };
  }
}

const UrlList = () => {
  const { allUrls, setAllUrls, user, setUser } = useContext(Context);
  const [searchQuery, setSearchQuery] = useState("");
  const [copiedCode, setCopiedCode] = useState(null);
  const [busyCodes, setBusyCodes] = useState({});
  const [actionError, setActionError] = useState(null);
  const [qrUrl, setQrUrl] = useState(null);

  const filteredUrls = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return allUrls;
    return allUrls.filter(
      (url) =>
        url.shortUrl?.toLowerCase().includes(q) ||
        url.longUrl?.toLowerCase().includes(q)
    );
  }, [allUrls, searchQuery]);

  const setCodeBusy = (code, isBusy) => {
    setBusyCodes((prev) => {
      if (isBusy) return { ...prev, [code]: true };
      const next = { ...prev };
      delete next[code];
      return next;
    });
  };

  const handleCopy = async (shortCode) => {
    const fullUrl = `${window.location.origin}/${shortCode}`;
    try {
      await navigator.clipboard.writeText(fullUrl);
      setCopiedCode(shortCode);
      setTimeout(() => {
        setCopiedCode((prev) => (prev === shortCode ? null : prev));
      }, 1800);
    } catch {
      // Clipboard API unavailable
    }
  };

  const handleToggleStatus = async (shortCode) => {
    setActionError(null);
    setCodeBusy(shortCode, true);

    try {
      const res = await fetch(
        `${BACKEND_URL}/url/${encodeURIComponent(shortCode)}/toggle`,
        {
          method: "PATCH",
          credentials: "include",
        }
      );
      const data = await parseJsonResponse(res);

      if (res.status === 401) {
        localStorage.removeItem("isLogin");
        localStorage.removeItem("user");
        setUser(null);
        setAllUrls([]);
        setActionError("Session expired. Please sign in again.");
        return;
      }

      if (!res.ok || !data.success) {
        setActionError(data.message || "Failed to update link status.");
        return;
      }

      setAllUrls((prev) =>
        prev.map((item) =>
          item.shortUrl === shortCode
            ? { ...item, isActive: data.isActive }
            : item
        )
      );
      setQrUrl((prev) =>
        prev && prev.shortUrl === shortCode
          ? { ...prev, isActive: data.isActive }
          : prev
      );
    } catch (err) {
      setActionError(
        err instanceof TypeError
          ? "Unable to reach the backend server."
          : err.message || "Failed to update link status."
      );
    } finally {
      setCodeBusy(shortCode, false);
    }
  };

  const handleDelete = async (shortCode) => {
    setActionError(null);
    setCodeBusy(shortCode, true);

    try {
      const res = await fetch(
        `${BACKEND_URL}/url/${encodeURIComponent(shortCode)}`,
        {
          method: "DELETE",
          credentials: "include",
        }
      );
      const data = await parseJsonResponse(res);

      if (res.status === 401) {
        localStorage.removeItem("isLogin");
        localStorage.removeItem("user");
        setUser(null);
        setAllUrls([]);
        setActionError("Session expired. Please sign in again.");
        return;
      }

      if (!res.ok || !data.success) {
        setActionError(data.message || "Failed to delete link.");
        return;
      }

      setAllUrls((prev) => prev.filter((item) => item.shortUrl !== shortCode));
      setQrUrl((prev) => (prev && prev.shortUrl === shortCode ? null : prev));
    } catch (err) {
      setActionError(
        err instanceof TypeError
          ? "Unable to reach the backend server."
          : err.message || "Failed to delete link."
      );
    } finally {
      setCodeBusy(shortCode, false);
    }
  };

  return (
    <>
      <div className={styles.urlTableContainer}>
        {!user && (
          <div className={styles.guestWarning}>
            <div className={styles.guestWarningText}>
              <FiShield className={styles.guestIcon} />
              <span>
                Guest mode: links created now won&apos;t be saved after reload.
              </span>
            </div>
            <div className={styles.guestLinks}>
              <Link to="/login" className={styles.guestLink}>
                Sign in
              </Link>
              <span className={styles.guestDivider}>or</span>
              <Link to="/signup" className={styles.guestLink}>
                Create account
              </Link>
            </div>
          </div>
        )}

        {actionError && (
          <div className={styles.actionError} role="alert">
            <FiAlertCircle />
            <span>{actionError}</span>
          </div>
        )}

        <div className={styles.cardWrapper}>
          <div className={styles.toolbar}>
            <div className={styles.searchBox}>
              <FiSearch className={styles.searchIcon} />
              <input
                type="text"
                placeholder="Search by short code or destination URL..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          <div className={styles.columnHeaders}>
            <span>Short Link</span>
            <span>Destination URL</span>
            <span className={styles.centerCol}>Clicks</span>
            <span className={styles.centerCol}>Status</span>
            <span className={styles.rightCol}>Created</span>
            <span className={styles.rightCol}>Actions</span>
          </div>

          {filteredUrls.length === 0 ? (
            <div className={styles.emptyState}>
              <div className={styles.emptyIcon}>
                <FiLink2 />
              </div>
              <h3>
                {allUrls.length === 0 ? "No shortened links yet" : "No matching links"}
              </h3>
              <p>
                {allUrls.length === 0
                  ? "Paste any long URL above and click Shorten Link to create your first link."
                  : "Try searching with a different keyword or short code."}
              </p>
            </div>
          ) : (
            <div className={styles.tableRows}>
              {filteredUrls.map((url) => {
                const { hostname, favicon } = getDomainInfo(url.longUrl);
                const shortDisplay = `${window.location.host}/${url.shortUrl}`;
                const isCopied = copiedCode === url.shortUrl;
                const isActive = url.isActive !== false;
                const isBusy = Boolean(busyCodes[url.shortUrl]);

                return (
                  <div
                    key={url.shortUrl}
                    className={`${styles.urlRow} ${!isActive ? styles.urlRowInactive : ""
                      }`}
                  >
                    {/* Short Link */}
                    <div className={styles.shortLinkColumn}>
                      <a
                        href={`/${url.shortUrl}`}
                        className={`${styles.shortLink} ${!isActive ? styles.shortLinkInactive : ""
                          }`}
                        target="_blank"
                        rel="noopener noreferrer"
                        title={
                          isActive
                            ? `${window.location.origin}/${url.shortUrl}`
                            : "This link is currently deactivated"
                        }
                      >
                        {shortDisplay}
                      </a>
                    </div>

                    {/* Destination URL */}
                    <div className={styles.originalLinkColumn}>
                      <span className={styles.faviconWrap}>
                        {favicon ? (
                          <img
                            src={favicon}
                            alt=""
                            width={16}
                            height={16}
                            onError={(e) => {
                              e.currentTarget.style.display = "none";
                            }}
                          />
                        ) : (
                          <FiGlobe />
                        )}
                      </span>
                      <a
                        href={url.longUrl}
                        className={styles.originalLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        title={url.longUrl}
                      >
                        {url.longUrl}
                      </a>
                      {hostname && (
                        <span className={styles.domainTag}>{hostname}</span>
                      )}
                    </div>

                    {/* Clicks */}
                    <div className={styles.clicksColumn}>
                      <span className={styles.clickPill}>
                        <FiBarChart2 />
                        <span>{(url.clicks ?? 0).toLocaleString()}</span>
                      </span>
                    </div>

                    {/* Activate / Deactivate Button */}
                    <div className={styles.statusColumn}>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleToggleStatus(url.shortUrl)}
                        className={`${styles.statusToggleBtn} ${isActive ? styles.statusActive : styles.statusInactive
                          }`}
                        title={
                          isActive
                            ? "Click to deactivate link"
                            : "Click to activate link"
                        }
                        aria-label={
                          isActive
                            ? `Deactivate ${url.shortUrl}`
                            : `Activate ${url.shortUrl}`
                        }
                      >
                        <FiPower className={styles.statusPowerIcon} />
                        <span>{isActive ? "Active" : "Inactive"}</span>
                      </button>
                    </div>

                    {/* Date */}
                    <div className={styles.dateColumn}>
                      <FiClock className={styles.dateIcon} />
                      <span>
                        {url.createdAt
                          ? new Date(url.createdAt).toLocaleDateString(undefined, {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })
                          : "-"}
                      </span>
                    </div>

                    {/* Actions */}
                    <div className={styles.actionsColumn}>
                      <button
                        type="button"
                        className={`${styles.iconBtn} ${isCopied ? styles.iconBtnCopied : ""
                          }`}
                        onClick={() => handleCopy(url.shortUrl)}
                        aria-label="Copy short URL"
                        title={isCopied ? "Copied!" : "Copy short URL"}
                      >
                        {isCopied ? <FiCheck /> : <FiCopy />}
                      </button>
                      <button
                        type="button"
                        className={styles.iconBtn}
                        onClick={() => setQrUrl(url)}
                        aria-label={`Show QR code for ${url.shortUrl}`}
                        title="Show QR code"
                      >
                        <IoQrCodeOutline />
                      </button>
                      <a
                        href={`/${url.shortUrl}`}
                        className={styles.iconBtn}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Open short URL"
                        title="Open short URL"
                      >
                        <FiExternalLink />
                      </a>
                      <button
                        type="button"
                        disabled={isBusy}
                        className={`${styles.iconBtn} ${styles.iconBtnDelete}`}
                        onClick={() => handleDelete(url.shortUrl)}
                        aria-label={`Delete ${url.shortUrl}`}
                        title="Delete link"
                      >
                        <FiTrash2 />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {qrUrl && <QrCodeModal url={qrUrl} onClose={() => setQrUrl(null)} />}
    </>
  );
};

export default UrlList;
