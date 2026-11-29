"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthGuard = void 0;
const common_1 = require("@nestjs/common");
const core_1 = require("@nestjs/core");
const public_decorator_1 = require("../decorators/public.decorator");
let AuthGuard = class AuthGuard {
    reflector;
    logger = new common_1.Logger('RequestFlow');
    constructor(reflector) {
        this.reflector = reflector;
    }
    canActivate(context) {
        const req = context
            .switchToHttp()
            .getRequest();
        const requestId = req.requestId ?? '-';
        const isPublic = this.reflector.getAllAndOverride(public_decorator_1.IS_PUBLIC_KEY, [
            context.getHandler(),
            context.getClass(),
        ]);
        if (isPublic) {
            this.logger.log(`[${requestId}] 2. Guard(AuthGuard) -> Public route allowed`);
            return true;
        }
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            this.logger.warn(`[${requestId}] 2. Guard(AuthGuard) -> Rejected 401 (Please login first)`);
            throw new common_1.UnauthorizedException('Please login first to perform this action');
        }
        const token = authHeader.slice(7).trim();
        try {
            const decoded = JSON.parse(Buffer.from(token, 'base64url').toString('utf8'));
            if (!decoded || !decoded.id || !decoded.email || !decoded.role) {
                throw new Error('Invalid token payload');
            }
            req.user = decoded;
            this.logger.log(`[${requestId}] 2. Guard(AuthGuard) -> Authenticated user #${decoded.id} (${decoded.role})`);
            return true;
        }
        catch {
            this.logger.warn(`[${requestId}] 2. Guard(AuthGuard) -> Rejected 401 (Invalid token)`);
            throw new common_1.UnauthorizedException('Invalid or expired session token');
        }
    }
};
exports.AuthGuard = AuthGuard;
exports.AuthGuard = AuthGuard = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [core_1.Reflector])
], AuthGuard);
//# sourceMappingURL=auth.guard.js.map