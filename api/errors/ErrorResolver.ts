import type { AxiosError } from "axios";
import {map} from "./errors";
import {Pojo} from "../../types";
import {ApiError} from "./ApiError";

export class ErrorResolver {
  public readonly nameMap: {
    [k: string]: typeof ApiError;
  } = map;

  public resolve(error: Pojo) {
    const name = error?.response?.data?.reason;
    if (name && this.nameMap[name]) {
      return new this.nameMap[name](error as AxiosError);
    }
  }
}

export const errorResolver = new ErrorResolver();
