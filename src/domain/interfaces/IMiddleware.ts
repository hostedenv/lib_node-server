import { IResponse } from './IResponse';
import { IRequest, IRequestContext } from './IRequest';

/**
 * Type definition for the next function
 * Called by middleware to pass control to the next middleware or handler
 */
export type NextFunction = (
  context: IRequestContext,
  request: IRequest,
  response: IResponse,
) => Promise<IResponse>;

/**
 * Interface for HTTP middleware
 *
 * Middleware can process requests before they reach handlers and modify responses
 */
export interface IMiddleware {
  /**
   * Process a request before it reaches the handler
   * @param context The request context
   * @param request The request object
   * @param response
   * @param next Function to call the next middleware or handler
   */
  process(
    context: IRequestContext,
    request: IRequest,
    response: IResponse,
    next: NextFunction,
  ): Promise<IResponse>;
}

/**
 * Type definition for a middleware function
 * Provides a more concise way to define middleware
 */
export type MiddlewareFunction = (
  context: IRequestContext,
  request: IRequest,
  response: IResponse,
  next: NextFunction,
) => Promise<IResponse>;
