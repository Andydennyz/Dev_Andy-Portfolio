# Dev Andy Portfolio

### A Full-Stack Developer Portfolio, Content Management System & Software Distribution Platform

Dev Andy Portfolio is a dynamic, full-stack developer portfolio and content management platform built to showcase software projects, professional experience, technical skills, and technical writing through a unified digital presence.

Beyond presenting portfolio content, the platform includes an authenticated administration system, a dynamic content backend, project management capabilities, an article publishing system, contact and inbox functionality, and an Android application distribution system.

It is designed to serve as both a professional portfolio and a centralized platform for managing and distributing software projects.

---

## Overview

Traditional developer portfolios are often static websites that require code changes whenever content needs updating.

Dev Andy Portfolio takes a different approach.

It separates portfolio content from application code, allowing authorized administrators to manage and publish information through a dedicated management interface without manually editing frontend components.

The platform uses Convex as its reactive backend, Hercules Authentication for identity management, and TanStack Start for its full-stack React application architecture.

It also extends beyond portfolio management by providing a release distribution workflow for Android applications.

## Core Features

### 1. Dynamic Portfolio

A content-driven portfolio that presents professional information and software development work.

Features include:

- Professional profile and biography.
- Technical skills and technology stack.
- Project showcase and project details.
- Professional experience.
- Dedicated project pages.
- Dynamic portfolio content.
- Responsive user interface.
- Search-engine-friendly routes and sitemap generation.

### 2. Content Management System

An authenticated administration interface accessible through `/manage`.

The management system allows the portfolio owner to maintain the website without directly modifying application source code.

Capabilities include:

- Secure administrator authentication.
- Initial portfolio content import.
- Profile and biography management.
- Project creation and editing.
- Experience management.
- Skills management.
- Project categories and visibility.
- Project image uploads.
- Structured project information.
- Immediate content publishing.

The initial import workflow transfers existing portfolio information into Convex, providing a centralized source of truth for subsequent content management.

### 3. Technical Writing & Articles

The platform includes a dedicated writing section backed by Convex.

It provides a foundation for publishing technical articles, sharing development knowledge, and maintaining written content alongside the portfolio.

### 4. Contact & Inbox

The platform includes contact and messaging functionality, with backend support for managing incoming messages.

This provides a communication channel between visitors and the portfolio owner.

### 5. Software Distribution & Android Releases

One of the platform's more specialized capabilities is its Android application distribution system.

Instead of treating software projects as simple portfolio entries, the platform can associate downloadable application releases with individual software projects.

#### GitHub Release Integration

For supported Android projects, the management interface can retrieve the latest published GitHub release and import its APK automatically.

The current MediaDock release workflow supports:

- GitHub release retrieval.
- APK asset importing.
- Version name extraction.
- Version code extraction.
- Release notes importing.
- Manual APK upload as a fallback.
- Version-aware release publishing.

The expected GitHub release format is:

- A version tag following `vX.Y.Z`.
- Exactly one APK release asset.
- Release notes containing `version code N`.

#### Android Update Manifest API
