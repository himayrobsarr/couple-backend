import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';
import * as bcrypt from 'bcrypt';

@Injectable()
export class SessionService {
  constructor(private readonly prisma: PrismaService) { }

  async createSession(params: {
    userId: string;
    refreshToken: string;
    userAgent?: string | null;
    ipAddress?: string | null;
    expiresAt: Date;
  }) {
    const refreshTokenHash = await bcrypt.hash(params.refreshToken, 10);

    return this.prisma.userSession.create({
      data: {
        userId: params.userId,
        refreshTokenHash,
        userAgent: params.userAgent ?? null,
        ipAddress: params.ipAddress ?? null,
        expiresAt: params.expiresAt,
      },
    });
  }

  async validateRefreshToken(userId: string, refreshToken: string) {
    const sessions = await this.prisma.userSession.findMany({
      where: {
        userId,
        revokedAt: null,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    for (const session of sessions) {
      const isMatch = await bcrypt.compare(refreshToken, session.refreshTokenHash);
      if (isMatch) {
        if (session.expiresAt.getTime() < Date.now()) {
          throw new UnauthorizedException('Refresh token expired');
        }
        return session;
      }
    }

    throw new UnauthorizedException('Invalid refresh token');
  }

  async revokeSessionById(sessionId: string) {
    return this.prisma.userSession.update({
      where: { id: sessionId },
      data: { revokedAt: new Date() },
    });
  }

  async revokeSessionByToken(userId: string, refreshToken: string) {
    const session = await this.validateRefreshToken(userId, refreshToken);
    return this.revokeSessionById(session.id);
  }
}       