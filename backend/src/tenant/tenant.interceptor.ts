import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { TenantContext } from './tenant-context';

/**
 * TenantInterceptor wraps the entire request lifecycle inside
 * TenantContext.runWithTenant so that the Prisma extension
 * can automatically scope queries to the current tenant.
 *
 * This interceptor MUST run after TenantGuard (which validates
 * the tenant and attaches tenantId to the request).
 */
@Injectable()
export class TenantInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const tenantId = request.tenantId as string | undefined;

    if (!tenantId) {
      // No tenant in context — pass through and let the service layer fail
      return next.handle();
    }

    // Wrap the entire request handling in the tenant context
    return new Observable((subscriber) => {
      void TenantContext.runWithTenant(tenantId, async () => {
        try {
          const result = await next.handle().toPromise();
          subscriber.next(result);
          subscriber.complete();
        } catch (error) {
          subscriber.error(error);
        }
      });
    });
  }
}
