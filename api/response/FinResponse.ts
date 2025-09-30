import type {
  AxiosResponse,
  AxiosResponseHeaders,
  RawAxiosResponseHeaders,
} from "axios";
import {Constructor, Pojo} from "../../types";

export class FinResponse {
  readonly data: Pojo;
  public readonly headers: RawAxiosResponseHeaders | AxiosResponseHeaders;
  public readonly status: number;

  constructor(payload: AxiosResponse) {
    this.data = payload.data;
    this.headers = payload.headers;
    this.status = payload.status;
  }
}

export type ResponseModel = typeof FinResponse & Constructor<FinResponse>;
