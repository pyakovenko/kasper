interface ZohoCRM {
  API: {
    getRecord: (params: { Entity: string; RecordID: string }) => Promise<any>;
    insertRecord: (params: { Entity: string; APIData: any }) => Promise<any>;
    getOrgVariable: (params: string) => Promise<any>;
  };
  CONFIG: {
    getOrgInfo: () => Promise<any>;
  };
  META: {
    getFields: (params: { Entity: string }) => Promise<any>;
  };
  HTTP: {
    post: (params: any) => Promise<any>;
    get: (params: any) => Promise<any>;
    delete: (params: any) => Promise<any>;
  };
}

interface Zoho {
  embeddedApp: {
    on: (event: string, callback: (data: any) => void) => void;
    init: () => void;
  };
  CRM: ZohoCRM;
}

declare global {
  interface Window {
    ZOHO: Zoho;
  }
}

declare let ZOHO: Zoho;
