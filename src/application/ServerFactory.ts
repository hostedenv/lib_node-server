import { IServer, ServerConfig } from '../domain/interfaces/IServer';
import { FastifyServer } from '../infrastructure/server/FastifyServer';

/**
 * Factory for creating and initializing server instances
 */
export class ServerFactory {
  /**
   * Create and initialize a new server instance
   * @param config Server configuration options
   * @returns Initialized server instance
   */
  static create(config: ServerConfig): IServer {
    return new FastifyServer(config);
  }
}

/**
 * Default singleton instance of server
 * Useful for applications that want a global server instance
 */
let defaultServer: IServer | null = null;

/**
 * Initialize the default server instance
 * @param config Server configuration options
 * @returns The initialized default server instance
 */
export function initServer(config: ServerConfig): IServer {
  if (defaultServer) {
    return defaultServer;
  }

  defaultServer = ServerFactory.create(config);
  return defaultServer;
}

/**
 * Get the default server instance
 * @throws Error if the default server instance has not been initialized
 * @returns The default server instance
 */
export function getServer(): IServer {
  if (!defaultServer) {
    throw new Error('Server has not been initialized. Call initServer first.');
  }

  return defaultServer;
}

/**
 * Stop the default server instance
 */
export async function stopServer(): Promise<void> {
  if (defaultServer) {
    await defaultServer.stop();
    defaultServer = null;
  }
}
