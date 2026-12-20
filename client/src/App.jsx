
import { useState } from "react";

function App() {
  const [url, setUrl] = useState("");
  const [results, setResults] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleScan = async (e) => {
    e.preventDefault();
    setLoading(true);
    setResults(null);
    setError("");

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL || "http://127.0.0.1:5000"}/api/scan`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ url, pageLimit: 5 }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Scan failed.");
      }

      setResults(data.results);
    } catch (err) {
      setError(err.message);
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

    const csv = [
      headers,
      ...rows,
    ]
      .map((row) => row.map(escapeCSV).join(","))
      .join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const link = document.createElement("a");
    const downloadUrl = URL.createObjectURL(blob);

    link.href = downloadUrl;
    link.download = "deadlink-rescue-report.csv";
    link.click();

    URL.revokeObjectURL(downloadUrl);
  };

  return (
    <main>
      <h1>DeadLink Rescue</h1>
      <p>Find broken links before your visitors do.</p>

      <form onSubmit={handleScan}>
        <input
          type="url"
          placeholder="https://example.com"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          required
        />

        <button type="submit" disabled={loading}>
          {loading ? "Scanning..." : "Scan Website"}
        </button>
      </form>

      {error && <p role="alert">{error}</p>}

      {results && (
        <section>
          <h2>Scan Report</h2>

          <p>Website: {results.website}</p>
          <p>Pages scanned: {results.pagesScanned}</p>
          <p>Total links: {results.totalLinks}</p>
          <p>Broken links: {results.brokenCount}</p>

          <button onClick={downloadCSV}>
            Download CSV Report
          </button>

          <h3>Broken Links</h3>

          {results.brokenLinks.length === 0 ? (
            <p>No broken links found.</p>
          ) : (
            results.brokenLinks.map((item) => (
              <article key={item.url}>
                <p><strong>URL:</strong> {item.url}</p>
                <p><strong>Status:</strong> {item.status ?? "Unreachable"}</p>
                <p><strong>Suggestion:</strong> {item.suggestion}</p>
                <p><strong>Affected pages:</strong></p>
                <ul>
                  {item.affectedPages.map((page) => (
                    <li key={page}>{page}</li>
                  ))}
                </ul>
              </article>
            ))
          )}
        </section>
      )}
    </main>
  );
}

export default App;
