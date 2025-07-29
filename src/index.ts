/**
 * Node Server - A clean architecture HTTP server library for Node.js
 *
 * This library provides a clean, simple API for creating HTTP servers in Node.js applications
 * using Fastify under the hood. It follows clean architecture principles and interface segregation.
 */

// Core interfaces
export { IResponse } from './domain/interfaces/IResponse';
export { IRouter, HttpMethod } from './domain/interfaces/IRouter';
export { IServer, ServerConfig } from './domain/interfaces/IServer';
export { IRequest, IRequestContext } from './domain/interfaces/IRequest';
export { IMiddleware, MiddlewareFunction, NextFunction } from './domain/interfaces/IMiddleware';
export { IHandler, HandlerFunction, NotFoundHandlerFunction } from './domain/interfaces/IHandler';

// Factory and utility functions
export { ServerFactory, initServer, getServer, stopServer } from './application/ServerFactory';

export { RouterManager } from './application/RouterManager';
export { MiddlewareManager } from './application/MiddlewareManager';

// Concrete implementations (for advanced usage)
export { FastifyRouter } from './infrastructure/server/FastifyRouter';
export { FastifyServer } from './infrastructure/server/FastifyServer';
export { FastifyResponse } from './infrastructure/server/FastifyResponse';
export { FastifyRequest, RequestContext } from './infrastructure/server/FastifyRequest';

// Server middlewares
export { TracingMiddleware } from './infrastructure/middlewares/TracingMiddleware';
export { MetricsMiddleware } from './infrastructure/middlewares/MetricsMiddleware';
