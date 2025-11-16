import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
  constructor(private jwtService: JwtService) {}

  async login(user: any): Promise<{ token: string }> {
    const payload = { sub: user.id, type: user.type };
    return {
      token: this.jwtService.sign(payload),
    };
  }

  async verifyToken(token: string): Promise<any> {
    return this.jwtService.verify(token);
  }
}
