import { v4 as uuidV4 } from 'uuid';
import { Environment } from '@hostedenv/lib_node-config';
import { FastifyInstance, FastifyReply } from 'fastify';

import {
  IHandler,
  HandlerFunction,
  NotFoundHandlerFunction,
} from '../../domain/interfaces/IHandler';
import { FastifyResponse } from './FastifyResponse';
import { IResponse } from '../../domain/interfaces/IResponse';
import { FastifyRequest, RequestContext } from './FastifyRequest';
import { HttpMethod, IRouter } from '../../domain/interfaces/IRouter';
import { IRequest, IRequestContext } from '../../domain/interfaces/IRequest';
import { IMiddleware, MiddlewareFunction, NextFunction } from '../../domain/interfaces/IMiddleware';

/**
 * Adapter for Fastify router
 * Implements the IRouter interface
 */
export class FastifyRouter implements IRouter {
  private readonly appName: string;
  private readonly appVersion: string;
  private readonly environment: Environment;
  private readonly fastify: FastifyInstance;
  private readonly prefix: string;
  private readonly middlewares: Array<IMiddleware | MiddlewareFunction> = [];

  constructor(
    appName: string,
    appVersion: string,
    environment: Environment,
    fastify: FastifyInstance,
    prefix: string = '',
    middlewares?: Array<IMiddleware | MiddlewareFunction>,
  ) {
    this.appName = appName;
    this.appVersion = appVersion;
    this.environment = environment;
    this.fastify = fastify;
    this.prefix = prefix;
    this.middlewares = middlewares ?? [];
  }

  /**
   * Register a route for a specific HTTP method
   */
  route(method: HttpMethod, path: string, handler: IHandler | HandlerFunction): IRouter {
    if (method === 'TRACE') {
      return this;
    }
    const fullPath = this.getFullPath(path);
    this.fastify.route({
      method,
      url: fullPath,
      handler: this.createRouteHandler(handler),
    });
    return this;
  }

  /**
   * Create a child router
   */
  createChildRouter(
    prefix: string,
    middlewares?: Array<IMiddleware | MiddlewareFunction>,
  ): IRouter {
    const fullPrefix = this.getFullPath(prefix);
    return new FastifyRouter(
      this.appName,
      this.appVersion,
      this.environment,
      this.fastify,
      fullPrefix,
      middlewares,
    );
  }

  // HTTP method shortcuts
  get(path: string, handler: IHandler | HandlerFunction): IRouter {
    return this.route('GET', path, handler);
  }

  post(path: string, handler: IHandler | HandlerFunction): IRouter {
    return this.route('POST', path, handler);
  }

  put(path: string, handler: IHandler | HandlerFunction): IRouter {
    return this.route('PUT', path, handler);
  }

  delete(path: string, handler: IHandler | HandlerFunction): IRouter {
    return this.route('DELETE', path, handler);
  }

  patch(path: string, handler: IHandler | HandlerFunction): IRouter {
    return this.route('PATCH', path, handler);
  }

  head(path: string, handler: IHandler | HandlerFunction): IRouter {
    return this.route('HEAD', path, handler);
  }

  options(path: string, handler: IHandler | HandlerFunction): IRouter {
    return this.route('OPTIONS', path, handler);
  }

  trace(_path: string, _handler: IHandler | HandlerFunction): IRouter {
    return this;
  }

  /**
   * Register middleware to be applied to all routes
   */
  use(middleware: IMiddleware | MiddlewareFunction): IRouter {
    this.middlewares.push(middleware);
    return this;
  }

  /**
   * Register a not found handler
   */
  setNotFoundHandler(handler: NotFoundHandlerFunction): IRouter {
    this.fastify.setNotFoundHandler(async (req, reply) => {
      const request = this.createRequest(req);
      const context = this.createContext(req);
      let response: IResponse = new FastifyResponse();
      response = await this.executeMiddlewareChain(
        this.middlewares,
        context,
        request,
        response,
        handler,
      );
      this.applyResponseToReply(response, reply);
    });
    return this;
  }

  /**
   * Create request context from Fastify request
   */
  private createContext(req: any): RequestContext {
    const requestId = uuidV4();
    const incomingTraceId = req.headers['x-trace-id'];
    const traceId =
      typeof incomingTraceId === 'string' && /^[A-Za-z0-9._-]{1,128}$/.test(incomingTraceId)
        ? incomingTraceId
        : uuidV4();
    return new RequestContext(this.appName, this.appVersion, this.environment, traceId, requestId);
  }

  /**
   * Create FastifyRequest wrapper
   */
  private createRequest(req: any): FastifyRequest {
    return new FastifyRequest(req);
  }

  /**
   * Apply response to Fastify reply
   */
  private applyResponseToReply(response: IResponse, reply: FastifyReply): void {
    if (!response) {
      return;
    }

    if (response.statusCode) {
      void reply.code(response.statusCode);
    }

    if (response.headers) {
      for (const [name, value] of Object.entries(response.headers)) {
        void reply.header(name, value);
      }
    }

    if (response.redirectUrl) {
      if (!isSafeRedirect(response.redirectUrl)) {
        void reply.code(400).send({ error: 'invalid_redirect' });
        return;
      }
      void reply.redirect(response.redirectUrl);
    }

    void reply.send(response.body);
  }

  /**
   * Execute a handler function or object
   */
  private async executeHandler(
    handler: IHandler | HandlerFunction,
    context: IRequestContext,
    request: IRequest,
    response: IResponse,
  ): Promise<IResponse> {
    return typeof handler === 'function'
      ? handler(context, request, response)
      : handler.handle(context, request, response);
  }

  /**
   * Execute middleware chain
   */
  private async executeMiddlewareChain(
    middlewares: Array<IMiddleware | MiddlewareFunction>,
    context: RequestContext,
    request: FastifyRequest,
    response: IResponse,
    finalHandler: IHandler | HandlerFunction,
  ): Promise<IResponse> {
    let index = 0;
    const next: NextFunction = async (ctx, req, res) => {
      if (index < middlewares.length) {
        const middleware = middlewares[index++];
        if (typeof middleware === 'function') {
          return middleware(ctx, req, res, next);
        } else {
          return middleware.process(ctx, req, res, next);
        }
      } else {
        if (index + 1 < middlewares.length) {
          return next(ctx, req, res);
        }
        return this.executeHandler(finalHandler, ctx, req, res);
      }
    };
    try {
      return await next(context, request, response);
    } catch (error) {
      response.status(500).json({ error: 'Internal Server Error' });
      return response;
    }
  }

  /**
   * Create route handler with common setup
   */
  private createRouteHandler(handler: IHandler | HandlerFunction) {
    return async (req: any, reply: FastifyReply): Promise<void> => {
      const request = this.createRequest(req);
      const context = this.createContext(req);
      let response: IResponse = new FastifyResponse();
      try {
        response = await this.executeMiddlewareChain(
          this.middlewares,
          context,
          request,
          response,
          handler,
        );
        this.applyResponseToReply(response, reply);
      } catch (error) {
        void reply.code(500).send({ error: 'Internal Server Error' });
      }
    };
  }

  /**
   * Get the full path by combining a prefix with a path
   */
  private getFullPath(path: string): string {
    if (!this.prefix) {
      return path;
    }

    const normalizedPath = path && !path.startsWith('/') ? `/${path}` : path;
    return `${this.prefix}${normalizedPath}`;
  }
}

function isSafeRedirect(url: string): boolean {
  return (
    url.startsWith('/') &&
    !url.startsWith('//') &&
    !url.includes('\\') &&
    !url.includes('\n') &&
    !url.includes('\r')
  );
}
