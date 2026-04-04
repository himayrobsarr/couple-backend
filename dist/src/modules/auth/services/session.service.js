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
exports.SessionService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../../prisma/prisma.service");
const bcrypt = __importStar(require("bcrypt"));
let SessionService = class SessionService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async createSession(params) {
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
    async validateRefreshToken(userId, refreshToken) {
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
                    throw new common_1.UnauthorizedException('Refresh token expired');
                }
                return session;
            }
        }
        throw new common_1.UnauthorizedException('Invalid refresh token');
    }
    async revokeSessionById(sessionId) {
        return this.prisma.userSession.update({
            where: { id: sessionId },
            data: { revokedAt: new Date() },
        });
    }
    async revokeSessionByToken(userId, refreshToken) {
        const session = await this.validateRefreshToken(userId, refreshToken);
        return this.revokeSessionById(session.id);
    }
};
exports.SessionService = SessionService;
exports.SessionService = SessionService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], SessionService);
//# sourceMappingURL=session.service.js.map