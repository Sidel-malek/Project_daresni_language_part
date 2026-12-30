import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { AuthService } from 'src/auth/auth.service';

@Injectable()
export class AdminGuard implements CanActivate {
  constructor(private readonly authService: AuthService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const payload = this.authService.verifyToken(request.headers.authorization);

    if (!(await this.authService.verifyUserRole(payload.id, 'admin'))) {
      throw new ForbiddenException('Forbidden');
    }

    request.user = payload;
    return true;
  }
}
