import { Request } from 'express';
import { AuthService } from '../services/auth.service';
import { LoginDto } from '../dto/login.dto';
import { RefreshTokenDto } from '../dto/refresh-token.dto';
import { LogoutDto } from '../dto/logout.dto';
import { AuthenticatedUser } from '../../../common/interfaces/authenticated-user.interface';
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
    login(dto: LoginDto, req: Request): Promise<import("../types/auth-response.type").AuthResponse>;
    refresh(dto: RefreshTokenDto, req: Request): Promise<import("../types/auth-response.type").AuthResponse>;
    logout(dto: LogoutDto): Promise<{
        success: true;
    }>;
    me(user: AuthenticatedUser): Promise<{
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
