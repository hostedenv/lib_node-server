import { IResponse, StatusClass } from '../../domain/interfaces/IResponse';

/**
 * Adapter for Fastify response objects
 * Implements the IResponse interface
 */
export class FastifyResponse implements IResponse {
  private _statusCode: number = 200;
  private _statusClass: StatusClass = '2xx';
  private _headers: Record<string, string | string[]> = {};
  private _body: unknown = null;
  private _redirectUrl: string = '';

  /**
   * HTTP status code
   */
  get statusCode(): number {
    return this._statusCode;
  }

  /**
   * HTTP status class
   */
  get statusClass(): StatusClass {
    return this._statusClass;
  }

  /**
   * HTTP headers
   */
  get headers(): Record<string, string | string[]> {
    return this._headers;
  }

  /**
   * Response body
   */
  get body(): unknown {
    return this._body;
  }

  /**
   * Redirect url
   */
  get redirectUrl(): string {
    return this._redirectUrl;
  }

  /**
   * Set the HTTP status code
   * @param statusCode HTTP status code
   * @returns This response instance for chaining
   */
  status(statusCode: number): IResponse {
    this._statusCode = statusCode;
    this._statusClass = this.statusClassFromStatus(statusCode);
    return this;
  }

  /**
   * Set a response header
   * @param name Header name
   * @param value Header value
   * @returns This response instance for chaining
   */
  setHeader(name: string, value: string | string[]): IResponse {
    this._headers[name] = value;
    return this;
  }

  /**
   * Get a response header
   * @param name Header name (case-insensitive)
   * @returns Header value or undefined if not present
   */
  getHeader(name: string): string | string[] | undefined {
    const normalizedName = name.toLowerCase();
    for (const key in this._headers) {
      if (key.toLowerCase() === normalizedName) {
        return this._headers[key];
      }
    }
    return undefined;
  }

  /**
   * Remove a response header
   * @param name Header name
   * @returns This response instance for chaining
   */
  removeHeader(name: string): IResponse {
    const normalizedName = name.toLowerCase();
    for (const key in this._headers) {
      if (key.toLowerCase() === normalizedName) {
        delete this._headers[key];
        break;
      }
    }
    return this;
  }

  /**
   * Send a JSON response
   * Sets Content-Type to application/json
   * @param data Data to send as JSON
   * @returns This response instance for chaining
   */
  json(data: unknown): IResponse {
    this._body = data;
    this.setHeader('Content-Type', 'application/json');
    return this;
  }

  /**
   * Send a text response
   * Sets Content-Type to text/plain
   * @param text Text to send
   * @returns This response instance for chaining
   */
  text(text: string): IResponse {
    this._body = text;
    this.setHeader('Content-Type', 'text/plain');
    return this;
  }

  /**
   * Send an HTML response
   * Sets Content-Type to text/html
   * @param html HTML to send
   * @returns This response instance for chaining
   */
  html(html: string): IResponse {
    this._body = html;
    this.setHeader('Content-Type', 'text/html');
    return this;
  }

  /**
   * Send a response with the specified content type
   * @param data Data to send
   * @param contentType Content type
   * @returns This response instance for chaining
   */
  send(data: unknown, contentType?: string): IResponse {
    this._body = data;
    if (contentType) {
      this.setHeader('Content-Type', contentType);
    }
    return this;
  }

  /**
   * Redirect to another URL
   * @param url URL to redirect to
   * @param statusCode HTTP status code (default: 302)
   * @returns This response instance for chaining
   */
  redirect(url: string, statusCode: number = 302): IResponse {
    this._statusCode = statusCode;
    this._statusClass = this.statusClassFromStatus(statusCode);
    this._redirectUrl = url;
    return this;
  }

  private statusClassFromStatus(statusCode: number): StatusClass {
    if (statusCode >= 200 && statusCode < 300) {
      return '2xx';
    }
    if (statusCode >= 300 && statusCode < 400) {
      return '3xx';
    }
    if (statusCode >= 400 && statusCode < 500) {
      return '4xx';
    }
    return '5xx';
  }
}
