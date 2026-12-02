import { SetMetadata } from '@nestjs/common';

export const ROLES_KEY = 'roles';

export type UserRole =
  | 'YOUTH'
  | 'ORGANIZATION'
  | 'MENTOR'
  | 'ADMIN';

export const Roles = (...roles: UserRole[]) =>
  SetMetadata(ROLES_KEY, roles);
