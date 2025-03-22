declare function infoCommand(_accessToken: any, elementId: any): Promise<{
    success: boolean;
    error: any;
    errorCode: string;
} | {
    success: boolean;
    accessToken: any;
} | {
    success: boolean;
    result: any;
}>;
export { infoCommand };
