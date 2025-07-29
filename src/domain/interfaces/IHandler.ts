import { IResponse } from './IResponse';
import { IRequest, IRequestContext } from './IRequest';

/**
 * Interface for HTTP request handlers
 * Represents a function that processes an HTTP request and generates a response
 */
export interface IHandler {
  /**
   * Handle an HTTP request
   * @param context The request context
   * @param request The request object
   * @param response
   * @returns A response promise that resolves when the request has been handled
   */
  handle(context: IRequestContext, request: IRequest, response: IResponse): Promise<IResponse>;
}

/**
 * Type definition for a handler function
 * Provides a more concise way to define handlers
 */
export type HandlerFunction = (
  context: IRequestContext,
  request: IRequest,
  response: IResponse,
) => Promise<IResponse>;

/**
 * Not found handler function type
 * Used to handle requests for routes that don't exist
 */
export type NotFoundHandlerFunction = (
  context: IRequestContext,
  request: IRequest,
  response: IResponse,
) => Promise<IResponse>;
