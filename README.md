# Playwright Test Automation System (TAS)

A three-layer test automation framework for [Swag Labs](https://www.saucedemo.com/) built with Playwright and TypeScript.

## Architecture

```
Tests → DSL → Actions → Pages → Playwright
```

- **Tests**: Business-readable scenarios using DSL only
- **DSL**: Business-language interface (CustomerDSL, AdminDSL)
- **Actions**: Workflow coordination classes
- **Pages**: Page objects with selectors and atomic interactions

## Prerequisites

- Node.js 20.x or higher
- npm 9.x or higher

## Setup

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Install Playwright browsers:
   ```bash
   npx playwright install
   ```
4. Create environment file:
   ```bash
   cp .env.example .env
   ```
5. Update `.env` with your test credentials

## Usage

### Run all tests
```bash
npm test
```

### Run smoke tests only
```bash
npm run test:smoke
```

### Run tests with browser visible
```bash
npm run test:headed
```

### Debug tests
```bash
npm run test:debug
```

### Open Playwright UI mode
```bash
npm run test:ui
```

### View test report
```bash
npm run test:report
```

### TypeScript validation
```bash
npm run typecheck
```

## Project Structure

```
tas/
├── src/
│   ├── config/          # Environment configuration
│   ├── types/           # TypeScript type definitions
│   ├── pages/           # Page objects
│   │   ├── base/        # Base page class
│   │   ├── authentication/
│   │   ├── shopping/
│   │   └── checkout/
│   ├── actions/         # Action classes
│   ├── dsl/actors/      # DSL classes (Customer, Admin)
│   └── fixtures/        # Playwright fixtures
├── tests/e2e/           # Test specifications
│   ├── authentication/
│   ├── shopping/
│   └── checkout/
├── playwright.config.ts
├── tsconfig.json
└── package.json
```

## Tech Stack

- **Playwright** 1.48.0+ - Browser automation
- **TypeScript** 5.6.0+ - Type safety
- **Node.js** 20.x - Runtime
- **dotenv** 16.4.0+ - Environment configuration

## Contributing

1. Follow the layer architecture strictly
2. No reverse dependencies between layers
3. Keep selectors in Page objects only
4. Use business language in DSL layer
5. Assertions only in test files
