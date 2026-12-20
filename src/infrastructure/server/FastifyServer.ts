import { ILogger, LoggerFactory, LogLevel } from '@hostedenv/lib_node-logger';
import fastify, { FastifyInstance, FastifyServerOptions } from 'fastify';

import { FastifyRouter } from './FastifyRouter';
import { IRouter } from '../../domain/interfaces/IRouter';
import { IServer, ServerConfig } from '../../domain/interfaces/IServer';
import { NotFoundHandlerFunction } from '../../domain/interfaces/IHandler';
import { IMiddleware, MiddlewareFunction } from '../../domain/interfaces/IMiddleware';

/**
 * Fastify implementation of the IServer interface
 */
export class FastifyServer implements IServer {
  private started: boolean = false;
  private readonly config: ServerConfig;
  private readonly fastifyInstance: FastifyInstance;
  private readonly mainRouter: FastifyRouter;
  private readonly logger: ILogger;

  /**
   * Create a new FastifyServer
   * @param config Server configuration
   */
  constructor(config: ServerConfig) {
    this.config = this.applyDefaultConfig(config);

    const fastifyOptions: FastifyServerOptions = {
      logger: this.config.logging,
      bodyLimit: this.config.bodyLimit,
    };

    this.fastifyInstance = fastify(fastifyOptions);
    this.mainRouter = new FastifyRouter(
      config.appName,
      config.appVersion,
      config.environment,
      this.fastifyInstance,
    );
    this.logger = LoggerFactory.createJsonConsoleLogger(LogLevel.INFO);
    this.configurePlugins();
  }

  /**
   * Get the main router for this server
   */
  get router(): IRouter {
    return this.mainRouter;
  }

  /**
   * Register middleware to be applied to all routes
   * @param middleware Middleware function or object
   * @returns This server instance for chaining
   */
  use(middleware: IMiddleware | MiddlewareFunction): IServer {
    this.mainRouter.use(middleware);
    return this;
  }

  /**
   * Register a not found handler for the server
   * @param handler Not found handler function
   * @returns This server instance for chaining
   */
  setNotFoundHandler(handler: NotFoundHandlerFunction): IServer {
    this.mainRouter.setNotFoundHandler(handler);
    return this;
  }

  /**
   * Start the server
   * @returns A promise that resolves when the server has started
   */
  async start(): Promise<void> {
    if (this.started) {
      return;
    }

    try {
      await this.fastifyInstance.listen({
        port: this.config.port || 3000,
        host: this.config.host || '0.0.0.0',
      });

      this.started = true;
      this.logger.info(`server started at ${this.getAddress()}`);
    } catch (error) {
      this.logger.error('failed to start server', error as Error);
      throw error;
    }
  }

  /**
   * Stop the server
   * @returns A promise that resolves when the server has stopped
   */
  async stop(): Promise<void> {
    if (!this.started) {
      return;
    }

    try {
      await this.fastifyInstance.close();
      this.started = false;
      this.logger.info(`server stopped at ${this.getAddress()}`);
    } catch (error) {
      this.logger.error('failed to stop server', error as Error);
      throw error;
    }
  }

  /**
   * Get the server address
   * @returns The server address (host:port)
   */
  getAddress(): string {
    const address = this.fastifyInstance.server.address();
    if (!address) {
      return `${this.config.host || '0.0.0.0'}:${this.config.port || 3000}`;
    }

    if (typeof address === 'string') {
      return address;
    }

    return `${address.address === '::' ? '0.0.0.0' : address.address}:${address.port}`;
  }

  /**
   * Apply default configuration values
   * @param config User-provided configuration
   * @returns Configuration with defaults applied
   * @private
   */
  private applyDefaultConfig(config: ServerConfig): ServerConfig {
    return {
      host: '0.0.0.0',
      port: 3000,
      https: false,
      logging: false,
      bodyParser: true,
      bodyLimit: 1048576,
      cors: false,
      compression: false,
      ...config,
    };
  }

  /**
   * Configure Fastify plugins based on server configuration
   * @private
   */
  private configurePlugins(): void {
    if (this.config.cors) {
      const corsOptions =
        typeof this.config.cors === 'object'
          ? this.config.cors
          : { origin: false };
      void this.fastifyInstance.register(import('@fastify/cors'), corsOptions);
    }

    if (this.config.compression) {
      void this.fastifyInstance.register(import('@fastify/compress'), {
        global: false,
      });
    }
  }
}
