import { StoreStorageService } from '../database/store-storage.service';
import { LoginDto } from './dto/login.dto';
import { SignupDto } from './dto/signup.dto';
export interface User {
    id: number;
    fullName: string;
    email: string;
    password: string;
    role: string;
}
export declare class AuthService {
    private readonly storage;
    private readonly initialUsers;
    constructor(storage: StoreStorageService);
    signup(dto: SignupDto): Promise<{
        message: string;
        user: {
            id: number;
            fullName: string;
            email: string;
            role: string;
        };
    }>;
    login(dto: LoginDto): Promise<{
        message: string;
        accessToken: string;
        user: {
            id: number;
            email: string;
            fullName: string;
            role: string;
        };
    }>;
}
