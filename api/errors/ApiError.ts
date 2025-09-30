import type { AxiosError } from "axios";
import {Pojo} from "../../types";

export class FinError extends Error {}

export class ApiError extends FinError {
  protected rawError: AxiosError;
  public readonly name: string;
  public readonly messaged: string;
  public readonly statusCode: number | undefined;
  public readonly reason: string | undefined;

  constructor(error: Pojo) {
    super(error?.response?.data?.reason);
    this.rawError = error as AxiosError;
    this.name = error?.response?.data?.name;
    this.messaged = error?.response?.data?.description;
    this.statusCode = error?.response?.status;
    this.reason = error?.response?.data?.reason;
  }
}
