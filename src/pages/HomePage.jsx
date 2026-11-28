import { useContext } from "react";
import { FiAlertTriangle } from "react-icons/fi";
import Header from "../components/Header";
import Shortner from "../components/Shortner";
import UrlHeading from "../components/UrlHeading";
import UrlList from "../components/UrlList";
import { Context } from "../context/Context";
import "../App.css";

const HomePage = () => {
  const { online } = useContext(Context);

  return (
    <div className="pageContainer">
      <Header />
      <main className="mainContent">
        {!online && (
          <div className="offlineBanner" role="status">
            <FiAlertTriangle />
            <span>
              Connecting to backend server... Make sure the API server is running.
            </span>
          </div>
        )}
        <Shortner />
        <section>
          <UrlHeading />
          <UrlList />
        </section>
      </main>
      <footer className="footerNote">
        SortSortLink — Fast, minimal URL shortening &amp; click tracking.
      </footer>
    </div>
  );
};

export default HomePage;
