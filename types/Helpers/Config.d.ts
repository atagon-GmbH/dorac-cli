declare const Config: {
    get: (key: any) => any;
    set: (key: any, value: any) => void;
    load: () => void;
};
export { Config };
