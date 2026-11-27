declare function removeCommand(_accessToken: any, appIndexKey?: string): Promise<{
    success: boolean;
    error: any;
    errorCode: string;
} | {
    success: boolean;
    accessToken: any;
} | {
    success: boolean;
}>;
export { removeCommand };
