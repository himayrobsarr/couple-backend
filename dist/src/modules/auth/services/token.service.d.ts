import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { JwtPayload } from '../../../common/interfaces/jwt-payload.interface';
export declare class TokenService {
    private readonly jwtService;
    private readonly configService;
    constructor(jwtService: JwtService, configService: ConfigService);
    generateAccessToken(payload: Omit<JwtPayload, 'type'>): Promise<string>;
    generateRefreshToken(payload: Omit<JwtPayload, 'type'>): Promise<string>;
    verifyRefreshToken(token: string): Promise<JwtPayload>;
}
