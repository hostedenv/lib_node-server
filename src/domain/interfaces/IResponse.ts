export type StatusClass = '1xx' | '2xx' | '3xx' | '4xx' | '5xx';

/**
 * Interface representing an HTTP response
 * Abstracts the underlying HTTP response implementation
 */
export interface IResponse {
  /**
   * HTTP status code
   */
  statusCode: number;

  /**
   * HTTP status code class (1xx, 2xx, 3xx, 4xx and 5xx)
   */
  statusClass: StatusClass;

  /**
   * HTTP headers
   */
  headers: Record<string, string | string[]>;

  /**
   * Response body
   */
  body: unknown;

  /**
   * Redirect url
   */
  redirectUrl: string;

  /**
   * Set the HTTP status code
   * @param statusCode HTTP status code
   * @returns This response instance for chaining
   */
  status(statusCode: number): IResponse;

  /**
   * Set a response header
   * @param name Header name
   * @param value Header value
   * @returns This response instance for chaining
   */
  setHeader(name: string, value: string | string[]): IResponse;

  /**
   * Get a response header
   * @param name Header name (case-insensitive)
   * @returns Header value or undefined if not present
   */
  getHeader(name: string): string | string[] | undefined;

  /**
   * Remove a response header
   * @param name Header name
   * @returns This response instance for chaining
   */
  removeHeader(name: string): IResponse;

  /**
   * Send a JSON response
   * Sets Content-Type to application/json
   * @param data Data to send as JSON
   * @returns This response instance for chaining
   */
  json(data: unknown): IResponse;

  /**
   * Send a text response
   * Sets Content-Type to text/plain
   * @param text Text to send
   * @returns This response instance for chaining
   */
  text(text: string): IResponse;

  /**
   * Send an HTML response
   * Sets Content-Type to text/html
   * @param html HTML to send
   * @returns This response instance for chaining
   */
  html(html: string): IResponse;

  /**
   * Send a response with the specified content type
   * @param data Data to send
   * @param contentType Content type
   * @returns This response instance for chaining
   */
  send(data: unknown, contentType?: string): IResponse;

  /**
   * Redirect to another URL
   * @param url URL to redirect to
   * @param statusCode HTTP status code (default: 302)
   * @returns This response instance for chaining
   */
  redirect(url: string, statusCode?: number): IResponse;
}
