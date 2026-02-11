/**
 * Credentials and authentication types
 */

/**
 * Login credentials for user authentication
 */
export interface LoginCredentials {
  username: string;
  password: string;
}

/**
 * Result of an authentication attempt
 */
export interface AuthenticationResult {
  success: boolean;
  errorMessage?: string;
  user?: AuthenticatedUser;
}

/**
 * Authenticated user information
 */
export interface AuthenticatedUser {
  username: string;
  isLoggedIn: boolean;
}

/**
 * User types available in Swag Labs
 */
export type UserType =
  | 'standard_user'
  | 'locked_out_user'
  | 'problem_user'
  | 'performance_glitch_user'
  | 'error_user'
  | 'visual_user';

/**
 * Predefined test credentials
 */
export const TestCredentials: Record<UserType, LoginCredentials> = {
  standard_user: { username: 'standard_user', password: 'secret_sauce' },
  locked_out_user: { username: 'locked_out_user', password: 'secret_sauce' },
  problem_user: { username: 'problem_user', password: 'secret_sauce' },
  performance_glitch_user: { username: 'performance_glitch_user', password: 'secret_sauce' },
  error_user: { username: 'error_user', password: 'secret_sauce' },
  visual_user: { username: 'visual_user', password: 'secret_sauce' },
};
