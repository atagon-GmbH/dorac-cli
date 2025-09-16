declare function logsCommand(_accessToken: any, elementIndexKey: any, command: any): Promise<{
    success: boolean;
    error: any;
    errorCode: string;
} | {
    success: boolean;
    accessToken: any;
} | {
    success: boolean;
}>;
export { logsCommand };
