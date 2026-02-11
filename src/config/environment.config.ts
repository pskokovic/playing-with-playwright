import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

/**
 * Environment configuration interface
 */
export interface EnvironmentConfig {
  baseUrl: string;
  customerEmail: string;
  customerPassword: string;
  isCI: boolean;
}

/**
 * Get environment variable with fallback
 */
function getEnvVar(key: string, defaultValue: string = ''): string {
  return process.env[key] || defaultValue;
}

/**
 * Environment configuration singleton
 */
export const environment: EnvironmentConfig = {
  baseUrl: getEnvVar('BASE_URL', 'https://www.saucedemo.com'),
  customerEmail: getEnvVar('CUSTOMER_EMAIL', 'standard_user'),
  customerPassword: getEnvVar('CUSTOMER_PASSWORD', 'secret_sauce'),
  isCI: !!process.env.CI,
};

/**
 * Validate required environment variables
 * Throws error if critical variables are missing in CI environment
 */
export function validateEnvironment(): void {
  const requiredVars = ['BASE_URL'];
  const missing: string[] = [];

  for (const varName of requiredVars) {
    if (!process.env[varName]) {
      missing.push(varName);
    }
  }

  if (missing.length > 0 && environment.isCI) {
    throw new Error(
      `Missing required environment variables: ${missing.join(', ')}`
    );
  }
}

export default environment;
