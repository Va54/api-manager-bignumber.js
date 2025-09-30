import type { AxiosResponse } from "axios";
import { RequestInterceptor } from "./RequestInterceptor";
import {TokenManager} from "../../tokenManager/TokenManager";

export class RenewTokenInterceptor extends RequestInterceptor {
  public readonly tokenManager: TokenManager;
  constructor(tokenManager: TokenManager) {
    super();
    this.tokenManager = tokenManager;
  }
  public onResponse(response: AxiosResponse) {
    return response;
  }
}
