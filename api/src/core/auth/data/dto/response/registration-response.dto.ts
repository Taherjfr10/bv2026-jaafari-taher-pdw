import { ApiProperty } from '@nestjs/swagger';
import { AccountStatus } from '@core/account/data/enum/account-status.enum';

export class RegistrationResponseDto {
  @ApiProperty({ example: '01JZ0000000000000000000000' })
  accountId!: string;

  @ApiProperty({ example: 'nicolas@example.com' })
  email!: string;

  @ApiProperty({ enum: AccountStatus })
  status!: AccountStatus;

  @ApiProperty({ example: false })
  emailVerified!: boolean;

  @ApiProperty({ example: '2026-11-16T18:00:00.000Z' })
  createdAt!: string;
}
