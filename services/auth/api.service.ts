/* eslint-disable @typescript-eslint/no-explicit-any */
import { AxiosService } from "@/apis/axios.base";
import { ValidateBaseClass } from "@/apis/ddd/validate.class.base";
import {
  RegisterRequest,
  RegisterRequestSchema,
  UserRequestLoginItem,
  UserRequestLoginSchema,
} from "@/lib/schemas/auth/auth.request";
import {
  ForgotPasswordRequest,
  ForgotPasswordRequestSchema,
  ResetPasswordRequest,
  ResetPasswordRequestSchema,
} from "@/lib/schemas/auth/forgotPassword.request";
import {
  LoginResponse,
  RegisterResponse,
} from "@/lib/schemas/auth/auth.response";

class AuthServicesBase extends AxiosService {
  protected readonly basePath = "/auth";

  async login(formData: UserRequestLoginItem): Promise<LoginResponse> {
    await ValidateBaseClass.validate(formData, UserRequestLoginSchema);
    return this.post(`${this.basePath}/login`, formData);
  }

  async register(formData: RegisterRequest): Promise<RegisterResponse> {
    await ValidateBaseClass.validate(formData, RegisterRequestSchema);
    return this.post(`${this.basePath}/register`, formData);
  }

  async googleCallback(code: string): Promise<LoginResponse> {
    return this.post(`${this.basePath}/google/callback`, { code });
  }

  async refreshUserToken(): Promise<any> {
    return this.post(`${this.basePath}/refresh-token`, {});
  }

  async requestPasswordReset(
    formData: ForgotPasswordRequest,
  ): Promise<{ message: string }> {
    await ValidateBaseClass.validate(formData, ForgotPasswordRequestSchema);
    return this.post(`${this.basePath}/forgot-password`, formData);
  }

  async resetPassword(
    formData: ResetPasswordRequest,
  ): Promise<{ message: string }> {
    await ValidateBaseClass.validate(formData, ResetPasswordRequestSchema);
    return this.post(`${this.basePath}/reset-password`, formData);
  }

  async getUserProfile(): Promise<LoginResponse> {
    return this.get(`${this.basePath}/me`);
  }

  async updateProfile(data: Partial<any>): Promise<any> {
    return this.patch(`${this.basePath}/profile`, data);
  }
}

const AuthServices = new AuthServicesBase();
export default AuthServices;
