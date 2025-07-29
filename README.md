# Node Server Library

A clean architecture HTTP server library for Node.js applications using Fastify under the hood. This library provides a simple, clean API for creating HTTP servers following clean architecture principles and interface segregation.

## Features

- 🏗️ **Clean Architecture**: Follows clean architecture principles with clear separation of concerns
- 🔌 **Interface-Based**: All components are defined by interfaces, making them easily replaceable
- 🚀 **Fastify-Powered**: Uses Fastify under the hood for high performance
- 🧩 **Middleware Support**: Flexible middleware system for request/response processing
- 🌲 **Hierarchical Routing**: Support for nested routers with path prefixes
- 🔍 **Request Context**: Built-in request context for storing request-specific data
- 🔄 **Request/Response Abstraction**: Clean abstractions over HTTP requests and responses
- 🛡️ **Error Handling**: Comprehensive error handling with custom error handlers
- 📊 **Telemetry Integration**: Built-in support for logging and telemetry

## Installation

```bash
npm install @hostedenv/lib_node-server
# or
yarn add @hostedenv/lib_node-server
# or
pnpm add @hostedenv/lib_node-server
```

## Dependencies

This library requires the following peer dependencies:

- `@hostedenv/lib_node-logger`: For logging
- `@hostedenv/lib_node-telemetry`: For telemetry and tracing

## Quick Start

```typescript
import { ServerFactory } from '@hostedenv/lib_node-server';
import { logger } from './your-logger';
import { telemetry } from './your-telemetry';

// Create a server
const server = ServerFactory.createSimple(logger, telemetry, 3000, 'localhost');

// Define a route
server.router.get('/hello', async (context, request) => {
  const name = request.getQuery('name') || 'World';
  return server.router.getRawRouter().reply.json({
    message: `Hello, ${name}!`,
    requestId: context.requestId
  });
});

// Start the server
async function start() {
  await server.start();
  console.log(`Server running at ${server.getAddress()}`);
}

start().catch(console.error);
```

## Core Concepts

### Server

The server is the main entry point for the library. It manages the HTTP server lifecycle and route registration.

```typescript
// Create a server with custom configuration
const server = ServerFactory.create({
  port: 3000,
  host: 'localhost',
  https: false,
  logging: true,
  bodyParser: true,
  cors: true,
  compression: true
}, logger, telemetry);

// Or create a simple server with minimal configuration
const simpleServer = ServerFactory.createSimple(logger, telemetry);

// Start the server
await server.start();

// Stop the server
await server.stop();
```

### Router

Routers manage routes and their handlers. You can create child routers for organizing routes.

```typescript
// Get the main router
const router = server.router;

// Create a child router
const apiRouter = router.createChildRouter('/api');
const v1Router = apiRouter.createChildRouter('/v1');

// Register routes
v1Router.get('/users', async (context, request) => {
  // Handle GET /api/v1/users
  return v1Router.getRawRouter().reply.json({ users: [] });
});
```

### Handlers

Handlers process HTTP requests and generate responses. They can be defined as functions or classes.

```typescript
// Function handler
const helloHandler = async (context, request) => {
  return router.getRawRouter().reply.json({ message: 'Hello, World!' });
};

// Class handler
class UserHandler implements IHandler {
  async handle(context, request) {
    return router.getRawRouter().reply.json({ user: { id: 1, name: 'User' } });
  }
}

// Register handlers
router.get('/hello', helloHandler);
router.get('/user', new UserHandler());
```

### Middleware

Middleware can process requests before they reach handlers and modify responses. They can be defined as functions or classes.

```typescript
// Function middleware
const loggingMiddleware = async (context, request, next) => {
  console.log(`Request: ${request.method} ${request.path}`);
  const response = await next(context, request);
  console.log(`Response: ${response.statusCode}`);
  return response;
};

// Class middleware
class AuthMiddleware implements IMiddleware {
  async process(context, request, next) {
    // Validate authentication
    if (!isAuthenticated(request)) {
      return router.getRawRouter().reply.json({ error: 'Unauthorized' }, 401);
    }
    return next(context, request);
  }
}

// Register global middleware
server.use(loggingMiddleware);
server.use(new AuthMiddleware());

// Register route-specific middleware
router.get('/protected', handler, {
  middlewares: [new AuthMiddleware()]
});
```

### Error Handling

You can register custom error handlers for handling exceptions.

```typescript
// Define an error handler
const errorHandler = async (context, request, error) => {
  console.error(`Error: ${error.message}`);
  return router.getRawRouter().reply.json({
    error: {
      message: error.message,
      requestId: context.requestId
    }
  }, 500);
};

// Register the error handler
server.setErrorHandler(errorHandler);
```

### Not Found Handling

You can register custom not found handlers for handling requests to non-existent routes.

```typescript
// Define a not found handler
const notFoundHandler = async (context, request) => {
  return router.getRawRouter().reply.json({
    error: {
      message: `Route not found: ${request.method} ${request.path}`,
      requestId: context.requestId
    }
  }, 404);
};

// Register the not found handler
server.setNotFoundHandler(notFoundHandler);
```

## Examples

Check out the [examples directory](src/presentation/examples) for more detailed examples:

- [Basic Server](src/presentation/examples/basic-server.ts): A simple HTTP server with routes
- [Middleware](src/presentation/examples/middleware-example.ts): Using middleware for request/response processing
- [Error Handling and Child Routers](src/presentation/examples/error-handling-and-child-routers.ts): Error handling and organizing routes with child routers

## API Reference

### Interfaces

- `IServer`: Interface for HTTP servers
- `IRouter`: Interface for HTTP routers
- `IHandler`: Interface for HTTP request handlers
- `IMiddleware`: Interface for HTTP middleware
- `IRequest`: Interface for HTTP requests
- `IResponse`: Interface for HTTP responses
- `IRequestContext`: Interface for request context

### Factory Functions

- `ServerFactory.create(config, logger, telemetry)`: Create a server with custom configuration
- `ServerFactory.createSimple(logger, telemetry, port, host)`: Create a server with minimal configuration
- `initServer(config, logger, telemetry)`: Initialize the default server instance
- `getServer()`: Get the default server instance
- `stopServer()`: Stop the default server instance

### Utility Classes

- `MiddlewareManager`: Utility for managing middleware
- `RouterManager`: Utility for managing routers

## License

This project is licensed under the [MIT License](LICENSE).