import { jwtDecode } from "jwt-decode";
import type { JwtPayload } from "jwt-decode";
import Cookies from "js-cookie";
import {config} from "../config";

export abstract class TokenManager {
    protected abstract keyNamePrefix: string;

    protected get accessTokenKey() {
        return this.keyNamePrefix + "AccessToken";
    }

    protected get refreshTokenKey() {
        return this.keyNamePrefix + "RefreshToken";
    }

    protected get nextRouteKey() {
        return this.keyNamePrefix + "NextRoute";
    }

    protected storage: Storage = localStorage;

    protected cookies = Cookies;

    private cookiesDomain = config.COOKIE_DOMAIN ?? undefined;

    constructor() {
        this.resolveStorage();
    }

    public moveTokensToCookies() {
        // TODO add the move functionality from localStorage to cookies
    }

    protected resolveStorage() {
        if (sessionStorage.getItem(this.accessTokenKey)) {
            this.toSessionStorage();
        }
        this.storage = localStorage;
    }

    protected toSessionStorage() {
        this.storage = sessionStorage;
    }

    public toLoginAsSession(accessToken: string, refreshToken: string) {
        this.toSessionStorage();
        this.setAuthTokens(accessToken, refreshToken);
    }

    public setAuthTokens(accessToken: string, refreshToken: string) {
        this.setAccessToken(accessToken);
        this.setRefreshToken(refreshToken);
    }

    public removeAuthTokens() {
        this.removeAccessToken();
        this.removeRefreshToken();
    }

    public isUserAuthenticated(): boolean {
        const accessToken = this.getAccessToken();

        if (!accessToken || !this.checkTokenPresence(accessToken)) {
            return false;
        }
        return !this.checkIsTokenExpired(accessToken);
    }

    public checkTokenPresence(token: string) {
        if (token === "undefined" || token === "null" || !token) {
            return false;
        }
        return token;
    }

    public checkIsTokenExpired(token: string) {
        if (!token) return true;
        const decodedToken = this.decodeToken(token);
        if (decodedToken.exp) {
            return new Date(decodedToken.exp * 1000) < new Date();
        }
        return false;
    }

    public getTokenHalfwayPoint(token: string) {
        if (!token) {
            return null;
        }
        const decodedToken = this.decodeToken(token);
        const issuedAt = decodedToken.iat;
        const expiresAt = decodedToken.exp;

        if (!issuedAt || !expiresAt) {
            return null;
        }

        const tokenLifespan = expiresAt - issuedAt;
        const halfwayPoint = issuedAt + tokenLifespan / 2;

        return halfwayPoint;
    }

    public checkIsTokenHalfwayPointExpired(token: string) {
        if (!token) return true;

        const decodedToken = this.decodeToken(token);
        if (!decodedToken.exp || !decodedToken.iat) {
            return true;
        }

        const now = Math.floor(Date.now() / 1000);
        const halfwayPoint = this.getTokenHalfwayPoint(token);

        if (halfwayPoint === null) {
            return true;
        }

        return now >= halfwayPoint;
    }
    public decodeToken = (token: string): JwtPayload => jwtDecode(token);

    public getAccessToken() {
        return this.getCookiesSafe(this.accessTokenKey);
    }

    public setAccessToken(token: string) {
        this.cookies.set(this.accessTokenKey, token, {
            domain: this.cookiesDomain,
        });
    }

    public removeAccessToken() {
        this.cookies.remove(this.accessTokenKey, { domain: this.cookiesDomain });
    }

    public getRefreshToken() {
        return this.storage.getItem(this.refreshTokenKey);
    }

    public setRefreshToken(refreshToken: string) {
        this.storage.setItem(this.refreshTokenKey, refreshToken);
    }

    public removeRefreshToken() {
        this.storage.removeItem(this.refreshTokenKey);
    }

    public logout() {
        this.removeAuthTokens();
        this.setNextRoute();
        this.navigateToMainPage();
    }

    public setNextRoute() {
        // TODO should be set via react or Vue
        // this.storage.setItem(
        //     this.nextRouteKey,
        //     JSON.stringify({
        //         name: router.currentRoute.value.name,
        //         params: { ...router.currentRoute.value.params },
        //     })
        // );
    }

    public getNextRoute() {
        const nextRoute: string = this.nextRouteKey;
        return JSON.parse(localStorage.getItem(nextRoute) as string);
    }

    protected abstract navigateToMainPage(): void;

    public getCookiesSafe(key: string) {
        const item = this.cookies.get(key);
        if (!item || !this.checkTokenPresence(item)) {
            return null;
        }
        return item;
    }
}



// This is just an example on how to use the TokenManager
export class FinnovationTokenManager  extends TokenManager{
    protected keyNamePrefix = 'test'

    public navigateToMainPage(): void {
        // asdasdasd
    }
}

const manager = new FinnovationTokenManager();
export default manager;

