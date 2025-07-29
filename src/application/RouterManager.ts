import { HttpMethod, IRouter } from '../domain/interfaces/IRouter';
import { HandlerFunction, IHandler } from '../domain/interfaces/IHandler';
import { IMiddleware, MiddlewareFunction } from '../domain/interfaces/IMiddleware';

/**
 * Manager for router registration and organization
 * Provides utilities for working with routers and routes
 */
export class RouterManager {
  private routers: Map<string, IRouter> = new Map();
  private readonly mainRouter: IRouter;

  /**
   * Create a new RouterManager
   * @param mainRouter The main router instance
   */
  constructor(mainRouter: IRouter) {
    this.mainRouter = mainRouter;
    this.routers.set('/', mainRouter);
  }

  /**
   * Register a child router with a path prefix
   * @param prefix Path prefix for the child router
   * @param router Router instance
   * @returns This manager instance for chaining
   */
  registerRouter(prefix: string, router: IRouter): RouterManager {
    this.routers.set(prefix, router);
    return this;
  }

  /**
   * Create and register a child router with a path prefix
   * @param prefix Path prefix for the child router
   * @returns The newly created router instance
   */
  createRouter(prefix: string): IRouter {
    const router = this.mainRouter.createChildRouter(prefix);
    this.routers.set(prefix, router);
    return router;
  }

  /**
   * Get a router by its path prefix
   * @param prefix Path prefix of the router
   * @returns The router instance or undefined if not found
   */
  getRouter(prefix: string): IRouter | undefined {
    return this.routers.get(prefix);
  }

  /**
   * Get the main router
   * @returns The main router instance
   */
  getMainRouter(): IRouter {
    return this.mainRouter;
  }

  /**
   * Register a route on the main router
   * @param method HTTP method
   * @param path Route path
   * @param handler Handler function or object
   * @returns This manager instance for chaining
   */
  route(method: HttpMethod, path: string, handler: IHandler | HandlerFunction): RouterManager {
    this.mainRouter.route(method, path, handler);
    return this;
  }

  /**
   * Register a GET route on the main router
   * @param path Route path
   * @param handler Handler function or object
   * @returns This manager instance for chaining
   */
  get(path: string, handler: IHandler | HandlerFunction): RouterManager {
    this.mainRouter.get(path, handler);
    return this;
  }

  /**
   * Register a POST route on the main router
   * @param path Route path
   * @param handler Handler function or object
   * @returns This manager instance for chaining
   */
  post(path: string, handler: IHandler | HandlerFunction): RouterManager {
    this.mainRouter.post(path, handler);
    return this;
  }

  /**
   * Register a PUT route on the main router
   * @param path Route path
   * @param handler Handler function or object
   * @returns This manager instance for chaining
   */
  put(path: string, handler: IHandler | HandlerFunction): RouterManager {
    this.mainRouter.put(path, handler);
    return this;
  }

  /**
   * Register a DELETE route on the main router
   * @param path Route path
   * @param handler Handler function or object
   * @returns This manager instance for chaining
   */
  delete(path: string, handler: IHandler | HandlerFunction): RouterManager {
    this.mainRouter.delete(path, handler);
    return this;
  }

  /**
   * Register a PATCH route on the main router
   * @param path Route path
   * @param handler Handler function or object
   * @returns This manager instance for chaining
   */
  patch(path: string, handler: IHandler | HandlerFunction): RouterManager {
    this.mainRouter.patch(path, handler);
    return this;
  }

  /**
   * Register middleware on the main router
   * @param middleware Middleware function or object
   * @returns This manager instance for chaining
   */
  use(middleware: IMiddleware | MiddlewareFunction): RouterManager {
    this.mainRouter.use(middleware);
    return this;
  }
}
