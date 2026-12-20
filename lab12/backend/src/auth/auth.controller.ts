import { Body, Controller, HttpCode, HttpStatus, Logger, Post } from '@nestjs/common';
import { Public } from '../common/decorators/public.decorator';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { SignupDto } from './dto/signup.dto';

@Controller('auth')
export class AuthController {
  private readonly logger = new Logger('RequestFlow');

  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('signup')
  @HttpCode(HttpStatus.CREATED)
  signup(@Body() dto: SignupDto) {
    this.logger.log('4/5. Pipe(ValidationPipe) passed -> Controller(AuthController.signup)');
    return this.authService.signup(dto);
  }

  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  login(@Body() dto: LoginDto) {
    this.logger.log('4/5. Pipe(ValidationPipe) passed -> Controller(AuthController.login)');
    return this.authService.login(dto);
  }
}
