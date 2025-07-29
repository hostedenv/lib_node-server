import { IMiddleware, MiddlewareFunction } from './IMiddleware';
import { HandlerFunction, IHandler, NotFoundHandlerFunction } from './IHandler';

/**
 * HTTP methods supported by the router
 */
export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH' | 'HEAD' | 'OPTIONS' | 'TRACE';

/**
 * Interface for HTTP routers
 *
 * Routers manage routes and their handlers
 */
export interface IRouter {
  /**
   * Register a route for a specific HTTP method
   * @param method HTTP method
   * @param path Route path
   * @param handler Handler function or object
   * @returns This router instance for chaining
   */
  route(method: HttpMethod, path: string, handler: IHandler | HandlerFunction): IRouter;

  /**
   * Create a child router for a specific path prefix
   * @param prefix Path prefix for the child router
   * @param middlewares
   * @returns A new router instance
   */
  createChildRouter(prefix: string, middlewares?: Array<IMiddleware | MiddlewareFunction>): IRouter;

  /**
   * Register a GET route
   * @param path Route path
   * @param handler Handler function or object
   * @returns This router instance for chaining
   */
  get(path: string, handler: IHandler | HandlerFunction): IRouter;

  /**
   * Register a POST route
   * @param path Route path
   * @param handler Handler function or object
   * @returns This router instance for chaining
   */
  post(path: string, handler: IHandler | HandlerFunction): IRouter;

  /**
   * Register a PUT route
   * @param path Route path
   * @param handler Handler function or object
   * @returns This router instance for chaining
   */
  put(path: string, handler: IHandler | HandlerFunction): IRouter;

  /**
   * Register a DELETE route
   * @param path Route path
   * @param handler Handler function or object
   * @returns This router instance for chaining
   */
  delete(path: string, handler: IHandler | HandlerFunction): IRouter;

  /**
   * Register a PATCH route
   * @param path Route path
   * @param handler Handler function or object
   * @returns This router instance for chaining
   */
  patch(path: string, handler: IHandler | HandlerFunction): IRouter;

  /**
   * Register middleware to be applied to all routes in this router
   * @param middleware Middleware function or object
   * @returns This router instance for chaining
   */
  use(middleware: IMiddleware | MiddlewareFunction): IRouter;

  /**
   * Register a not found handler for this router
   * @param handler Not found handler function
   * @returns This router instance for chaining
   */
  setNotFoundHandler(handler: NotFoundHandlerFunction): IRouter;
}
