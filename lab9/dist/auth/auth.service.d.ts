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
    private users;
    signup(dto: SignupDto): {
        message: string;
        user: {
            id: number;
            fullName: string;
            email: string;
            role: string;
        };
    };
    login(dto: LoginDto): {
        message: string;
        accessToken: string;
        user: {
            id: number;
            email: string;
            fullName: string;
            role: string;
        };
    };
}
