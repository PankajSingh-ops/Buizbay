import { Controller, Post, Body, UseGuards, Get, Req, Res, UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { Public } from './decorators/public.decorator.js';
import { GoogleOAuthGuard } from './guards/google-oauth.guard.js';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Public()
  @Post('login')
  async login(@Body() body: any) {
    const user = await this.authService.validateUser(body.email, body.password);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }
    const data = await this.authService.login(user);
    return { success: true, data };
  }

  @Public()
  @Post('register')
  async register(@Body() body: any) {
    const data = await this.authService.register(body);
    return { success: true, data };
  }

  @Public()
  @Post('google')
  async googleLogin(@Body() body: any) {
    if (!body.email) {
      throw new UnauthorizedException('Google profile email is required');
    }

    const user = await this.authService.validateGoogleUser({
      email: body.email,
      name: body.name ?? body.email,
    });
    const data = await this.authService.login(user);
    return { success: true, data };
  }

  @Public()
  @Get('google')
  @UseGuards(GoogleOAuthGuard)
  async googleAuth(@Req() req: any) {
    // Initiates the Google OAuth flow
  }

  @Public()
  @Get('google/callback')
  @UseGuards(GoogleOAuthGuard)
  async googleAuthRedirect(@Req() req: any, @Res() res: any) {
    const tokens = await this.authService.login(req.user);
    // Usually we would redirect to frontend with tokens, but for now we'll just return them
    // or redirect with query params so NextAuth can grab it if needed.
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
    // Let's redirect back to frontend with token in URL (simple approach) or set a secure cookie.
    return res.redirect(`${frontendUrl}/api/auth/callback/google?accessToken=${tokens.accessToken}`);
  }
}
