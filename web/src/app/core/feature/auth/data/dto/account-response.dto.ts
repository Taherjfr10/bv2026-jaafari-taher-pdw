import { AccountStatus } from '../enum/account-status.enum';

export interface AccountResponseDto {
  id: string;
  status: AccountStatus;
  createdAt: string;
  updatedAt: string;
}
