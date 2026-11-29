"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
let AuthService = class AuthService {
    users = [
        {
            id: 1,
            fullName: 'Demo Customer',
            email: 'user@example.com',
            password: 'password123',
            role: 'USER',
        },
    ];
    signup(dto) {
        const email = dto.email.trim().toLowerCase();
        const exists = this.users.find((u) => u.email === email);
        if (exists) {
            throw new common_1.BadRequestException('Email is already registered');
        }
        const newUser = {
            id: this.users.length + 1,
            fullName: dto.fullName.trim(),
            email,
            password: dto.password,
            role: 'USER',
        };
        this.users.push(newUser);
        return {
            message: 'Account registered successfully',
            user: {
                id: newUser.id,
                fullName: newUser.fullName,
                email: newUser.email,
                role: newUser.role,
            },
        };
    }
    login(dto) {
        const email = dto.email.trim().toLowerCase();
        const user = this.users.find((u) => u.email === email && u.password === dto.password);
        if (!user) {
            throw new common_1.UnauthorizedException('Invalid email or password');
        }
        const tokenPayload = {
            id: user.id,
            email: user.email,
            fullName: user.fullName,
            role: user.role,
        };
        const accessToken = Buffer.from(JSON.stringify(tokenPayload), 'utf8').toString('base64url');
        return {
            message: 'Successfully logged in',
            accessToken,
            user: tokenPayload,
        };
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)()
], AuthService);
//# sourceMappingURL=auth.service.js.map