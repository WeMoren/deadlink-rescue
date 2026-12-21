# DeadLink Rescue

**Find broken links before your visitors do.**

DeadLink Rescue is a full-stack website link monitoring tool that helps website owners and developers identify broken links, locate affected pages, and find practical suggestions for fixing them.

Broken links frustrate visitors, damage website credibility, and make important information inaccessible. Checking links manually across multiple pages is time-consuming. DeadLink Rescue automates this process.

## Live Application

- **Live website:** https://deadlink-rescue.vercel.app/
- **Backend API:** https://deadlink-rescue-api.vercel.app/
- **GitHub repository:** https://github.com/WeMoren/deadlink-rescue

## Features

- Crawls public websites, scanning up to 5 pages per request through the interface.
- Discovers and checks HTTP and HTTPS links.
- Identifies broken destinations and their HTTP response statuses.
- Shows the pages containing affected links.
- Provides actionable suggestions for resolving broken links.
- Exports scan reports as downloadable CSV files.
- Displays scan statistics and results in a responsive interface.
- Validates submitted URLs.
- Includes backend protections against private-network access and common SSRF risks.
- Checks discovered links in concurrent batches for improved performance.

## Technology Stack

### Frontend
- React
- JavaScript
- Vite
- Lucide React
- CSS

### Backend
- Node.js
- Express
- Axios
- Cheerio
- ipaddr.js
- DNS lookup and IP address validation

### Testing
- Node.js built-in test runner (`node:test`)
- Node.js assertion module (`node:assert/strict`)

### Deployment
- Vercel

## Project Structure

```text
deadlink-rescue/
├── client/
│   ├── public/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── index.css
│   ├── index.html
│   └── package.json
│
├── server/
│   ├── services/
│   │   ├── scanner.js
│   │   ├── linkChecker.js
│   │   └── safeRequest.js
│   ├── test/
│   │   ├── scanner.test.js
│   │   ├── linkChecker.test.js
│   │   └── safeRequest.test.js
│   ├── index.js
│   └── package.json
│
├── .gitignore
└── README.md
```

## Installation and Setup

Follow these steps to run DeadLink Rescue locally.

### Prerequisites

Make sure you have the following installed:

- [Node.js](https://nodejs.org/) (version 20 or later)
- npm (included with Node.js)
- [Git](https://git-scm.com/)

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

### 3. Configure the backend

The backend uses port `5000` by default.

You can optionally configure a different port using the `PORT` environment variable.

### 4. Start the backend server

From the `server` directory, run:

```bash
npm run dev
```

The backend will start at:

```text
http://localhost:5000
```

You can verify that it is running by visiting:

```text
http://localhost:5000/api/health
```

Keep this terminal running.

### 5. Install frontend dependencies

Open a second terminal and navigate to the project directory:

```bash
cd deadlink-rescue/client

npm install
```

### 6. Configure the frontend environment

Create a `.env` file inside the `client` directory:

```env
VITE_API_URL=http://localhost:5000
```

This tells the frontend where to find the backend API.

For production, set `VITE_API_URL` to your deployed backend URL before building the frontend.

### 7. Start the frontend

From the `client` directory, run:

```bash
npm run dev
```

Vite will provide a local development URL, usually:

```text
http://localhost:5173
```

Open that address in your browser to use DeadLink Rescue.

## Available Commands

### Frontend

Run these commands from the `client` directory.

| Command | Description |
|---|---|
| `npm run dev` | Starts the development server |
| `npm run build` | Creates a production build |
| `npm run preview` | Previews the production build |
| `npm run lint` | Runs ESLint checks |

### Backend

Run these commands from the `server` directory.

| Command | Description |
|---|---|
| `npm start` | Starts the production server |
| `npm run dev` | Starts the development server with Nodemon |
| `npm test` | Runs automated backend tests |

## API Documentation

The backend exposes the following endpoints.

### 1. Health Check

**GET** `/api/health`

Checks whether the backend API is running.

Example response:

```json
{
  "success": true,
  "message": "DeadLink Rescue API is running!"
}
```

### 2. Website Scan

**POST** `/api/scan`

Scans a submitted website and checks the links discovered across its pages.

Request body:

```json
{
  "url": "https://example.com",
  "pageLimit": 5
}
```

| Parameter | Description |
|---|---|
| `url` | Website URL to scan |
| `pageLimit` | Maximum number of pages to crawl (1–20; defaults to 5) |

The application interface currently submits a page limit of 5.

The scan response includes:

- Website origin.
- Number of successfully scanned pages.
- Total discovered links.
- Number of checked links.
- Number of broken links.
- Broken-link details and affected pages.
- Suggested actions for resolving broken links.

## How It Works

1. A user submits a website URL.
2. The backend validates the URL and checks that it does not resolve to a private or reserved network address.
3. The scanner retrieves the website's HTML.
4. Cheerio extracts links from the discovered pages.
5. Internal pages are added to the crawling queue, subject to the page limit.
6. Discovered HTTP and HTTPS links are checked in concurrent batches.
7. Broken links are identified and associated with the pages where they were found.
8. Results are returned to the frontend for display and CSV export.

## Security Considerations

DeadLink Rescue includes several protections designed to reduce Server-Side Request Forgery (SSRF) risks.

These include:

- Restricting requests to HTTP and HTTPS protocols.
- Rejecting URLs containing embedded credentials.
- Blocking localhost and private or reserved IP addresses.
- Resolving hostnames and validating their IP addresses.
- Pinning validated DNS addresses during outbound requests.
- Handling redirects manually and validating redirected destinations.
- Limiting redirects and applying request timeouts.

These measures reduce common SSRF risks but should not be considered a guarantee against every possible network-level attack.

## Testing

DeadLink Rescue uses Node.js's built-in test runner, so no additional testing framework is required.

From the `server` directory, run:

```bash
npm test
```

The automated tests cover:

- URL and network security validation.
- Link status checking and error handling.
- Website crawling and internal page discovery.
- Duplicate link handling.
- Page limit enforcement.
- External link handling.
- Broken-link identification and affected-page attribution.

## Deployment

DeadLink Rescue uses separate frontend and backend deployments.

- **Frontend:** Vercel project with the `client` directory as its root directory.
- **Backend:** Vercel project with the `server` directory as its root directory.

Configure the frontend environment variable:

```env
VITE_API_URL=https://deadlink-rescue-api.vercel.app
```

Make sure the frontend is rebuilt after changing its Vite environment variables.

## Project Attribution

**Built by:** Uwem Umoren

**Project:** DeadLink Rescue

**Developed as:** Codyza Quick Win Bounty Project

**Powered by Codyza**

---

DeadLink Rescue — Find broken links before your visitors do.
