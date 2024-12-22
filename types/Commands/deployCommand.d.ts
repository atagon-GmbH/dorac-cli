declare function deployCommand(_accessToken: any, templateFileName?: string): Promise<{
    success: boolean;
    error: any;
    errorCode: string;
} | {
    success: boolean;
    accessToken: any;
} | {
    success: boolean;
} | {
    success: boolean;
    parsedTemplate: unknown;
}>;
export { deployCommand };
