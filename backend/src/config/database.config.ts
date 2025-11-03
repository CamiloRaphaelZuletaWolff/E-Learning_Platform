/**
 * Database Configuration
 * 
 * Configures MongoDB connection with Mongoose.
 * Uses environment variables for connection string and options.
 */

import { ConfigService } from '@nestjs/config';
import { MongooseModuleOptions } from '@nestjs/mongoose';

export const getDatabaseConfig = (
  configService: ConfigService,
): MongooseModuleOptions => {
  const uri = configService.get<string>('MONGODB_URI');

  if (!uri) {
    throw new Error(
      'MONGODB_URI is not defined in environment variables. ' +
      'Please check your .env file.'
    );
  }

  return {
    uri,
    // Connection options for better performance and reliability
    retryAttempts: 3,
    retryDelay: 1000,
    connectionFactory: (connection) => {
      connection.on('connected', () => {
        console.log('✅ MongoDB connected successfully');
      });
      connection.on('disconnected', () => {
        console.log('⚠️  MongoDB disconnected');
      });
      connection.on('error', (error) => {
        console.error('❌ MongoDB connection error:', error);
      });
      return connection;
    },
  };
};
