declare function loginCommand(inputToken?: string): Promise<{
    success: boolean;
    error: any;
    errorCode: string;
} | {
    success: boolean;
}>;
export { loginCommand };
