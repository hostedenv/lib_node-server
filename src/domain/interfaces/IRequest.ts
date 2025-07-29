import { Environment } from '@hostedenv/lib_node-config';

import { HttpMethod } from './IRouter';

/**
 * Request context containing additional information and utilities
 */
export interface IRequestContext {
  /**
   * Application name
   */
  appName: string;

  /**
   * Application version
   */
  appVersion: string;

  /**
   * Deployment environment
   */
  environment: Environment;

  /**
   * Request ID for local execution tracing
   */
  requestId: string;

  /**
   * Unique identifier for the request, used for tracing
   */
  traceId: string;

  /**
   * Client IP address
   */
  clientIp: string;

  /**
   * Client host name
   */
  clientHost: string;

  /**
   * User agent string from the request headers
   */
  userAgent: string;

  /**
   * Timestamp when the request was received
   */
  timestamp: Date;

  /**
   * Store arbitrary data in the request context
   */
  state: Record<string, unknown>;

  /**
   * Set a value in the request state
   * @param key State key
   * @param value State value
   */
  setState<T>(key: string, value: T): void;

  /**
   * Get a value from the request state
   * @param key State key
   * @returns State value or undefined if not present
   */
  getState<T>(key: string): T | undefined;
}

/**
 * Interface representing an HTTP request
 * Abstracts the underlying HTTP request implementation
 */
export interface IRequest {
  /**
   * HTTP request method (GET, POST, PUT, DELETE, etc.)
   */
  method: HttpMethod;

  /**
   * Request URL path
   */
  path: string;

  /**
   * URL query parameters
   */
  query: Record<string, string | string[]>;

  /**
   * HTTP headers
   */
  headers: Record<string, string | string[]>;

  /**
   * Request body (parsed based on content type)
   */
  body: unknown;

  /**
   * URL parameters (path parameters)
   * Example: For path /users/:id, params would contain { id: '123' }
   */
  params: Record<string, string>;

  /**
   * Get a specific header value
   * @param name Header name (case-insensitive)
   * @returns Header value or undefined if not present
   */
  getHeader(name: string): string | string[] | undefined;

  /**
   * Get a specific query parameter
   * @param name Parameter name
   * @returns Parameter value or undefined if not present
   */
  getQuery(name: string): string | string[] | undefined;

  /**
   * Get a specific URL parameter
   * @param name Parameter name
   * @returns Parameter value or undefined if not present
   */
  getParam(name: string): string | undefined;
}
