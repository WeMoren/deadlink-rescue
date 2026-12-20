# DeadLink Rescue

**Find broken resources before users do.**

DeadLink Rescue is a website link-scanning tool that crawls a website, identifies broken links, shows the pages affected, suggests possible fixes, and exports scan results as a CSV report.

## Features

- **Website Crawling:** Scans internal pages within a configurable page limit.
- **Broken Link Detection:** Checks discovered HTTP and HTTPS links and identifies unsuccessful responses.
- **Affected Page Tracking:** Shows which scanned pages contain broken links.
- **Suggested Fixes:** Provides recommendations based on HTTP status codes and request errors.
- **CSV Export:** Downloads scan results for further analysis.
- **Security Validation:** Validates public URLs and applies safeguards against Server-Side Request Forgery (SSRF).

## Tech Stack

**Frontend**
- React
- Vite
- CSS
- Lucide React

**Backend**
- Node.js
- Express
- Axios
- Cheerio
- DNS
- ipaddr.js

## Project Structure

```text
deadlink-rescue/
├── client/          # React frontend
├── server/          # Express API and scanning services
├── test-site/       # Local test website
├── .gitignore
└── README.md
```

## Getting Started

### Requirements

- Node.js
- npm

### 1. Clone the repository

```bash
git clone https://github.com/WeMoren/deadlink-rescue.git
cd deadlink-rescue
```

### 2. Install backend dependencies

```bash
cd server
npm install
```

Start the backend:

```bash
npm start
```

The API runs on `http://127.0.0.1:5000` by default.

### 3. Install frontend dependencies

Open another terminal:

```bash
cd client
npm install
```

Create a `.env` file inside the `client` directory:

```env
VITE_API_URL=http://127.0.0.1:5000
```

Start the frontend:

```bash
npm run dev
```

Open the local URL provided by Vite.

## API Reference

### Health Check

`GET /api/health`

Checks whether the backend API is running.

### Scan Website

`POST /api/scan`

Request body:

```json
{
  "url": "https://example.com",
  "pageLimit": 5
}
```

- `url`: Website URL to scan.
- `pageLimit`: Maximum number of internal pages to crawl. The API allows a maximum of 20 pages.

The response includes the website, pages scanned, links discovered, checked links, broken-link count, affected pages, and suggested fixes.

## How It Works

1. The user submits a website URL.
2. The backend validates the URL.
3. The scanner crawls internal pages within the page limit.
4. Cheerio extracts links from each page.
5. Discovered links are checked for HTTP errors and request failures.
6. Broken links are associated with the pages where they were found.
7. Results are displayed in the frontend and can be exported as CSV.

## DNS and Security

The Domain Name System (DNS) translates domain names into IP addresses so applications can connect to the correct servers.

Scanning user-supplied URLs introduces a security risk known as **Server-Side Request Forgery (SSRF)**. An attacker could attempt to make a server send requests to private networks or internal services.

DeadLink Rescue includes safeguards designed to reduce this risk:

- Allows only HTTP and HTTPS URLs.
- Rejects URLs containing embedded credentials.
- Resolves hostnames and checks their IP addresses.
- Rejects private and reserved network addresses.
- Pins requests to validated IP addresses to reduce DNS rebinding risks.
- Handles redirects manually and validates each destination.
- Limits redirects and request timeouts.

These safeguards reduce SSRF exposure but should not be considered a substitute for a complete production security review.

## CSV Reports

Scan results can be exported as a CSV file containing link information, HTTP status, broken-link status, suggested fixes, and affected pages.

## Project Attribution

**Built by Uwem Umoren**

Developed as a Codyza Quick Win bounty project.

**Powered by Codyza.**

---

*DeadLink Rescue — Find broken resources before users do.*