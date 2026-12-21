import { useState } from "react";
import "./App.css";

function App() {
  const [url, setUrl] = useState("");
  const [results, setResults] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

 const handleScan = async (e) => {
  e.preventDefault();

  setError("");
  setResults(null);

  let parsedUrl;

  try {
    parsedUrl = new URL(url.trim());
  } catch {
    setError("Please enter a valid website URL.");
    return;
  }

  if (!["http:", "https:"].includes(parsedUrl.protocol)) {
    setError("Only HTTP and HTTPS website URLs are allowed.");
    return;
  }

  if (parsedUrl.username || parsedUrl.password) {
    setError("URLs containing usernames or passwords are not allowed.");
    return;
  }

  setLoading(true);

  try {
    const response = await fetch(
      `${import.meta.env.VITE_API_URL || "http://127.0.0.1:5000"}/api/scan`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          url: parsedUrl.href,
          pageLimit: 5
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Scan failed.");
    }

    setResults(data.results);
  } catch (err) {
    setError(err.message || "Something went wrong. Please try again.");
  } finally {
    setLoading(false);
  }
};

  const downloadCSV = () => {
    if (!results) return;

    const headers = [
      "URL",
      "Status",
      "Broken",
      "Suggestion",
      "Affected Pages",
    ];

    const rows = results.links.map((link) => {
      const brokenLink = results.brokenLinks.find(
        (item) => item.url === link.url
      );

      return [
        link.url,
        link.status ?? "Unreachable",
        link.broken ? "Yes" : "No",
        link.suggestion || brokenLink?.suggestion || "",
        brokenLink?.affectedPages?.join("; ") || "",
      ];
    });

    const escapeCSV = (value) =>
      `"${String(value).replace(/"/g, '""')}"`;

    const csv = [headers, ...rows]
      .map((row) => row.map(escapeCSV).join(","))
      .join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const downloadUrl = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = downloadUrl;
    link.download = "deadlink-rescue-report.csv";
    link.click();

    URL.revokeObjectURL(downloadUrl);
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="DeadLink Rescue home">
          <span className="brand-icon">D</span>
          <span>DeadLink <strong>Rescue</strong></span>
        </a>

        <span className="topbar-label">
          <span className="live-dot" />
          WEBSITE HEALTH MONITOR
        </span>
      </header>

      <main className="main-content">
        <section className="hero-section">
          <div className="eyebrow">
            <span className="eyebrow-line" />
            WEBSITE LINK INTELLIGENCE
          </div>

          <h1>
            Find broken links
            <br />
            <span>before your visitors do.</span>
          </h1>

          <p className="hero-description">
            Scan your website, uncover broken destinations, and get
            actionable suggestions to keep every click working.
          </p>

          <form className="scan-form" onSubmit={handleScan}>
            <div className="url-field">
              <span className="url-prefix">↗</span>
              <input
                  type="url"
                  inputMode="url"
                  autoComplete="url"
                  placeholder="https://example.com"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  required
                  aria-label="Website URL to scan"
              />
            </div>

            <button type="submit" disabled={loading}>
              {loading ? (
                <>
                  <span className="spinner" />
                  Scanning...
                </>
              ) : (
                <>
                  Scan website <span>→</span>
                </>
              )}
            </button>
          </form>

          <div className={`scan-duration ${loading ? "is-scanning" : ""}`} role="status">
            <span>ⓘ</span>
            {loading
              ? "Your scan is in progress. This may take up to 2 minutes. Please keep this page open."
              : "Scanning may take up to 2 minutes, depending on the number of pages and links found, and the website's response speed."}
          </div>

          <div className="scan-note">
            <span>✓</span> Scans up to 5 pages per request
            <span className="note-divider">·</span>
            HTTP and HTTPS supported
          </div>
        </section>

        {error && (
          <div className="error-message" role="alert">
            <span className="error-icon">!</span>
            <div>
              <strong>We couldn't complete the scan</strong>
              <p>{error}</p>
            </div>
          </div>
        )}

        {results && (
          <section className="report-section">
            <div className="section-heading">
              <div>
                <div className="eyebrow">SCAN RESULTS</div>
                <h2>Your website report</h2>
                <p className="report-website">{results.website}</p>
              </div>

              <button className="download-button" onClick={downloadCSV}>
                <span>↓</span> Export CSV
              </button>
            </div>

            <div className="stats-grid">
              <article className="stat-card">
                <span className="stat-label">PAGES SCANNED</span>
                <strong>{results.pagesScanned}</strong>
                <span className="stat-foot">Website pages visited</span>
              </article>

              <article className="stat-card">
                <span className="stat-label">LINKS DISCOVERED</span>
                <strong>{results.totalLinks}</strong>
                <span className="stat-foot">Unique links found</span>
              </article>

              <article className="stat-card">
                <span className="stat-label">LINKS CHECKED</span>
                <strong>{results.checkedLinks}</strong>
                <span className="stat-foot">Destinations tested</span>
              </article>

              <article className="stat-card stat-card-alert">
                <span className="stat-label">BROKEN LINKS</span>
                <strong>{results.brokenCount}</strong>
                <span className="stat-foot">
                  {results.brokenCount === 0
                    ? "No broken links detected"
                    : "Need your attention"}
                </span>
              </article>
            </div>

            <div className="results-panel">
              <div className="results-panel-heading">
                <div>
                  <h3>Broken link details</h3>
                  <p>Review affected pages and suggested fixes.</p>
                </div>
                <span className="result-count">
                  {results.brokenCount} found
                </span>
              </div>

              {results.brokenLinks.length === 0 ? (
                <div className="empty-state">
                  <div className="success-icon">✓</div>
                  <h3>All clear. Nice work!</h3>
                  <p>
                    No broken links were detected in the pages scanned.
                  </p>
                </div>
              ) : (
                <div className="broken-list">
                  {results.brokenLinks.map((item) => (
                    <article className="broken-item" key={item.url}>
                      <div className="broken-item-top">
                        <span className="broken-indicator">!</span>
                        <span className="broken-url">{item.url}</span>
                        <span className="status-badge">
                          {item.status ?? "Unreachable"}
                        </span>
                      </div>

                      <div className="suggestion">
                        <strong>Suggested fix</strong>
                        <p>{item.suggestion}</p>
                      </div>

                      <div className="affected-pages">
                        <strong>Affected pages</strong>
                        <ul>
                          {item.affectedPages.map((page) => (
                            <li key={page}>{page}</li>
                          ))}
                        </ul>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        {!results && !error && !loading && (
          <section className="features-strip">
            <div className="feature-item">
              <span className="feature-icon">⌕</span>
              <div>
                <strong>Discover</strong>
                <p>Find links across your website.</p>
              </div>
            </div>

            <div className="feature-item">
              <span className="feature-icon">↗</span>
              <div>
                <strong>Detect</strong>
                <p>Identify unreachable destinations.</p>
              </div>
            </div>

            <div className="feature-item">
              <span className="feature-icon">↓</span>
              <div>
                <strong>Export</strong>
                <p>Take your findings with you.</p>
              </div>
            </div>
          </section>
        )}
      </main>

      <footer className="footer">
        <span>DeadLink Rescue <span className="footer-divider">·</span> Find broken links before users do.</span>
        <span className="powered-by">Powered by <strong>Codyza</strong></span>
      </footer>
    </div>
  );
}

export default App;
