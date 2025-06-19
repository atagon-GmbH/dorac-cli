declare function listCommand(_accessToken: any): Promise<{
    success: boolean;
    error: any;
    errorCode: string;
} | {
    success: boolean;
    accessToken: any;
} | {
    success: boolean;
}>;
export { listCommand };
