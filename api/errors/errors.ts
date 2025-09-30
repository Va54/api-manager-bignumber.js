import {ApiError} from "./ApiError";

export class UnauthorizedError extends ApiError {}

export class InvalidTokenError extends ApiError {}

// export class ForbiddenError extends ApiError {
//   message = "You are not allowed to perform this action";
// }


export const map = {
  AUTHORIZATION_INVALID_TOKEN: UnauthorizedError,
  INVALID_TOKEN: InvalidTokenError,
};
