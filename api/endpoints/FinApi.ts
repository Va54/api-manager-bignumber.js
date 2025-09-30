import {AuthApi} from "../AuthApi";
import {EndpointGroup} from "./EndpointGroup";
// EXample API class this is the main API class in the project we should import api and then do
export class FinApi extends EndpointGroup {
  public readonly auth: AuthApi = new AuthApi(this);
}

export const api = new FinApi();
