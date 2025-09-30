export interface Pojo {
    [key: string]: any;
}
export type Constructor<T> = {
    new (...args: any[]): T;
};
