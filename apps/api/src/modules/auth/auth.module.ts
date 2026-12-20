import { Global, Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { PermissionGuard, SessionAuthGuard } from './auth.guards';
import { AuthService } from './auth.service';

@Global()
@Module({
  controllers: [AuthController],
  providers: [AuthService, SessionAuthGuard, PermissionGuard],
  exports: [AuthService, SessionAuthGuard, PermissionGuard],
})
export class AuthModule {}
