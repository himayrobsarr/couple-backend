import { PrismaService } from '../../../prisma/prisma.service';
export declare class SessionService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    createSession(params: {
        userId: string;
        refreshToken: string;
        userAgent?: string | null;
        ipAddress?: string | null;
        expiresAt: Date;
    }): Promise<{
        id: string;
        createdAt: Date;
        userId: string;
        refreshTokenHash: string;
        userAgent: string | null;
        ipAddress: string | null;
        expiresAt: Date;
        revokedAt: Date | null;
    }>;
    validateRefreshToken(userId: string, refreshToken: string): Promise<{
        id: string;
        createdAt: Date;
        userId: string;
        refreshTokenHash: string;
        userAgent: string | null;
        ipAddress: string | null;
        expiresAt: Date;
        revokedAt: Date | null;
    }>;
    revokeSessionById(sessionId: string): Promise<{
        id: string;
        createdAt: Date;
        userId: string;
        refreshTokenHash: string;
        userAgent: string | null;
        ipAddress: string | null;
        expiresAt: Date;
        revokedAt: Date | null;
    }>;
    revokeSessionByToken(userId: string, refreshToken: string): Promise<{
        id: string;
        createdAt: Date;
        userId: string;
        refreshTokenHash: string;
        userAgent: string | null;
        ipAddress: string | null;
        expiresAt: Date;
        revokedAt: Date | null;
    }>;
}
