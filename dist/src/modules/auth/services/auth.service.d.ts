import { PrismaService } from '../../../prisma/prisma.service';
import { LoginDto } from '../dto/login.dto';
import { RefreshTokenDto } from '../dto/refresh-token.dto';
import { LogoutDto } from '../dto/logout.dto';
import { TokenService } from './token.service';
import { SessionService } from './session.service';
import { AuthResponse } from '../types/auth-response.type';
export declare class AuthService {
    private readonly prisma;
    private readonly tokenService;
    private readonly sessionService;
    constructor(prisma: PrismaService, tokenService: TokenService, sessionService: SessionService);
    private buildAuthResponse;
    login(dto: LoginDto, userAgent?: string | null, ipAddress?: string | null): Promise<AuthResponse>;
    refresh(dto: RefreshTokenDto, userAgent?: string | null, ipAddress?: string | null): Promise<AuthResponse>;
    logout(dto: LogoutDto): Promise<{
        success: true;
    }>;
    me(userId: string): Promise<{
        user: {
            id: string;
            name: string;
            email: string;
            avatarUrl: string | null;
            prefersDarkMode: boolean;
            hideSensitiveByDefault: boolean;
        };
        couple: {
            id: string;
            name: string;
            slug: string;
        } | null;
    }>;
}
