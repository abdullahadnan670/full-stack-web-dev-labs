import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { SignupDto } from './dto/signup.dto';
export declare class AuthController {
    private readonly authService;
    private readonly logger;
    constructor(authService: AuthService);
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
