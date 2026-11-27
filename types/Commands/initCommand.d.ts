declare function initCommand(_accessToken: any, name: any, options?: {
    name?: string;
    runtime?: string;
    startfile?: string;
    source?: string;
    region?: string;
}): Promise<{
    success: boolean;
    error: any;
    errorCode: string;
} | {
    success: boolean;
    accessToken: any;
} | {
    success: boolean;
}>;
export { initCommand };
