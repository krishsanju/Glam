# GlamDash Monorepo

This repository is a monorepo containing the source code for the GlamDash project.

## Description

GlamDash is an on-demand mobile application that connects users with nearby makeup artists for immediate service at their location.

This repository contains the following applications:

- `apps/glamdash-api`: The backend service for the GlamDash application, built with [NestJS](https://nestjs.com/).
- `apps/glamdash-user-app`: The customer-facing mobile application, built with React Native.
- `apps/glamdash-artist-app`: The artist-facing mobile application, built with React Native.

## Getting Started

### Prerequisites

- Node.js
- npm or yarn

### Installation

Clone the repository and install dependencies from the root directory:

```bash
$ git clone <repository-url>
$ cd glam
$ npm install
```

This will install dependencies for all applications in the monorepo.

## Running the Apps

### API (`glamdash-api`)

To run the backend API in development mode:

```bash
# From the root directory
$ npm run start:dev --workspace=glamdash-api
```

### User App (`glamdash-user-app`)

To run the mobile application (requires a configured mobile development environment):

```bash
# From the root directory
# For Android
$ npm run android --workspace=glamdash-user-app

# For iOS
$ npm run ios --workspace=glamdash-user-app
```

### Artist App (`glamdash-artist-app`)

To run the mobile application (requires a configured mobile development environment):

```bash
# From the root directory
# For Android
$ npm run android --workspace=glamdash-artist-app

# For iOS
$ npm run ios --workspace=glamdash-artist-app
```

## License

This project is UNLICENSED.