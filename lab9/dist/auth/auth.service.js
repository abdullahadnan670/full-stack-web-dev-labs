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
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const store_storage_service_1 = require("../database/store-storage.service");
let AuthService = class AuthService {
    storage;
    initialUsers = [
        {
            id: 1,
            fullName: 'Demo Customer',
            email: 'user@example.com',
            password: 'password123',
            role: 'USER',
        },
    ];
    constructor(storage) {
        this.storage = storage;
    }
    async signup(dto) {
        const users = await this.storage.read('users', this.initialUsers);
        const email = dto.email.trim().toLowerCase();
        const exists = users.find((u) => u.email === email);
        if (exists) {
            throw new common_1.BadRequestException('Email is already registered');
        }
        const newUser = {
            id: users.reduce((highestId, user) => Math.max(highestId, user.id), 0) + 1,
            fullName: dto.fullName.trim(),
            email,
            password: dto.password,
            role: 'USER',
        };
        await this.storage.write('users', [...users, newUser]);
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
    async login(dto) {
        const users = await this.storage.read('users', this.initialUsers);
        const email = dto.email.trim().toLowerCase();
        const user = users.find((u) => u.email === email && u.password === dto.password);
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
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [store_storage_service_1.StoreStorageService])
], AuthService);
//# sourceMappingURL=auth.service.js.map