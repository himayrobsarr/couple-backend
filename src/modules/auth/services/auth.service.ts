import {
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';
import { LoginDto } from '../dto/login.dto';
import { RefreshTokenDto } from '../dto/refresh-token.dto';
import { LogoutDto } from '../dto/logout.dto';
import { TokenService } from './token.service';
import { SessionService } from './session.service';
import { AuthResponse } from '../types/auth-response.type';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly tokenService: TokenService,
    private readonly sessionService: SessionService,
  ) { }

  private async buildAuthResponse(
    userId: string,
    userAgent?: string | null,
    ipAddress?: string | null,
  ): Promise<AuthResponse> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        memberships: {
          include: {
            couple: true,
          },
          orderBy: {
            joinedAt: 'asc',
          },
        },
      },
    });

    if (!user || !user.isActive) {
      throw new UnauthorizedException('User not found or inactive');
    }

    const membership = user.memberships[0] ?? null;
    const couple = membership?.couple ?? null;

    const tokenBasePayload = {
      sub: user.id,
      email: user.email,
      coupleId: couple?.id ?? null,
    };

    const accessToken = await this.tokenService.generateAccessToken(tokenBasePayload);
    const refreshToken = await this.tokenService.generateRefreshToken(tokenBasePayload);

    const refreshDays = 30;
    const expiresAt = new Date(Date.now() + refreshDays * 24 * 60 * 60 * 1000);

    await this.sessionService.createSession({
      userId: user.id,
      refreshToken,
      userAgent,
      ipAddress,
      expiresAt,
    });

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        prefersDarkMode: user.prefersDarkMode,
        hideSensitiveByDefault: user.hideSensitiveByDefault,
      },
      couple: couple
        ? {
          id: couple.id,
          name: couple.name,
          slug: couple.slug,
        }
        : null,
    };
  }

  async login(
    dto: LoginDto,
    userAgent?: string | null,
    ipAddress?: string | null,
  ): Promise<AuthResponse> {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email.toLowerCase().trim() },
    });

    if (!user || !user.isActive) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isValidPassword = await bcrypt.compare(dto.password, user.passwordHash);

    if (!isValidPassword) {
      throw new UnauthorizedException('Invalid credentials');
    }

    await this.prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    return this.buildAuthResponse(user.id, userAgent, ipAddress);
  }

  async refresh(
    dto: RefreshTokenDto,
    userAgent?: string | null,
    ipAddress?: string | null,
  ): Promise<AuthResponse> {
    const payload = await this.tokenService.verifyRefreshToken(dto.refreshToken);

    if (payload.type !== 'refresh') {
      throw new UnauthorizedException('Invalid token type');
    }

    const session = await this.sessionService.validateRefreshToken(
      payload.sub,
      dto.refreshToken,
    );

    await this.sessionService.revokeSessionById(session.id);

    return this.buildAuthResponse(payload.sub, userAgent, ipAddress);
  }

  async logout(dto: LogoutDto): Promise<{ success: true }> {
    const payload = await this.tokenService.verifyRefreshToken(dto.refreshToken);

    if (payload.type !== 'refresh') {
      throw new UnauthorizedException('Invalid token type');
    }

    await this.sessionService.revokeSessionByToken(payload.sub, dto.refreshToken);

    return { success: true };
  }

  async me(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        memberships: {
          include: {
            couple: true,
          },
          orderBy: {
            joinedAt: 'asc',
          },
        },
      },
    });

    if (!user || !user.isActive) {
      throw new UnauthorizedException('User not found or inactive');
    }

    const membership = user.memberships[0] ?? null;
    const couple = membership?.couple ?? null;

    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        avatarUrl: user.avatarUrl,
        prefersDarkMode: user.prefersDarkMode,
        hideSensitiveByDefault: user.hideSensitiveByDefault,
      },
      couple: couple
        ? {
          id: couple.id,
          name: couple.name,
          slug: couple.slug,
        }
        : null,
    };
  }
}