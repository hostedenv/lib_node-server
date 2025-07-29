import { ITelemetry } from '@hostedenv/lib_node-telemetry';

import { IResponse } from '../../domain/interfaces/IResponse';
import { IRequest, IRequestContext } from '../../domain/interfaces/IRequest';
import { IMiddleware, NextFunction } from '../../domain/interfaces/IMiddleware';

/**
 * Middleware that records request metrics using the telemetry system
 */
export class MetricsMiddleware implements IMiddleware {
  /**
   * Create a new MetricsMiddleware
   * @param telemetry Telemetry instance for recording metrics
   */
  constructor(private readonly telemetry: ITelemetry) {}

  /**
   * Process a request and record metrics
   * @param context The request context
   * @param request The request object
   * @param response The response object
   * @param next Function to call the next middleware or handler
   */
  async process(
    context: IRequestContext,
    request: IRequest,
    response: IResponse,
    next: NextFunction,
  ): Promise<IResponse> {
    const startTime = Date.now();
    const counter = this.telemetry.getCounter('packages.server.requests');
    const duration = this.telemetry.getHistogram('packages.server.requests.duration');
    const method = request.method;
    const path = request.path;
    response = await next(context, request, response);

    const statusCode = response.statusCode;
    const statusClass = response.statusClass;
    const labels: Record<string, string> = {
      environment: context.environment,
      method: method,
      path: path,
      status_code: statusCode.toString(),
      status_class: statusClass,
    };

    counter.add(1, labels);
    duration.record(Date.now() - startTime, labels);
    return response;
  }
}
