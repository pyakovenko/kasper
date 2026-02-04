export {};

declare global {
  interface ZohoCRM {
    API: {
      getRecord: (params: { Entity: string; RecordID: string }) => Promise<any>;
      // Добавляем методы, необходимые для импорта
      searchRecords: (params: { Entity: string; Type: string; Query: string }) => Promise<any>;
      insertRecord: (params: { Entity: string; APIData: any; Trigger?: string[] }) => Promise<any>;
      updateRecord: (params: { Entity: string; APIData: any; Trigger?: string[] }) => Promise<any>;
      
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
    };
  }

  interface Zoho {
    embeddedApp: {
      on: (event: string, callback: (data: any) => void) => void;
      init: () => Promise<void>;
    };
    CRM: ZohoCRM;
  }

  interface Window {
    ZOHO: Zoho;
  }

  var ZOHO: Zoho;
}