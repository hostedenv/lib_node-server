import { IResponse } from '../domain/interfaces/IResponse';
import { IRequest, IRequestContext } from '../domain/interfaces/IRequest';
import { IMiddleware, NextFunction } from '../domain/interfaces/IMiddleware';

export type MiddlewareFunction = (
  context: IRequestContext,
  request: IRequest,
  response: IResponse,
  next: NextFunction,
) => Promise<IResponse>;

/**
 * Manager for middleware registration and execution
 * Provides utilities for working with middleware
 */
export class MiddlewareManager {
  private middlewares: Array<IMiddleware | MiddlewareFunction> = [];

  /**
   * Create middleware that conditionally executes based on a predicate
   * @param predicate Function that determines whether to execute the middleware
   * @param middleware Middleware to execute if the predicate returns true
   * @returns A middleware function that conditionally executes
   */
  static conditional(
    predicate: (request: IRequest, context: IRequestContext) => boolean,
    middleware: IMiddleware | MiddlewareFunction,
  ): MiddlewareFunction {
    return async (
      context: IRequestContext,
      request: IRequest,
      response: IResponse,
      _next: NextFunction,
    ): Promise<IResponse> => {
      if (predicate(request, context)) {
        if (typeof middleware === 'function') {
          return middleware(context, request, response, _next);
        } else {
          return middleware.process(context, request, response, _next);
        }
      } else {
        return response;
      }
    };
  }

  /**
   * Register middleware
   * @param middleware Middleware function or object
   * @returns This manager instance for chaining
   */
  use(middleware: IMiddleware | MiddlewareFunction): MiddlewareManager {
    this.middlewares.push(middleware);
    return this;
  }

  /**
   * Register multiple middlewares
   * @param middlewares Array of middleware functions or objects
   * @returns This manager instance for chaining
   */
  useMany(middlewares: Array<IMiddleware | MiddlewareFunction>): MiddlewareManager {
    this.middlewares.push(...middlewares);
    return this;
  }

  /**
   * Execute the middleware chain
   * @param context The request context
   * @param request The request object
   * @param response
   * @returns A promise that resolves to the first IResponse returned by any middleware, or undefined
   */
  async execute(
    context: IRequestContext,
    request: IRequest,
    response: IResponse,
  ): Promise<IResponse> {
    let index = 0;
    const next: NextFunction = async (
      ctx: IRequestContext,
      req: IRequest,
      res: IResponse,
    ): Promise<IResponse> => {
      if (index >= this.middlewares.length) {
        return res;
      }

      const current = this.middlewares[index++];
      if (typeof current === 'function') {
        response = await current(ctx, req, response, next);
      } else {
        response = await current.process(ctx, req, response, next);
      }
      return response;
    };
    return next(context, request, response);
  }
}
