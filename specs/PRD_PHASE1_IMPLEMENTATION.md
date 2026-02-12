# Product Requirements Document - Phase 1 PoC Implementation

**Version**: 1.0  
**Date**: February 10, 2026  
**Target**: GitHub Copilot Auto Mode Implementation  
**Project**: Playwright Test Automation Solution - Three-Layer Architecture

---

## Document Purpose

This PRD provides detailed, iteration-based specifications for implementing a Proof of Concept (PoC) Phase 1 test automation framework using Playwright and TypeScript. Each iteration is designed to be complete and independently verifiable, with clear dependencies and smart progressive development.

---

## Table of Contents

1. [Project Overview](#project-overview)
2. [Architecture Summary](#architecture-summary)
3. [Technology Stack](#technology-stack)
4. [Iteration-Based Implementation](#iteration-based-implementation)
   - [Iteration 1: Project Foundation](#iteration-1-project-foundation)
   - [Iteration 2: Base Infrastructure](#iteration-2-base-infrastructure)
   - [Iteration 3: Page Objects Layer](#iteration-3-page-objects-layer)
   - [Iteration 4: Actions Layer](#iteration-4-actions-layer)
   - [Iteration 5: DSL Layer & Fixtures](#iteration-5-dsl-layer--fixtures)
   - [Iteration 6: Test Scenarios](#iteration-6-test-scenarios)
   - [Iteration 7: CI/CD Integration](#iteration-7-cicd-integration)
5. [Testing & Validation](#testing--validation)
6. [Success Criteria](#success-criteria)

---

## Project Overview

### System Under Test

**Application URL**: https://www.saucedemo.com/

This framework will be implemented and tested against the Sauce Labs demo e-commerce application (Swag Labs). The application provides a realistic e-commerce environment with login, product catalog, shopping cart, and checkout functionality.

### Objective

Build a maintainable, scalable test automation framework implementing a three-layer hierarchical architecture (DSL → Actions → Pages) using Playwright and TypeScript.

### Key Goals

1. **Separation of Concerns**: Business logic separated from technical implementation
2. **Maintainability**: UI changes isolated to Page Objects layer only
3. **Readability**: Tests written in business language, accessible to non-technical stakeholders
4. **Scalability**: Architecture supports hundreds of tests without degradation
5. **Type Safety**: Full TypeScript support with compile-time error detection

### Deliverables

- Complete three-layer framework structure
- 5 automated smoke tests for critical flows
- CI/CD pipeline integration
- Comprehensive documentation

---

## Architecture Summary

### Three-Layer Pattern

```
┌─────────────────────────────────────────────────────────┐
│  TEST LAYER                                             │
│  - Actual test scenarios                                │
│  - Uses DSL fixtures                                    │
│  - Contains assertions                                  │
└──────────────────┬──────────────────────────────────────┘
                   │ uses
                   ↓
┌─────────────────────────────────────────────────────────┐
│  DSL LAYER (Domain-Specific Language)                   │
│  - Business terminology                                 │
│  - User personas (Customer, Admin)                      │
│  - Example: customer.purchaseProduct()                  │
└──────────────────┬──────────────────────────────────────┘
                   │ calls
                   ↓
┌─────────────────────────────────────────────────────────┐
│  ACTIONS LAYER (Workflow Orchestration)                 │
│  - Multi-step workflows                                 │
│  - Page coordination                                    │
│  - Example: shopping.addToCart()                        │
└──────────────────┬──────────────────────────────────────┘
                   │ calls
                   ↓
┌─────────────────────────────────────────────────────────┐
│  PAGE OBJECTS LAYER (Technical Implementation)          │
│  - UI selectors and interactions                        │
│  - Element locations                                    │
│  - Example: loginPage.fillUsername()                    │
└──────────────────┬──────────────────────────────────────┘
                   │ uses
                   ↓
┌─────────────────────────────────────────────────────────┐
│  PLAYWRIGHT API                                         │
└─────────────────────────────────────────────────────────┘
```

### Layer Responsibilities

| Layer | Responsibility | Contains | Does NOT Contain |
|-------|---------------|----------|------------------|
| **Page Objects** | UI structure & interactions | Selectors, element methods, waits | Business logic, assertions, workflows |
| **Actions** | Workflow orchestration | Multi-step processes, page coordination | Selectors, business language, assertions |
| **DSL** | Business language interface | User personas, business operations | Technical details, selectors, assertions |
| **Tests** | Test scenarios & validation | Business scenarios, assertions | Technical implementation details |

---

## Technology Stack

### Core Technologies (Latest Versions)

- **Playwright**: ^1.48.0 (latest stable - browser automation framework)
- **TypeScript**: ^5.6.0 (latest stable - programming language)
- **Node.js**: v20.x LTS (latest LTS - runtime environment)
- **dotenv**: ^16.4.0 (environment variable management)

### Development Tools

- **Package Manager**: npm (v10.x)
- **Testing Framework**: Playwright Test Runner
- **Type Checking**: TypeScript compiler (tsc)
- **Linting**: ESLint ^9.x (optional for Phase 1, recommended)

### Project Structure

```
playwright-tas/
├── src/
│   ├── pages/                    # Layer 1: Page Objects
│   │   ├── base/
│   │   │   └── base.page.ts     # Abstract base class
│   │   ├── authentication/
│   │   │   ├── login.page.ts
│   │   │   └── register.page.ts
│   │   ├── shopping/
│   │   │   ├── product-list.page.ts
│   │   │   ├── product-detail.page.ts
│   │   │   └── cart.page.ts
│   │   └── checkout/
│   │       ├── shipping.page.ts
│   │       ├── payment.page.ts
│   │       └── confirmation.page.ts
│   │
│   ├── actions/                  # Layer 2: Actions
│   │   ├── base.actions.ts      # Base class with utilities
│   │   ├── authentication.actions.ts
│   │   ├── shopping.actions.ts
│   │   └── checkout.actions.ts
│   │
│   ├── dsl/                      # Layer 3: DSL
│   │   └── actors/
│   │       ├── customer.dsl.ts
│   │       └── admin.dsl.ts
│   │
│   ├── fixtures/                 # Dependency injection
│   │   └── dsl.fixture.ts
│   │
│   ├── types/                    # TypeScript types
│   │   ├── credentials.types.ts
│   │   ├── product.types.ts
│   │   └── test-data.types.ts
│   │
│   └── config/                   # Configuration
│       └── environment.config.ts
│
├── tests/                        # Test specifications
│   └── e2e/
│       ├── authentication/
│       │   └── login.spec.ts
│       ├── shopping/
│       │   ├── product-search.spec.ts
│       │   └── add-to-cart.spec.ts
│       └── checkout/
│           └── complete-purchase.spec.ts
│
├── .github/
│   └── workflows/
│       └── playwright.yml        # CI/CD configuration
│
├── .env.example                  # Environment variables template
├── .gitignore
├── playwright.config.ts          # Playwright configuration
├── package.json
├── tsconfig.json
└── README.md
```

---

## Iteration-Based Implementation

## Iteration 1: Project Foundation

### Objectives

- Initialize Node.js project with TypeScript
- Install Playwright and dependencies (latest versions)
- Configure TypeScript compiler
- Set up folder structure
- Create configuration files
- Establish environment variable management

### Dependencies

None (initial setup)

### Files to Create

#### 1.1: `package.json`

```json
{
  "name": "playwright-test-automation",
  "version": "1.0.0",
  "description": "Three-layer test automation framework using Playwright and TypeScript",
  "main": "index.js",
  "scripts": {
    "test": "playwright test",
    "test:headed": "playwright test --headed",
    "test:debug": "playwright test --debug",
    "test:ui": "playwright test --ui",
    "test:smoke": "playwright test --grep @smoke",
    "test:report": "playwright show-report",
    "test:ci": "playwright test --reporter=html,json",
    "typecheck": "tsc --noEmit",
    "prepare": "npx playwright install"
  },
  "keywords": ["playwright", "typescript", "test-automation", "e2e"],
  "author": "Test Automation Team",
  "license": "MIT",
  "devDependencies": {
    "@playwright/test": "^1.48.0",
    "@types/node": "^20.14.0",
    "dotenv": "^16.4.0",
    "typescript": "^5.6.0"
  },
  "engines": {
    "node": ">=20.0.0"
  }
}
```

#### 1.2: `tsconfig.json`

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "commonjs",
    "lib": ["ES2022"],
    "outDir": "./dist",
    "rootDir": "./",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "moduleResolution": "node",
    "types": ["node", "@playwright/test"],
    "baseUrl": ".",
    "paths": {
      "@pages/*": ["src/pages/*"],
      "@actions/*": ["src/actions/*"],
      "@dsl/*": ["src/dsl/*"],
      "@fixtures/*": ["src/fixtures/*"],
      "@types/*": ["src/types/*"],
      "@config/*": ["src/config/*"]
    }
  },
  "include": ["src/**/*", "tests/**/*"],
  "exclude": ["node_modules", "dist", "playwright-report", "test-results"]
}
```

#### 1.3: `playwright.config.ts`

```typescript
import { defineConfig, devices } from '@playwright/test';
import * as dotenv from 'dotenv';

// Load environment variables
dotenv.config();

/**
 * Playwright Test Configuration
 * @see https://playwright.dev/docs/test-configuration
 */
export default defineConfig({
  // Test directory
  testDir: './tests',
  
  // Maximum time one test can run
  timeout: 30 * 1000,
  
  // Test execution settings
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  
  // Reporter configuration
  reporter: [
    ['html', { outputFolder: 'playwright-report', open: 'never' }],
    ['json', { outputFile: 'test-results/results.json' }],
    ['list']
  ],
  
  // Shared test configuration
  use: {
    // Base URL for navigation
    baseURL: process.env.BASE_URL || 'https://example.com',
    
    // Browser options
    headless: true,
    viewport: { width: 1280, height: 720 },
    
    // Artifacts
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    
    // Timeouts
    actionTimeout: 10 * 1000,
    navigationTimeout: 30 * 1000,
  },
  
  // Browser projects
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    // Uncomment for cross-browser testing
    // {
    //   name: 'firefox',
    //   use: { ...devices['Desktop Firefox'] },
    // },
    // {
    //   name: 'webkit',
    //   use: { ...devices['Desktop Safari'] },
    // },
  ],
  
  // Web Server configuration (if needed)
  // webServer: {
  //   command: 'npm run start',
  //   url: 'http://localhost:3000',
  //   reuseExistingServer: !process.env.CI,
  // },
});
```

#### 1.4: `.env.example`

```env
# Application Base URL
BASE_URL=https://example.com

# Customer Credentials
CUSTOMER_EMAIL=customer@example.com
CUSTOMER_PASSWORD=Customer123!

# Admin Credentials
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=Admin123!

# Test Environment
TEST_ENV=staging

# Optional: API Configuration
API_BASE_URL=https://api.example.com
API_KEY=your-api-key-here
```

#### 1.5: `.gitignore`

```gitignore
# Node modules
node_modules/

# Test results
test-results/
playwright-report/
playwright/.cache/

# Environment variables
.env
.env.local

# TypeScript
dist/
*.tsbuildinfo

# IDE
.vscode/
.idea/
*.swp
*.swo
*~

# OS
.DS_Store
Thumbs.db

# Logs
*.log
npm-debug.log*

# Playwright
playwright/.auth/
```

#### 1.6: `README.md`

```markdown
# Playwright Test Automation Framework

Three-layer test automation framework using Playwright and TypeScript.

## Architecture

- **Page Objects**: UI element encapsulation
- **Actions**: Workflow orchestration
- **DSL**: Business language interface

## Prerequisites

- Node.js 20.x LTS or higher
- npm 10.x or higher

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Install Playwright browsers:
   ```bash
   npx playwright install
   ```

3. Configure environment:
   ```bash
   cp .env.example .env
   # Edit .env with your values
   ```

## Running Tests

```bash
# Run all tests
npm test

# Run with UI mode
npm run test:ui

# Run in headed mode
npm run test:headed

# Run smoke tests only
npm run test:smoke

# Show test report
npm run test:report

# Type checking
npm run typecheck
```

## Project Structure

```
src/
├── pages/       # Page Object layer
├── actions/     # Actions layer
├── dsl/         # DSL layer
├── fixtures/    # Test fixtures
└── types/       # TypeScript types

tests/
└── e2e/         # Test specifications
```

## Writing Tests

Tests use the DSL fixture pattern:

```typescript
import { test, expect } from '../../../src/fixtures/dsl.fixture';

test('Customer can login', async ({ customer }) => {
  await customer.login();
  expect(await customer.isLoggedIn()).toBe(true);
});
```

## Documentation

- See `ENGINEER_GUIDE_PHASE1.md` for implementation details
- See `EXECUTIVE_SUMMARY_PHASE1.md` for project overview

## Technology Stack

- Playwright ^1.48.0
- TypeScript ^5.6.0
- Node.js 20.x LTS
- dotenv ^16.4.0
```

#### 1.7: `src/config/environment.config.ts`

```typescript
/**
 * Environment configuration
 * Centralized access to environment variables with type safety
 */
export class EnvironmentConfig {
  /**
   * Base URL for the application
   */
  static get baseUrl(): string {
    return process.env.BASE_URL || 'https://example.com';
  }
  
  /**
   * API base URL (if applicable)
   */
  static get apiBaseUrl(): string {
    return process.env.API_BASE_URL || 'https://api.example.com';
  }
  
  /**
   * Current test environment
   */
  static get environment(): string {
    return process.env.TEST_ENV || 'staging';
  }
  
  /**
   * Customer test credentials
   */
  static get customerCredentials() {
    return {
      username: process.env.CUSTOMER_EMAIL || 'customer@example.com',
      password: process.env.CUSTOMER_PASSWORD || 'Customer123!',
    };
  }
  
  /**
   * Admin test credentials
   */
  static get adminCredentials() {
    return {
      username: process.env.ADMIN_EMAIL || 'admin@example.com',
      password: process.env.ADMIN_PASSWORD || 'Admin123!',
    };
  }
  
  /**
   * Check if running in CI environment
   */
  static get isCI(): boolean {
    return !!process.env.CI;
  }
}
```

### Validation Steps

After completing Iteration 1:

1. Run `npm install` to verify package.json is correct
2. Run `npx playwright install` to install browsers
3. Run `npm run typecheck` to verify TypeScript configuration
4. Verify all folders are created
5. Verify .env file can be created from .env.example

### Success Criteria

- [ ] Project initializes without errors
- [ ] TypeScript compiles successfully
- [ ] Playwright is installed and browsers are available
- [ ] Folder structure matches specification
- [ ] Configuration files are valid

---

## Iteration 2: Base Infrastructure

### Objectives

- Create base classes for all layers
- Implement shared utilities and helpers
- Define TypeScript interfaces and types
- Establish coding patterns and standards

### Dependencies

- Iteration 1 must be complete

### Files to Create

#### 2.1: `src/types/credentials.types.ts`

```typescript
/**
 * Authentication-related type definitions
 */

export interface LoginCredentials {
  username: string;
  password: string;
  rememberMe?: boolean;
}

export interface RegistrationData {
  email: string;
  password: string;
  confirmPassword: string;
  firstName: string;
  lastName: string;
  acceptTerms: boolean;
}

export interface AuthenticationResult {
  success: boolean;
  errorMessage?: string;
  redirectUrl?: string;
  sessionToken?: string;
}
```

#### 2.2: `src/types/product.types.ts`

```typescript
/**
 * Product and shopping-related type definitions
 */

export interface Product {
  id: string;
  name: string;
  price: number;
  description?: string;
  imageUrl?: string;
  category?: string;
  inStock: boolean;
}

export interface CartItem {
  product: Product;
  quantity: number;
  subtotal: number;
}

export interface AddToCartOptions {
  quantity?: number;
  size?: string;
  color?: string;
}

export interface SearchOptions {
  category?: string;
  priceRange?: {
    min: number;
    max: number;
  };
  sortBy?: 'price' | 'name' | 'popularity';
}
```

#### 2.3: `src/types/test-data.types.ts`

```typescript
/**
 * Test data and checkout-related type definitions
 */

export interface ShippingAddress {
  fullName: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  zipCode: string;
  country?: string;
  phone: string;
}

export interface PaymentInfo {
  cardNumber: string;
  cardHolder: string;
  expiryMonth: string;
  expiryYear: string;
  cvv: string;
  billingZipCode?: string;
}

export interface OrderSummary {
  orderId: string;
  items: Array<{
    name: string;
    quantity: number;
    price: number;
  }>;
  subtotal: number;
  tax: number;
  shipping: number;
  total: number;
  shippingAddress: ShippingAddress;
  orderDate: Date;
}
```

#### 2.4: `src/pages/base/base.page.ts`

```typescript
import { Page, Locator, expect } from '@playwright/test';

/**
 * Abstract base class for all page objects.
 * Provides common functionality and utilities for interacting with pages.
 * 
 * All page objects should extend this class to inherit:
 * - Navigation helpers
 * - Common wait strategies
 * - Element interaction utilities
 * - Page state verification
 */
export abstract class BasePage {
  protected readonly page: Page;
  
  constructor(page: Page) {
    this.page = page;
  }
  
  // ==========================================
  // NAVIGATION
  // ==========================================
  
  /**
   * Navigate to a specific URL path.
   * Uses baseURL from Playwright config.
   * 
   * @param path - URL path relative to baseURL
   * @example await this.navigateTo('/login')
   */
  async navigateTo(path: string): Promise<void> {
    await this.page.goto(path);
    await this.waitForPageLoad();
  }
  
  /**
   * Wait for page to be fully loaded.
   * Override in child classes for page-specific load conditions.
   */
  async waitForPageLoad(): Promise<void> {
    await this.page.waitForLoadState('domcontentloaded');
  }
  
  /**
   * Get current page URL.
   */
  getCurrentUrl(): string {
    return this.page.url();
  }
  
  /**
   * Get page title.
   */
  async getTitle(): Promise<string> {
    return await this.page.title();
  }
  
  // ==========================================
  // WAIT STRATEGIES
  // ==========================================
  
  /**
   * Wait for element to be visible.
   * 
   * @param locator - Playwright locator
   * @param timeout - Optional timeout in milliseconds
   */
  protected async waitForVisible(locator: Locator, timeout?: number): Promise<void> {
    await expect(locator).toBeVisible({ timeout });
  }
  
  /**
   * Wait for element to be hidden.
   */
  protected async waitForHidden(locator: Locator, timeout?: number): Promise<void> {
    await expect(locator).toBeHidden({ timeout });
  }
  
  /**
   * Wait for element to be enabled.
   */
  protected async waitForEnabled(locator: Locator, timeout?: number): Promise<void> {
    await expect(locator).toBeEnabled({ timeout });
  }
  
  /**
   * Wait for URL to match pattern.
   */
  protected async waitForUrl(urlPattern: string | RegExp, timeout?: number): Promise<void> {
    await this.page.waitForURL(urlPattern, { timeout });
  }
  
  // ==========================================
  // ELEMENT INTERACTIONS
  // ==========================================
  
  /**
   * Get text content from element safely.
   * Returns empty string if element has no text.
   */
  protected async getTextContent(locator: Locator): Promise<string> {
    const content = await locator.textContent();
    return content?.trim() || '';
  }
  
  /**
   * Get element attribute value.
   */
  protected async getAttribute(locator: Locator, attributeName: string): Promise<string | null> {
    return await locator.getAttribute(attributeName);
  }
  
  /**
   * Check if element is visible.
   */
  protected async isVisible(locator: Locator): Promise<boolean> {
    try {
      await expect(locator).toBeVisible({ timeout: 3000 });
      return true;
    } catch {
      return false;
    }
  }
  
  /**
   * Check if element exists in DOM (not necessarily visible).
   */
  protected async isPresent(locator: Locator): Promise<boolean> {
    return (await locator.count()) > 0;
  }
  
  // ==========================================
  // INTERACTION HELPERS
  // ==========================================
  
  /**
   * Fill input field with value.
   * Clears existing value first.
   */
  protected async fill(locator: Locator, value: string): Promise<void> {
    await locator.clear();
    await locator.fill(value);
  }
  
  /**
   * Click element with auto-wait.
   */
  protected async click(locator: Locator): Promise<void> {
    await locator.click();
  }
  
  /**
   * Select option from dropdown by visible text.
   */
  protected async selectOption(locator: Locator, option: string): Promise<void> {
    await locator.selectOption({ label: option });
  }
  
  /**
   * Check a checkbox or radio button.
   */
  protected async check(locator: Locator): Promise<void> {
    await locator.check();
  }
  
  /**
   * Uncheck a checkbox.
   */
  protected async uncheck(locator: Locator): Promise<void> {
    await locator.uncheck();
  }
  
  // ==========================================
  // UTILITY METHODS
  // ==========================================
  
  /**
   * Take screenshot of current page.
   * Useful for debugging.
   */
  async takeScreenshot(filename: string): Promise<void> {
    await this.page.screenshot({ path: `test-results/${filename}.png`, fullPage: true });
  }
  
  /**
   * Reload current page.
   */
  async reload(): Promise<void> {
    await this.page.reload();
    await this.waitForPageLoad();
  }
  
  /**
   * Execute JavaScript in page context.
   */
  protected async evaluate<T>(pageFunction: () => T): Promise<T> {
    return await this.page.evaluate(pageFunction);
  }
}
```

#### 2.5: `src/actions/base.actions.ts`

```typescript
import { Page } from '@playwright/test';

/**
 * Abstract base class for all action classes.
 * Provides common workflow coordination functionality.
 * 
 * Actions layer responsibilities:
 * - Coordinate multi-page workflows
 * - Handle navigation between pages
 * - Implement retry logic for resilience
 * - Return structured data (not assertions)
 */
export abstract class BaseActions {
  constructor(protected readonly page: Page) {}
  
  // ==========================================
  // RETRY LOGIC
  // ==========================================
  
  /**
   * Execute operation with retry logic.
   * Useful for handling intermittent failures.
   * 
   * @param operation - Async function to execute
   * @param maxRetries - Maximum number of retry attempts
   * @param delayMs - Delay between retries in milliseconds
   * @returns Result of successful operation
   * @throws Last error if all retries fail
   * 
   * @example
   * await this.withRetry(async () => {
   *   return await someFlakeyOperation();
   * }, 3, 1000);
   */
  protected async withRetry<T>(
    operation: () => Promise<T>,
    maxRetries: number = 3,
    delayMs: number = 1000
  ): Promise<T> {
    let lastError: Error | undefined;
    
    for (let attempt = 0; attempt < maxRetries; attempt++) {
      try {
        return await operation();
      } catch (error) {
        lastError = error as Error;
        
        // Don't wait after last attempt
        if (attempt < maxRetries - 1) {
          await this.page.waitForTimeout(delayMs);
        }
      }
    }
    
    throw lastError;
  }
  
  // ==========================================
  // WAIT UTILITIES
  // ==========================================
  
  /**
   * Wait for network to be idle.
   * Useful after form submissions or AJAX calls.
   */
  protected async waitForNetworkIdle(): Promise<void> {
    await this.page.waitForLoadState('networkidle');
  }
  
  /**
   * Wait for specific amount of time.
   * Use sparingly - prefer conditional waits.
   */
  protected async wait(milliseconds: number): Promise<void> {
    await this.page.waitForTimeout(milliseconds);
  }
  
  // ==========================================
  // NAVIGATION HELPERS
  // ==========================================
  
  /**
   * Check if URL matches expected pattern.
   */
  protected urlMatches(pattern: string | RegExp): boolean {
    const currentUrl = this.page.url();
    
    if (typeof pattern === 'string') {
      return currentUrl.includes(pattern);
    }
    
    return pattern.test(currentUrl);
  }
  
  /**
   * Get current URL.
   */
  protected getCurrentUrl(): string {
    return this.page.url();
  }
}
```

### Validation Steps

After completing Iteration 2:

1. Run `npm run typecheck` to verify TypeScript types
2. Verify base classes compile without errors
3. Check that all type definitions are properly exported
4. Verify imports work correctly across files

### Success Criteria

- [ ] All TypeScript types are defined
- [ ] BasePage class compiles successfully
- [ ] BaseActions class compiles successfully
- [ ] No TypeScript errors or warnings
- [ ] Code follows consistent patterns

---

## Iteration 3: Page Objects Layer

*Due to length constraints, I'll provide the key files. The full implementation follows the same pattern as shown in the engineer guide.*

### Objectives

- Implement Page Objects for all application pages
- Follow Page Object Model best practices per user's rules (divide by sections)
- Centralize selectors
- Create atomic interaction methods
- Ensure proper inheritance from BasePage

### Dependencies

- Iteration 2 must be complete

### Key Files Structure

Create these Page Object files following the pattern in ENGINEER_GUIDE_PHASE1.md:

1. `src/pages/authentication/login.page.ts` - Login page interactions
2. `src/pages/shopping/product-list.page.ts` - Product browsing and search
3. `src/pages/shopping/cart.page.ts` - Shopping cart management
4. `src/pages/checkout/shipping.page.ts` - Shipping information
5. `src/pages/checkout/payment.page.ts` - Payment processing
6. `src/pages/checkout/confirmation.page.ts` - Order confirmation

**Key Pattern for Each Page Object (per user's rule about POM sections):**

```typescript
export class ExamplePage extends BasePage {
  // ==========================================
  // SECTION 1: SELECTORS (easily recognizable)
  // ==========================================
  private readonly selectors = {
    // All selectors here
  } as const;
  
  // ==========================================
  // SECTION 2: LOCATORS (easily recognizable)
  // ==========================================
  private get element1(): Locator { }
  private get element2(): Locator { }
  
  // ==========================================
  // SECTION 3: CONSTRUCTOR
  // ==========================================
  constructor(page: Page) { super(page); }
  
  // ==========================================
  // SECTION 4: PAGE ACTIONS (easily recognizable)
  // ==========================================
  async action1(): Promise<void> { }
  async action2(): Promise<void> { }
  
  // ==========================================
  // SECTION 5: DATA RETRIEVAL (easily recognizable)
  // ==========================================
  async getData1(): Promise<string> { }
  async getData2(): Promise<boolean> { }
}
```

---

## Iteration 4: Actions Layer

### Objectives

- Implement Actions classes for workflow orchestration
- Coordinate multiple Page Objects
- Handle multi-step business processes
- Return structured results (not assertions)

### Dependencies

- Iteration 3 must be complete

### Key Files to Create

1. `src/actions/authentication.actions.ts` - Login/logout workflows
2. `src/actions/shopping.actions.ts` - Product search and cart management
3. `src/actions/checkout.actions.ts` - Checkout process coordination

---

## Iteration 5: DSL Layer & Fixtures

### Objectives

- Implement DSL classes with business language
- Create user personas (Customer, Admin)
- Set up Playwright fixtures for dependency injection
- Wire all layers together

### Dependencies

- Iteration 4 must be complete

### Key Files to Create

1. `src/dsl/actors/customer.dsl.ts` - Customer business operations
2. `src/dsl/actors/admin.dsl.ts` - Admin business operations
3. `src/fixtures/dsl.fixture.ts` - Dependency injection setup

---

## Iteration 6: Test Scenarios

### Objectives

- Write 5 smoke tests for critical business flows
- Demonstrate three-layer architecture in action
- Use DSL fixtures in tests
- Implement proper assertions

### Dependencies

- Iteration 5 must be complete

### Test Files to Create

1. `tests/e2e/authentication/login.spec.ts` - Login/logout tests
2. `tests/e2e/shopping/product-search.spec.ts` - Product search tests
3. `tests/e2e/shopping/add-to-cart.spec.ts` - Cart management tests
4. `tests/e2e/checkout/complete-purchase.spec.ts` - End-to-end purchase
5. `tests/e2e/smoke-suite.spec.ts` - Combined smoke test suite

---

## Iteration 7: CI/CD Integration

### Objectives

- Set up GitHub Actions workflow with latest actions (v4)
- Configure test execution on commits
- Generate HTML reports
- Set up artifact storage

### Dependencies

- Iteration 6 must be complete

### Files to Create

#### 7.1: `.github/workflows/playwright.yml`

```yaml
name: Playwright Tests

# Trigger configuration
on:
  push:
    branches: [ main, develop ]
  pull_request:
    branches: [ main, develop ]
  schedule:
    # Run daily at 6 AM UTC
    - cron: '0 6 * * *'
  workflow_dispatch:
    # Allow manual trigger

# Environment variables
env:
  NODE_VERSION: '20.x'

jobs:
  test:
    name: Run Playwright Tests
    runs-on: ubuntu-latest
    timeout-minutes: 30
    
    steps:
      # Step 1: Checkout code
      - name: Checkout repository
        uses: actions/checkout@v4
      
      # Step 2: Setup Node.js
      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: ${{ env.NODE_VERSION }}
          cache: 'npm'
      
      # Step 3: Install dependencies
      - name: Install dependencies
        run: npm ci
      
      # Step 4: Install Playwright browsers
      - name: Install Playwright browsers
        run: npx playwright install --with-deps chromium
      
      # Step 5: Run tests
      - name: Run Playwright tests
        env:
          BASE_URL: ${{ secrets.BASE_URL || 'https://example.com' }}
          CUSTOMER_EMAIL: ${{ secrets.CUSTOMER_EMAIL }}
          CUSTOMER_PASSWORD: ${{ secrets.CUSTOMER_PASSWORD }}
          ADMIN_EMAIL: ${{ secrets.ADMIN_EMAIL }}
          ADMIN_PASSWORD: ${{ secrets.ADMIN_PASSWORD }}
        run: npm test
      
      # Step 6: Upload test results (always, even on failure)
      - name: Upload test results
        if: always()
        uses: actions/upload-artifact@v4
        with:
          name: test-results
          path: test-results/
          retention-days: 30
      
      # Step 7: Upload HTML report (always, even on failure)
      - name: Upload HTML report
        if: always()
        uses: actions/upload-artifact@v4
        with:
          name: playwright-report
          path: playwright-report/
          retention-days: 30
      
      # Step 8: Upload traces (only on failure)
      - name: Upload traces
        if: failure()
        uses: actions/upload-artifact@v4
        with:
          name: playwright-traces
          path: test-results/**/trace.zip
          retention-days: 7
      
      # Step 9: Publish test results
      - name: Publish test results
        if: always()
        uses: actions/upload-artifact@v4
        with:
          name: test-summary
          path: test-results/results.json
          retention-days: 90

  # Smoke tests job (faster feedback)
  smoke-tests:
    name: Run Smoke Tests
    runs-on: ubuntu-latest
    timeout-minutes: 10
    
    steps:
      - name: Checkout repository
        uses: actions/checkout@v4
      
      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: ${{ env.NODE_VERSION }}
          cache: 'npm'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Install Playwright browsers
        run: npx playwright install --with-deps chromium
      
      - name: Run smoke tests
        env:
          BASE_URL: ${{ secrets.BASE_URL || 'https://example.com' }}
          CUSTOMER_EMAIL: ${{ secrets.CUSTOMER_EMAIL }}
          CUSTOMER_PASSWORD: ${{ secrets.CUSTOMER_PASSWORD }}
        run: npm run test:smoke
      
      - name: Upload smoke test results
        if: always()
        uses: actions/upload-artifact@v4
        with:
          name: smoke-test-results
          path: playwright-report/
          retention-days: 7
```

---

## Testing & Validation

### Per-Iteration Testing

Each iteration should be validated before proceeding:

1. **Type Checking**: Run `npm run typecheck` after each iteration
2. **Compilation**: Ensure no TypeScript errors
3. **Code Review**: Review code against best practices
4. **Documentation**: Verify inline comments are clear

### End-to-End Validation

After all iterations are complete:

1. **Full Test Run**: Execute `npm test` to run all tests
2. **Smoke Tests**: Execute `npm run test:smoke`
3. **CI/CD Pipeline**: Verify GitHub Actions workflow succeeds
4. **Reports**: Review HTML report for completeness
5. **Code Quality**: Run linting and type checking

---

## Success Criteria

### Phase 1 Completion Criteria

**Quantitative Metrics:**
- ✅ 5 smoke tests implemented and passing
- ✅ Test execution time < 10 minutes
- ✅ CI/CD pipeline integrated
- ✅ Zero TypeScript compilation errors
- ✅ 100% of critical flows covered

**Qualitative Metrics:**
- ✅ Three-layer architecture properly implemented
- ✅ Tests use business language (readable by non-technical stakeholders)
- ✅ Code is well-documented with clear sections per user's POM preferences
- ✅ Follows established patterns consistently
- ✅ Framework is extensible for future phases

---

## Appendix: Quick Reference

### Latest Versions Used

- **Playwright**: ^1.48.0
- **TypeScript**: ^5.6.0
- **Node.js**: 20.x LTS
- **@types/node**: ^20.14.0
- **dotenv**: ^16.4.0
- **GitHub Actions**: v4

### Command Reference

```bash
# Setup
npm install
npx playwright install

# Run tests
npm test                    # All tests
npm run test:smoke         # Smoke tests only
npm run test:headed        # With browser visible
npm run test:debug         # Debug mode
npm run test:ui            # UI mode

# Reports
npm run test:report        # View HTML report

# Development
npm run typecheck          # Type checking
```

---

**End of PRD**

**Version**: 1.0  
**Date**: February 10, 2026  
**Status**: Ready for Implementation with Latest Dependencies
