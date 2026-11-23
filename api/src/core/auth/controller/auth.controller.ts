import {
  Body,
  Controller,
  Header,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Res,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { ApiCodeResponse } from '@common/api/data/enum/api-code-response.enum';
import { ApiEnvelopeResponse } from '@common/api/decorator/api-envelope-response.decorator';
import { ApiSuccessCode } from '@common/api/decorator/api-success-code.decorator';
import { CurrentAuth } from '../decorator/current-auth.decorator';
import { Public } from '../decorator/public.decorator';
import type { AuthContext } from '../data/model/auth-context';
import { LoginRequestDto } from '../data/dto/request/login-request.dto';
import { RegisterRequestDto } from '../data/dto/request/register-request.dto';
import { LoginResponseDto } from '../data/dto/response/login-response.dto';
import { RegistrationResponseDto } from '../data/dto/response/registration-response.dto';
import { AuthSessionResponseDto } from '../data/dto/response/auth-session-response.dto';
import { AuthService } from '../service/auth.service';
import { AuthCookieService } from '../service/auth-cookie.service';
import {
  RefreshTokenService,
  RotatedRefresh,
} from '../service/refresh-token.service';
import { TokenCryptoService } from '../service/token-crypto.service';

@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly cookies: AuthCookieService,
    private readonly refreshTokens: RefreshTokenService,
    private readonly tokenCrypto: TokenCryptoService,
  ) {}

  @Post('register')
  @Public()
  @HttpCode(HttpStatus.CREATED)
  @Header('Cache-Control', 'no-store')
  @ApiSuccessCode(ApiCodeResponse.AuthRegistrationSuccess)
  @ApiEnvelopeResponse(RegistrationResponseDto, { status: HttpStatus.CREATED })
  register(@Body() dto: RegisterRequestDto): Promise<RegistrationResponseDto> {
    return this.authService.register(dto);
  }

  @Post('login')
  @Public()
  @HttpCode(HttpStatus.OK)
  @Header('Cache-Control', 'no-store')
  @Throttle({ global: { limit: 10, ttl: 60_000 } })
  @ApiSuccessCode(ApiCodeResponse.AuthLoginSuccess)
  @ApiEnvelopeResponse(LoginResponseDto, { status: HttpStatus.OK })
  async login(
    @Body() dto: LoginRequestDto,
    @Res({ passthrough: true }) response: Response,
  ): Promise<LoginResponseDto> {
    const session = await this.authService.login(dto);
    this.cookies.setAccessCookie(response, session.accessToken);
    this.cookies.setRefreshCookie(
      response,
      session.refreshToken,
      session.refreshExpiresAt,
    );
    this.cookies.setCsrfCookie(
      response,
      session.csrfToken,
      session.refreshExpiresAt,
    );
    return {
      accountId: session.accountId,
      email: dto.email,
      authenticated: true,
    };
  }

  @Post('refresh')
  @Public()
  @HttpCode(HttpStatus.OK)
  @Header('Cache-Control', 'no-store')
  @Throttle({ global: { limit: 30, ttl: 60_000 } })
  @ApiSuccessCode(ApiCodeResponse.AuthRefreshSuccess)
  @ApiEnvelopeResponse(AuthSessionResponseDto, { status: HttpStatus.OK })
  async refresh(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<AuthSessionResponseDto> {
    const rotated: RotatedRefresh = await this.refreshTokens.rotate(request);
    const accessToken = this.tokenCrypto.signAccessToken(
      rotated.accountId,
      rotated.sessionId,
      rotated.accessVersion,
    );
    this.cookies.setAccessCookie(response, accessToken);
    this.cookies.setRefreshCookie(
      response,
      rotated.refreshToken,
      rotated.refreshExpiresAt,
    );
    return { accountId: rotated.accountId, authenticated: true };
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @Header('Cache-Control', 'no-store')
  @Throttle({ global: { limit: 10, ttl: 60_000 } })
  @ApiSuccessCode(ApiCodeResponse.AuthLogoutSuccess)
  @ApiEnvelopeResponse(AuthSessionResponseDto, { status: HttpStatus.OK })
  async logout(
    @CurrentAuth() auth: AuthContext,
    @Res({ passthrough: true }) response: Response,
  ): Promise<AuthSessionResponseDto> {
    await this.authService.logout(auth);
    this.cookies.clearAuthCookies(response);
    return { accountId: auth.accountId, authenticated: false };
  }

  @Post('logout-all')
  @HttpCode(HttpStatus.OK)
  @Header('Cache-Control', 'no-store')
  @Throttle({ global: { limit: 10, ttl: 60_000 } })
  @ApiSuccessCode(ApiCodeResponse.AuthLogoutAllSuccess)
  @ApiEnvelopeResponse(AuthSessionResponseDto, { status: HttpStatus.OK })
  async logoutAll(
    @CurrentAuth() auth: AuthContext,
    @Res({ passthrough: true }) response: Response,
  ): Promise<AuthSessionResponseDto> {
    await this.authService.logoutAll(auth);
    this.cookies.clearAuthCookies(response);
    return { accountId: auth.accountId, authenticated: false };
  }
}
