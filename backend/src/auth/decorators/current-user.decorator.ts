/**
 * Current User Decorator
 * 
 * Extract the current authenticated user from the request.
 * Usage: @CurrentUser() user: User
 */

import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export const CurrentUser = createParamDecorator(
  (data: unknown, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    return request.user;
  },
);
