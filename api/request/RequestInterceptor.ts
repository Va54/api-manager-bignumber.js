import type { AxiosError, InternalAxiosRequestConfig, AxiosResponse } from "axios";
import {FinRequest} from "./FinRequest";

export class RequestInterceptor {
  public onResponse(response: AxiosResponse) {
    return response;
  }

  public onResponseError(error: AxiosError) {
    return Promise.reject(error);
  }

  public onRequest(config: InternalAxiosRequestConfig) {
    return config;
  }

  public onRequestError(error: AxiosError) {
    return Promise.reject(error);
  }
}

export type RequestInterceptorClass = typeof RequestInterceptor &
  (new (r: FinRequest) => RequestInterceptor);
