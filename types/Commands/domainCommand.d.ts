declare function domainGetTargetCommand(_accessToken: any, domainName: any, options?: {}): Promise<{
    success: boolean;
    error: any;
    errorCode: string;
} | {
    success: boolean;
    accessToken: any;
    cloud: {
        deploy: (options?: {}) => Promise<any>;
        deployStatus: (jobId: any) => Promise<any>;
        list: (elementType?: string) => Promise<any>;
        image: (imageString: any) => {
            info: (options?: {}) => Promise<any>;
            manifest: (options?: {}) => Promise<any>;
            config: (options?: {}) => Promise<any>;
            platforms: (options?: {}) => Promise<any>;
            tags: (options?: {}) => Promise<any>;
            exists: (options?: {}) => Promise<any>;
        };
        getDomainTarget: (domainName: any) => Promise<any>;
        use: (elementId: any) => {
            info: () => Promise<any>;
            remove: () => Promise<any>;
            addMount: (volumeName: any, volumePath: any, volumeSize: any) => Promise<any>;
            removeMount: (volumeName: any) => Promise<any>;
            listMounts: () => Promise<any>;
            addVariable: (variableName: any, variableValue: any) => Promise<any>;
            removeVariable: (variableName: any) => Promise<any>;
            listVariables: () => Promise<any>;
            addDomain: (domainName: any) => Promise<any>;
            removeDomain: (domainName: any) => Promise<any>;
            listDomains: () => Promise<any>;
            getLogs: () => Promise<any>;
            action: (actionName: any) => Promise<any>;
            onLogChange: (callback: any) => {
                unsubscribe: () => void;
                reFetch: () => Promise<void>;
            };
            getDomainTarget: (domainName: any) => Promise<any>;
        };
        find: (searchString: any, elementType?: string) => Promise<any>;
        uploadOrFetchCode: (deploymentId: any, source: any) => Promise<any>;
        deployUpload: (options: any) => Promise<any>;
        cloudStatus: () => Promise<any>;
        getUploadURL: () => Promise<any>;
        checkToken: () => Promise<any>;
    };
} | {
    success: boolean;
    domainTarget: any;
}>;
declare function domainAddCommand(_accessToken: any, elementId: any, domainName: any): Promise<{
    success: boolean;
    error: any;
    errorCode: string;
} | {
    success: boolean;
    accessToken: any;
    cloud: {
        deploy: (options?: {}) => Promise<any>;
        deployStatus: (jobId: any) => Promise<any>;
        list: (elementType?: string) => Promise<any>;
        image: (imageString: any) => {
            info: (options?: {}) => Promise<any>;
            manifest: (options?: {}) => Promise<any>;
            config: (options?: {}) => Promise<any>;
            platforms: (options?: {}) => Promise<any>;
            tags: (options?: {}) => Promise<any>;
            exists: (options?: {}) => Promise<any>;
        };
        getDomainTarget: (domainName: any) => Promise<any>;
        use: (elementId: any) => {
            info: () => Promise<any>;
            remove: () => Promise<any>;
            addMount: (volumeName: any, volumePath: any, volumeSize: any) => Promise<any>;
            removeMount: (volumeName: any) => Promise<any>;
            listMounts: () => Promise<any>;
            addVariable: (variableName: any, variableValue: any) => Promise<any>;
            removeVariable: (variableName: any) => Promise<any>;
            listVariables: () => Promise<any>;
            addDomain: (domainName: any) => Promise<any>;
            removeDomain: (domainName: any) => Promise<any>;
            listDomains: () => Promise<any>;
            getLogs: () => Promise<any>;
            action: (actionName: any) => Promise<any>;
            onLogChange: (callback: any) => {
                unsubscribe: () => void;
                reFetch: () => Promise<void>;
            };
            getDomainTarget: (domainName: any) => Promise<any>;
        };
        find: (searchString: any, elementType?: string) => Promise<any>;
        uploadOrFetchCode: (deploymentId: any, source: any) => Promise<any>;
        deployUpload: (options: any) => Promise<any>;
        cloudStatus: () => Promise<any>;
        getUploadURL: () => Promise<any>;
        checkToken: () => Promise<any>;
    };
} | {
    success: boolean;
    domainId: any;
    domainTarget: any;
}>;
declare function domainListCommand(_accessToken: any, elementId: any): Promise<{
    success: boolean;
    error: any;
    errorCode: string;
} | {
    success: boolean;
    accessToken: any;
    cloud: {
        deploy: (options?: {}) => Promise<any>;
        deployStatus: (jobId: any) => Promise<any>;
        list: (elementType?: string) => Promise<any>;
        image: (imageString: any) => {
            info: (options?: {}) => Promise<any>;
            manifest: (options?: {}) => Promise<any>;
            config: (options?: {}) => Promise<any>;
            platforms: (options?: {}) => Promise<any>;
            tags: (options?: {}) => Promise<any>;
            exists: (options?: {}) => Promise<any>;
        };
        getDomainTarget: (domainName: any) => Promise<any>;
        use: (elementId: any) => {
            info: () => Promise<any>;
            remove: () => Promise<any>;
            addMount: (volumeName: any, volumePath: any, volumeSize: any) => Promise<any>;
            removeMount: (volumeName: any) => Promise<any>;
            listMounts: () => Promise<any>;
            addVariable: (variableName: any, variableValue: any) => Promise<any>;
            removeVariable: (variableName: any) => Promise<any>;
            listVariables: () => Promise<any>;
            addDomain: (domainName: any) => Promise<any>;
            removeDomain: (domainName: any) => Promise<any>;
            listDomains: () => Promise<any>;
            getLogs: () => Promise<any>;
            action: (actionName: any) => Promise<any>;
            onLogChange: (callback: any) => {
                unsubscribe: () => void;
                reFetch: () => Promise<void>;
            };
            getDomainTarget: (domainName: any) => Promise<any>;
        };
        find: (searchString: any, elementType?: string) => Promise<any>;
        uploadOrFetchCode: (deploymentId: any, source: any) => Promise<any>;
        deployUpload: (options: any) => Promise<any>;
        cloudStatus: () => Promise<any>;
        getUploadURL: () => Promise<any>;
        checkToken: () => Promise<any>;
    };
} | {
    success: boolean;
    domains: any;
}>;
declare function domainRemoveCommand(_accessToken: any, elementId: any, domainName: any): Promise<{
    success: boolean;
    error: any;
    errorCode: string;
} | {
    success: boolean;
    accessToken: any;
    cloud: {
        deploy: (options?: {}) => Promise<any>;
        deployStatus: (jobId: any) => Promise<any>;
        list: (elementType?: string) => Promise<any>;
        image: (imageString: any) => {
            info: (options?: {}) => Promise<any>;
            manifest: (options?: {}) => Promise<any>;
            config: (options?: {}) => Promise<any>;
            platforms: (options?: {}) => Promise<any>;
            tags: (options?: {}) => Promise<any>;
            exists: (options?: {}) => Promise<any>;
        };
        getDomainTarget: (domainName: any) => Promise<any>;
        use: (elementId: any) => {
            info: () => Promise<any>;
            remove: () => Promise<any>;
            addMount: (volumeName: any, volumePath: any, volumeSize: any) => Promise<any>;
            removeMount: (volumeName: any) => Promise<any>;
            listMounts: () => Promise<any>;
            addVariable: (variableName: any, variableValue: any) => Promise<any>;
            removeVariable: (variableName: any) => Promise<any>;
            listVariables: () => Promise<any>;
            addDomain: (domainName: any) => Promise<any>;
            removeDomain: (domainName: any) => Promise<any>;
            listDomains: () => Promise<any>;
            getLogs: () => Promise<any>;
            action: (actionName: any) => Promise<any>;
            onLogChange: (callback: any) => {
                unsubscribe: () => void;
                reFetch: () => Promise<void>;
            };
            getDomainTarget: (domainName: any) => Promise<any>;
        };
        find: (searchString: any, elementType?: string) => Promise<any>;
        uploadOrFetchCode: (deploymentId: any, source: any) => Promise<any>;
        deployUpload: (options: any) => Promise<any>;
        cloudStatus: () => Promise<any>;
        getUploadURL: () => Promise<any>;
        checkToken: () => Promise<any>;
    };
} | {
    success: boolean;
}>;
export { domainGetTargetCommand, domainAddCommand, domainListCommand, domainRemoveCommand };
