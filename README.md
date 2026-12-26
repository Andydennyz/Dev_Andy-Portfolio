<div align="center">

# 🚀 DEV ANDY PORTFOLIO

### Your Digital Identity. Your Projects. Your Software Ecosystem.

A modern, full-stack developer portfolio powered by React, TanStack Start, and Convex — combining dynamic content management, project showcasing, technical writing, and Android application distribution.

<br/>

![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![TanStack](https://img.shields.io/badge/TanStack-FF4154?style=for-the-badge&logo=reactquery&logoColor=white)
![Convex](https://img.shields.io/badge/Convex-EE342F?style=for-the-badge&logo=convex&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)

<br/>

**[🌐 Live Portfolio](https://dev-andy-portfolio.astrid-downloader.workers.dev) · [📦 Repository](https://github.com/Andydennyz/Dev_Andy-Portfolio)**

</div>

---

## ✨ About The Project

Dev Andy Portfolio is more than a traditional developer portfolio.

It is a dynamic digital platform designed to showcase software projects, manage professional content, publish technical articles, and distribute Android applications.

Everything is managed through a centralized administration interface backed by Convex.

---

## 🎯 Core Features

<table>
<tr>
<td width="50%" valign="top">

### 🌐 Dynamic Portfolio
- Professional profile
- Skills and technologies
- Project showcase
- Experience management
- Dynamic project pages
- Responsive interface

</td>
<td width="50%" valign="top">

### ⚙️ Content Management
- Authenticated administration
- Profile management
- Project creation and editing
- Experience and skills management
- Image uploads
- Instant content publishing

</td>
</tr>
<tr>
<td width="50%" valign="top">

### 📝 Technical Writing
- Article management
- Technical content publishing
- Dedicated writing section
- Dynamic content delivery

</td>
<td width="50%" valign="top">

### 📬 Contact & Inbox
- Visitor communication
- Contact functionality
- Incoming message management
- Centralized message handling

</td>
</tr>
<tr>
<td width="50%" valign="top">

### 📱 Android Distribution
- GitHub release integration
- Automatic APK importing
- Version management
- Release notes
- Manual APK uploads

</td>
<td width="50%" valign="top">

### 🔄 Update Management
- Dynamic update manifests
- Version code tracking
- Stable APK download URLs
- Release-aware distribution
- Android update compatibility

</td>
</tr>
</table>

---

## 📱 Android Application Distribution

One of the platform's standout features is its ability to distribute Android applications directly from the portfolio.

Instead of manually uploading every new build, supported projects can retrieve published APK releases from GitHub.

**Release workflow**

```text
GitHub Release
      │
      ▼
Fetch Latest Release
      │
      ▼
Import APK & Metadata
      │
      ▼
Publish Application
      │
      ▼
Generate Update Manifest
      │
      ▼
Android Update Detection
```

### Update API

```http
GET /api/updates/<project-slug>
```

Example:

```http
GET /api/updates/mediadock
```

### Stable Download Endpoint

```text
/downloads/mediadock/download.apk
```

The download URL remains stable across releases, while the published APK and update manifest reflect the latest release.

---

## 🏗️ Architecture

```mermaid
flowchart TD
    A["🌐 Visitors"] --> B["React 19 + TanStack Start"]
    B --> C["Public Portfolio"]
    B --> D["Administration"]
    D --> E["Hercules Authentication"]
    C --> F["Convex Backend"]
    D --> F
    F --> G["Portfolio Content"]
    F --> H["Projects & Articles"]
    F --> I["Messages"]
    H --> J["Software Distribution"]
    J --> K["GitHub Releases"]
    J --> L["APK Downloads"]
    J --> M["Android Update API"]
```

---

## 🛠️ Technology Stack

<div align="center">

| Category | Technologies |
|:---|:---|
| **Frontend** | React 19 · TypeScript · Vite |
| **Framework** | TanStack Start · TanStack Router |
| **State Management** | TanStack Query |
| **Styling** | Tailwind CSS · Base UI |
| **Backend** | Convex |
| **Authentication** | Hercules Auth · OIDC |
| **Visualization** | Three.js · React Three Fiber · Recharts |
| **Animation** | Motion |
| **Deployment** | Cloudflare Workers |
| **Containerization** | Docker · Docker Compose |
| **Web Server** | Nginx |
| **Testing** | Vitest · Testing Library |

</div>

---

## 📂 Project Structure

```text
Dev_Andy-Portfolio/
│
├── convex/                 # Backend functions & database
│
├── docker/                 # Docker server configuration
│
├── nginx/                  # Nginx configuration
│
├── public/                 # Static assets
│
├── src/
│   ├── components/         # Reusable UI components
│   │
│   ├── routes/
│   │   ├── api/            # API endpoints
│   │   ├── auth/           # Authentication routes
│   │   ├── downloads/      # Application downloads
│   │   ├── inbox/          # Message management
│   │   ├── manage/         # Administration
│   │   ├── projects/       # Project pages
│   │   └── writing/        # Technical articles
│   │
│   ├── router.tsx
│   └── server.ts
│
├── Dockerfile
├── compose.yaml
├── package.json
├── vite.config.ts
└── wrangler.jsonc
```

---

## ⚡ Getting Started

### Requirements

- Node.js
- npm
- Git
- Convex account
- Hercules Authentication configuration

### Installation

```bash
git clone https://github.com/Andydennyz/Dev_Andy-Portfolio.git

cd Dev_Andy-Portfolio

npm install
```

### Start Convex

```bash
npx convex dev
```

### Start Development Server

```bash
npm run dev
```

### Docker Deployment

```bash
docker compose --env-file .env.local --env-file .env up --build
```

---

## 🐳 Deployment

| Environment | Deployment |
|:---|:---|
| Local Development | Vite |
| Containerized Hosting | Docker + Nginx |
| Edge Deployment | Cloudflare Workers |

> **Note:** Cloudflare Pages does not run Docker containers. The project maintains a separate Cloudflare Worker deployment configuration.

---

## 🔐 Security

- Authenticated administration.
- Protected authentication sessions.
- Environment-based secrets.
- Secure OIDC integration.
- Private Android signing keys.
- Version and signing compatibility checks.

---

## 👨‍💻 Author

<div align="center">

### Andy Dennis

**Full-Stack Developer · Frontend Developer · Network Engineer**

Building software, exploring technology, and turning ideas into working systems.

[![GitHub](https://img.shields.io/badge/GitHub-Andydennyz-181717?style=for-the-badge&logo=github)](https://github.com/Andydennyz)

</div>

---

<div align="center">

### 💡 More Than A Portfolio.

**A centralized platform for showcasing, managing, publishing, and distributing software.**

⭐ If you find this project interesting, consider giving it a star!

</div>
