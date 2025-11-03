/**
 * App Controller
 * 
 * Root controller for health checks and basic API info.
 */

import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  getRoot() {
    return {
      message: 'UPB Courses API is running',
      version: '1.0.0',
      endpoints: {
        users: '/users',
        courses: '/courses',
        auth: '/auth',
      },
      docs: 'See SETUP_INSTRUCTIONS.md for API documentation',
    };
  }

  @Get('health')
  healthCheck() {
    return this.appService.healthCheck();
  }
}
