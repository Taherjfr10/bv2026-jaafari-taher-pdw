import { SkipApiTransform } from '@common/api/decorator';
import { Public } from '@core/auth/decorator';
import { Controller, Get } from '@nestjs/common';

@Public()
@SkipApiTransform()
@Controller('health')
export class HealthController {
  @Get('live')
  live() {
    return { status: 'ok' };
  }
}
