import {
  context,
  trace,
  Tracer,
  Context,
  propagation,
  SpanKind,
  SpanStatusCode,
} from '@hostedenv/lib_node-telemetry';
import { IConfiguration } from '@hostedenv/lib_node-config';

import { IResponse } from '../../domain/interfaces/IResponse';
import { IRequest, IRequestContext } from '../../domain/interfaces/IRequest';
import { IMiddleware, NextFunction } from '../../domain/interfaces/IMiddleware';

/**
 * Middleware that implements distributed tracing using the telemetry system
 */
export class TracingMiddleware implements IMiddleware {
  private readonly tracer: Tracer;

  /**
   * Create a new TracingMiddleware
   * @param config Configuration instance
   */
  constructor(private readonly config: IConfiguration) {
    this.tracer = trace.getTracer(config.appName(), config.appVersion());
  }

  /**
   * Process a request and create tracing spans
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
    const spanName = `${request.method.toUpperCase()} :: ${request.path}`;
    const parentContext = this.extractTraceContext(request);
    return this.tracer.startActiveSpan(
      spanName,
      {
        kind: SpanKind.SERVER,
        attributes: {
          'http.method': request.method,
          'http.path': request.path,
          'http.request_id': context.requestId,
          'http.client_ip': context.clientIp,
          'http.client_host': context.clientHost,
          'http.client_user_agent': context.userAgent,
        },
      },
      parentContext,
      async span => {
        response = await next(context, request, response);
        response.setHeader('x-trace-id', span.spanContext().traceId);
        response.setHeader('x-span-id', span.spanContext().spanId);
        span.setAttributes({
          'http.status_code': response.statusCode,
          'http.status_class': response.statusClass,
        });
        span.setStatus({
          message: response.statusClass,
          code: response.statusCode < 400 ? SpanStatusCode.OK : SpanStatusCode.ERROR,
        });
        span.end();
        return response;
      },
    );
  }

  /**
   * Extract trace context from incoming request headers
   * @param request The incoming request
   * @returns Context with extracted trace information or active context as fallback
   */
  private extractTraceContext(request: IRequest): Context {
    try {
      const headers: Record<string, string | string[]> = {};
      const traceHeaders = ['x-trace-id', 'x-span-id', 'traceparent', 'tracestate'];
      traceHeaders.forEach(headerName => {
        const headerValue = request.getHeader(headerName);
        if (headerValue !== undefined) {
          headers[headerName] = headerValue;
        }
      });

      return propagation.extract(context.active(), headers, {
        get: (carrier, key) => carrier[key],
        keys: carrier => Object.keys(carrier),
      });
    } catch (error) {
      return context.active();
    }
  }
}
