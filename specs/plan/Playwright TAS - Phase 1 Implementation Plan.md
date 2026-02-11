# Playwright Test Automation System (TAS) - Phase 1 Implementation
## Overview
**Goal**: Build a three-layer test automation framework for Swag Labs (https://www.saucedemo.com/)
**Architecture**: Tests → DSL → Actions → Pages → Playwright
**Tech Stack**: Playwright 1.48.0+, TypeScript 5.6.0+, Node.js 20.x, dotenv 16.4.0+
## Success Criteria
* ≥5 smoke tests covering critical flows
* Execution time <600s
* CI/CD integration via GitHub Actions
* Zero TypeScript errors
* 100% coverage of critical paths (login, search, cart, checkout)
## Iteration 1: Project Foundation
**Objective**: Initialize project with core configuration files
**Files to create**:
* `package.json` - Dependencies: @playwright/test ^1.48.0, typescript ^5.6.0, @types/node ^20.14.0, dotenv ^16.4.0
* `tsconfig.json` - Target ES2022, strict mode enabled, path aliases
* `playwright.config.ts` - Chromium browser, 30s timeout, base URL from env
* `.env.example` - Template with BASE_URL, CUSTOMER_EMAIL, CUSTOMER_PASSWORD
* `.gitignore` - node_modules, test-results, playwright-report, .env
* `README.md` - Setup instructions, usage, project structure
* `src/config/environment.config.ts` - Environment configuration loader
**Validation**: npm install, npx playwright install, typecheck passes, folder structure correct
## Iteration 2: Base Infrastructure
**Objective**: Create type definitions and base classes
**Dependencies**: Iteration 1 complete
**Files to create**:
* `src/types/credentials.types.ts` - LoginCredentials, AuthenticationResult types
* `src/types/product.types.ts` - Product, CartItem, AddToCartOptions types
* `src/types/test-data.types.ts` - ShippingAddress, PaymentInfo types
* `src/pages/base/base.page.ts` - BasePage with navigation, wait strategies, element interactions
* `src/actions/base.actions.ts` - BaseActions with retry logic, wait utilities
**Validation**: Typecheck, compile, exports/imports work correctly
## Iteration 3: Page Objects Layer
**Objective**: Create page objects for all application pages
**Dependencies**: Iteration 2 complete
**Structure per page**: Selectors → Locators → Constructor → Actions → Data Retrieval (per user preference)
**Files to create**:
* `src/pages/authentication/login.page.ts` - LoginPage (username, password, login button, error messages)
* `src/pages/shopping/product-list.page.ts` - ProductListPage (product grid, sorting, add to cart)
* `src/pages/shopping/cart.page.ts` - CartPage (cart items, quantities, remove, checkout)
* `src/pages/checkout/shipping.page.ts` - ShippingPage (address form, continue)
* `src/pages/checkout/payment.page.ts` - PaymentPage (payment info, finish)
* `src/pages/checkout/confirmation.page.ts` - ConfirmationPage (order complete message)
**Rules**: No business logic, no assertions in pages
**Validation**: Typecheck, inheritance from BasePage, sectioned structure
## Iteration 4: Actions Layer
**Objective**: Create workflow orchestration classes
**Dependencies**: Iteration 3 complete
**Files to create**:
* `src/actions/authentication.actions.ts` - AuthenticationActions (login, logout, isLoggedIn)
* `src/actions/shopping.actions.ts` - ShoppingActions (search, addToCart, proceedToCheckout)
* `src/actions/checkout.actions.ts` - CheckoutActions (completeCheckout, fillShipping, fillPayment)
**Rules**: No selectors, no business language, coordinates page objects
**Validation**: Typecheck, structured results, no selector references
## Iteration 5: DSL Layer & Fixtures
**Objective**: Create business-language interface and Playwright fixtures
**Dependencies**: Iteration 4 complete
**Files to create**:
* `src/dsl/actors/customer.dsl.ts` - CustomerDSL (login, logout, searchForProduct, addProductToCart, checkout, purchaseProduct)
* `src/dsl/actors/admin.dsl.ts` - AdminDSL (login, logout)
* `src/fixtures/dsl.fixture.ts` - Playwright fixtures extending base test with customer/admin DSL
**Rules**: Business terminology only, no technical details, no selectors
**Validation**: Typecheck, business language methods, fixture injection works
## Iteration 6: Test Scenarios
**Objective**: Create smoke tests demonstrating the architecture
**Dependencies**: Iteration 5 complete
**Files to create**:
* `tests/e2e/authentication/login.spec.ts` - Login success, logout success
* `tests/e2e/shopping/product-search.spec.ts` - Search products
* `tests/e2e/shopping/add-to-cart.spec.ts` - Add to cart, view cart
* `tests/e2e/checkout/complete-purchase.spec.ts` - Complete purchase flow
* `tests/e2e/smoke-suite.spec.ts` - Combined smoke suite with @smoke tag
**Rules**: Use DSL only (no direct page/action calls), assertions in tests only
**Validation**: ≥5 tests, business language readable, all tests pass
## Iteration 7: CI/CD Integration
**Objective**: Automate test execution with GitHub Actions
**Dependencies**: Iteration 6 complete
**Files to create**:
* `.github/workflows/playwright.yml` - Triggers: push, PR, schedule, manual; Jobs: test, smoke-tests; Artifacts: reports, traces
**Features**:
* Matrix testing (optional: multiple browsers)
* Artifact upload for test-results, playwright-report, traces
* Scheduled runs (e.g., nightly)
* Manual workflow dispatch
**Validation**: Workflow syntax valid, tests run in CI, artifacts uploaded
## Project Structure (Final)
```warp-runnable-command
tas/
├── .github/workflows/playwright.yml
├── src/
│   ├── config/environment.config.ts
│   ├── types/
│   │   ├── credentials.types.ts
│   │   ├── product.types.ts
│   │   └── test-data.types.ts
│   ├── pages/
│   │   ├── base/base.page.ts
│   │   ├── authentication/login.page.ts
│   │   └── shopping/
│   │       ├── product-list.page.ts
│   │       └── cart.page.ts
│   │   └── checkout/
│   │       ├── shipping.page.ts
│   │       ├── payment.page.ts
│   │       └── confirmation.page.ts
│   ├── actions/
│   │   ├── base.actions.ts
│   │   ├── authentication.actions.ts
│   │   ├── shopping.actions.ts
│   │   └── checkout.actions.ts
│   ├── dsl/actors/
│   │   ├── customer.dsl.ts
│   │   └── admin.dsl.ts
│   └── fixtures/dsl.fixture.ts
├── tests/e2e/
│   ├── authentication/login.spec.ts
│   ├── shopping/
│   │   ├── product-search.spec.ts
│   │   └── add-to-cart.spec.ts
│   ├── checkout/complete-purchase.spec.ts
│   └── smoke-suite.spec.ts
├── package.json
├── tsconfig.json
├── playwright.config.ts
├── .env.example
├── .gitignore
└── README.md
```
## Key Architectural Rules
1. **Layer Dependencies** (strictly enforced):
    * Tests → DSL → Actions → Pages → Playwright
    * No reverse dependencies allowed
2. **Separation of Concerns**:
    * Pages: Selectors + atomic UI interactions only
    * Actions: Workflow coordination, no selectors
    * DSL: Business language, no technical details
    * Tests: Assertions + DSL calls only
3. **Page Object Structure** (per user preference):
    * Section 1: Selectors (private static strings)
    * Section 2: Locators (this.page.locator calls)
    * Section 3: Constructor
    * Section 4: Actions (click, fill, etc.)
    * Section 5: Data Retrieval (getText, isVisible, etc.)
4. **Naming Conventions**:
    * Pages: `*.page.ts`, class `<Name>Page`
    * Actions: `*.actions.ts`, class `<Domain>Actions`
    * DSL: `*.dsl.ts`, class `<Persona>DSL`
    * Tests: `*.spec.ts`
## Execution Commands
* `npm install` - Install dependencies
* `npx playwright install` - Install browsers
* `npm test` - Run all tests
* `npm run test:smoke` - Run smoke tests only
* `npm run test:headed` - Run with browser visible
* `npm run test:debug` - Debug mode
* `npm run test:ui` - Playwright UI mode
* `npm run test:report` - Open HTML report
* `npm run typecheck` - TypeScript validation
