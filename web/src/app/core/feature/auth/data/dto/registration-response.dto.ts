import { AccountStatus } from '../enum/account-status.enum';

export interface RegistrationResponseDto {
  accountId: string;
  email: string;
  status: AccountStatus;
  emailVerified: boolean;
  createdAt: string;
}
