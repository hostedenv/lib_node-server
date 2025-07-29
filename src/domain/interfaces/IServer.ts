import { Environment } from '@hostedenv/lib_node-config';

import { IRouter } from './IRouter';
import { NotFoundHandlerFunction } from './IHandler';
import { IMiddleware, MiddlewareFunction } from './IMiddleware';

/**
 * Server configuration options
 */
export interface ServerConfig {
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
   * Server host
   * @default '0.0.0.0'
   */
  host?: string;

  /**
   * Server port
   * @default 3000
   */
  port?: number;

  /**
   * Enable HTTPS
   * @default false
   */
  https?: boolean;

  /**
   * HTTPS options (required if https is true)
   */
  httpsOptions?: {
    /**
     * Path to SSL key file or key content
     */
    key: string | Buffer;

    /**
     * Path to SSL certificate file or certificate content
     */
    cert: string | Buffer;
  };

  /**
   * Enable request logging
   * @default false
   */
  logging?: boolean;

  /**
   * Enable request body parsing
   * @default true
   */
  bodyParser?: boolean;

  /**
   * Maximum request body size in bytes
   * @default 1048576 (1MB)
   */
  bodyLimit?: number;

  /**
   * Enable CORS
   * @default false
   */
  cors?: boolean | object;

  /**
   * Enable compression
   * @default false
   */
  compression?: boolean;

  /**
   * Enable automatic response validation
   * @default false
   */
  validateResponses?: boolean;

  /**
   * Enable automatic request validation
   * @default true
   */
  validateRequests?: boolean;
}

/**
 * Interface for HTTP servers
 *
 * Servers manage the HTTP server lifecycle and route registration
 */
export interface IServer {
  /**
   * Get the main router for this server
   */
  readonly router: IRouter;

  /**
   * Register middleware to be applied to all routes
   * @param middleware Middleware function or object
   * @returns This server instance for chaining
   */
  use(middleware: IMiddleware | MiddlewareFunction): IServer;

  /**
   * Register a not found handler for the server
   * @param handler Not found handler function
   * @returns This server instance for chaining
   */
  setNotFoundHandler(handler: NotFoundHandlerFunction): IServer;

  /**
   * Start the server
   * @returns A promise that resolves when the server has started
   */
  start(): Promise<void>;

  /**
   * Stop the server
   * @returns A promise that resolves when the server has stopped
   */
  stop(): Promise<void>;

  /**
   * Get the server address
   * @returns The server address (host:port)
   */
  getAddress(): string;
}
