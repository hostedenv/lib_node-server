import { Environment } from '@hostedenv/lib_node-config';
import { FastifyRequest as FastifyRequestType } from 'fastify';

import { HttpMethod } from '../../domain/interfaces/IRouter';
import { IRequest, IRequestContext } from '../../domain/interfaces/IRequest';

/**
 * Adapter for Fastify request objects
 * Implements the IRequest interface
 */
export class FastifyRequest implements IRequest {
  private readonly fastifyRequest: FastifyRequestType;

  /**
   * Create a new FastifyRequest adapter
   * @param request The Fastify request object
   */
  constructor(request: FastifyRequestType) {
    this.fastifyRequest = request;
  }

  /**
   * HTTP request method
   */
  get method(): HttpMethod {
    return this.fastifyRequest.method as HttpMethod;
  }

  /**
   * Request URL path
   */
  get path(): string {
    return this.fastifyRequest.url;
  }

  /**
   * URL query parameters
   */
  get query(): Record<string, string | string[]> {
    return this.fastifyRequest.query as Record<string, string | string[]>;
  }

  /**
   * HTTP headers
   */
  get headers(): Record<string, string | string[]> {
    return this.fastifyRequest.headers as Record<string, string | string[]>;
  }

  /**
   * Request body
   */
  get body(): unknown {
    return this.fastifyRequest.body;
  }

  /**
   * URL parameters
   */
  get params(): Record<string, string> {
    return this.fastifyRequest.params as Record<string, string>;
  }

  /**
   * Get a specific header value
   * @param name Header name (case-insensitive)
   * @returns Header value or undefined if not present
   */
  getHeader(name: string): string | string[] | undefined {
    return this.fastifyRequest.headers[name.toLowerCase()];
  }

  /**
   * Get a specific query parameter
   * @param name Parameter name
   * @returns Parameter value or undefined if not present
   */
  getQuery(name: string): string | string[] | undefined {
    return (this.fastifyRequest.query as Record<string, string | string[]>)[name];
  }

  /**
   * Get a specific URL parameter
   * @param name Parameter name
   * @returns Parameter value or undefined if not present
   */
  getParam(name: string): string | undefined {
    return (this.fastifyRequest.params as Record<string, string>)[name];
  }
}

/**
 * Implementation of the request context
 */
export class RequestContext implements IRequestContext {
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
   * Trace ID for distributed execution tracing
   */
  traceId: string;

  /**
   * Request ID for local execution tracing
   */
  requestId: string;

  /**
   * Represents the IP address of the client making the request.
   *
   * This variable stores the IP address in string format and is commonly used
   * to identify and log the client in applications. The value should comply
   * with standard IPv4 or IPv6 formatting.
   */
  clientIp: string;
  /**
   * Represents the host address of a client.
   * This variable stores the hostname or IP address
   * used to identify the client in a network communication.
   */
  clientHost: string;
  /**
   * A string representing the user agent information of the client.
   *
   * This variable typically contains details about the client's browser, operating system,
   * and device, enabling servers and applications to tailor responses or identify client environments.
   *
   * The format and content of the user agent string vary depending on the client software and device.
   */
  userAgent: string;

  /**
   * Timestamp when the request was received
   */
  timestamp: Date;

  /**
   * Store arbitrary data in the request context
   */
  state: Record<string, unknown> = {};

  /**
   * Constructs an instance of the class with the provided configuration values.
   *
   * @param {string} appName - The name of the application.
   * @param {string} appVersion - The version of the application.
   * @param {Environment} environment - The environment in which the application is running.
   * @param {string} traceId - The unique trace identifier for monitoring or debugging.
   * @param {string} requestId - The unique identifier for the current request.
   * @param {string} [clientIp=''] - The IP address of the client making the request. Default is an empty string.
   * @param {string} [clientHost=''] - The hostname of the client making the request. Default is an empty string.
   * @param {string} [userAgent=''] - The User-Agent string of the client. Default is an empty string.
   * @param {Date} [timestamp=new Date()] - The timestamp of the operation. Default is the current date and time.
   * @return {void}
   */
  constructor(
    appName: string,
    appVersion: string,
    environment: Environment,
    traceId: string,
    requestId: string,
    clientIp: string = '',
    clientHost: string = '',
    userAgent: string = '',
    timestamp: Date = new Date(),
  ) {
    this.appName = appName;
    this.appVersion = appVersion;
    this.environment = environment;
    this.traceId = traceId;
    this.requestId = requestId;
    this.clientIp = clientIp;
    this.clientHost = clientHost;
    this.userAgent = userAgent;
    this.timestamp = timestamp;
  }

  /**
   * Set a value in the request state
   * @param key State key
   * @param value State value
   */
  setState<T>(key: string, value: T): void {
    this.state[key] = value;
  }

  /**
   * Get a value from the request state
   * @param key State key
   * @returns State value or undefined if not present
   */
  getState<T>(key: string): T | undefined {
    return this.state[key] as T;
  }
}
