import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { AuthUserSummary } from '@vyora/shared-types';
import { CurrentUser, RequirePermissions } from '../auth/auth.decorators';
import { PermissionGuard, SessionAuthGuard } from '../auth/auth.guards';
import { CreatePaymentRecordDto, PaymentsService, UpdatePaymentStatusDto } from './payments.service';

@Controller('admin/payments')
@UseGuards(SessionAuthGuard, PermissionGuard)
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Get('gateway-status')
  @RequirePermissions('payments:read')
  getGatewayStatus() {
    return this.paymentsService.getGatewayStatus();
  }

  @Get()
  @RequirePermissions('payments:read')
  listRecords(
    @Query('projectId') projectId?: string,
    @Query('inquiryId') inquiryId?: string,
  ) {
    return this.paymentsService.listRecords(projectId, inquiryId);
  }

  @Post()
  @RequirePermissions('payments:write')
  createRecord(@Body() dto: CreatePaymentRecordDto, @CurrentUser() user: AuthUserSummary) {
    return this.paymentsService.createRecord(dto, user);
  }

  @Patch(':id')
  @RequirePermissions('payments:write')
  updateStatus(
    @Param('id') id: string,
    @Body() dto: UpdatePaymentStatusDto,
    @CurrentUser() user: AuthUserSummary,
  ) {
    return this.paymentsService.updateStatus(id, dto, user);
  }
}
