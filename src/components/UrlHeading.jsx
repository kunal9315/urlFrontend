import { useContext } from "react";
import { Context } from "../context/Context";
import styles from "../styles/UrlHeading.module.css";

const UrlHeading = () => {
  const { allUrls, user } = useContext(Context);

  return (
    <div className={styles.headingBar}>
      <div>
        <h2 className={styles.headingTitle}>
          {user ? "Your Shortened Links" : "Session Links"}
        </h2>
        <p className={styles.headingSub}>
          Manage your active links, copy short URLs, and monitor total clicks.
        </p>
      </div>
      <span className={styles.countPill}>
        {allUrls.length} {allUrls.length === 1 ? "link" : "links"}
      </span>
    </div>
  );
};

export default UrlHeading;
