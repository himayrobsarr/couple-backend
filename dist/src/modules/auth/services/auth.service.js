"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../../prisma/prisma.service");
const token_service_1 = require("./token.service");
const session_service_1 = require("./session.service");
const bcrypt = __importStar(require("bcrypt"));
let AuthService = class AuthService {
    constructor(prisma, tokenService, sessionService) {
        this.prisma = prisma;
        this.tokenService = tokenService;
        this.sessionService = sessionService;
    }
    async buildAuthResponse(userId, userAgent, ipAddress) {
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
            throw new common_1.UnauthorizedException('User not found or inactive');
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
    async login(dto, userAgent, ipAddress) {
        const user = await this.prisma.user.findUnique({
            where: { email: dto.email.toLowerCase().trim() },
        });
        if (!user || !user.isActive) {
            throw new common_1.UnauthorizedException('Invalid credentials');
        }
        const isValidPassword = await bcrypt.compare(dto.password, user.passwordHash);
        if (!isValidPassword) {
            throw new common_1.UnauthorizedException('Invalid credentials');
        }
        await this.prisma.user.update({
            where: { id: user.id },
            data: { lastLoginAt: new Date() },
        });
        return this.buildAuthResponse(user.id, userAgent, ipAddress);
    }
    async refresh(dto, userAgent, ipAddress) {
        const payload = await this.tokenService.verifyRefreshToken(dto.refreshToken);
        if (payload.type !== 'refresh') {
            throw new common_1.UnauthorizedException('Invalid token type');
        }
        const session = await this.sessionService.validateRefreshToken(payload.sub, dto.refreshToken);
        await this.sessionService.revokeSessionById(session.id);
        return this.buildAuthResponse(payload.sub, userAgent, ipAddress);
    }
    async logout(dto) {
        const payload = await this.tokenService.verifyRefreshToken(dto.refreshToken);
        if (payload.type !== 'refresh') {
            throw new common_1.UnauthorizedException('Invalid token type');
        }
        await this.sessionService.revokeSessionByToken(payload.sub, dto.refreshToken);
        return { success: true };
    }
    async me(userId) {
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
            throw new common_1.UnauthorizedException('User not found or inactive');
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
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        token_service_1.TokenService,
        session_service_1.SessionService])
], AuthService);
//# sourceMappingURL=auth.service.js.map