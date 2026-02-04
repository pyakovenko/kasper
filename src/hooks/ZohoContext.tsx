import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
  useMemo,
} from "react";

// Define the types for Zoho data
interface RelatedList {
  id: string;
  label: string;
  associated_feature_type: string;
  associated_feature_resource: Record<string, unknown>; // Adjust based on the actual structure
}

interface ZohoData {
  Entity: string;
  EntityId: string;
  related_list: RelatedList;
}

interface ZohoContextType {
  zohoReady: boolean;
  zohoData: ZohoData;
  zohoObj: Zoho | null;
}

// Define context type
const ZohoContext = createContext<ZohoContextType | undefined>(undefined);

interface ZohoProviderProps {
  children: ReactNode;
}

export const ZohoProvider: React.FC<ZohoProviderProps> = ({ children }) => {
  const [zohoReady, setZohoReady] = useState<boolean>(false);
  const [zohoData, setZohoData] = useState<ZohoData>({
    Entity: "",
    EntityId: "",
    related_list: {
      id: "",
      label: "",
      associated_feature_type: "",
      associated_feature_resource: {},
    },
  });
  const [zohoObj, setZohoObj] = useState<Zoho | null>(null);

  useEffect(() => {
    if (window.ZOHO) {
      window.ZOHO.embeddedApp.on("PageLoad", function (data: ZohoData) {
        console.log("data ->", data);
        setZohoData(data);
        setZohoReady(true);
      });
      setZohoObj(window.ZOHO);
      window.ZOHO.embeddedApp.init();
    }
  }, []);

  const value = useMemo(
    () => ({
      zohoReady,
      zohoData,
      zohoObj,
    }),
    [zohoReady, zohoData, zohoObj]
  );

  return <ZohoContext.Provider value={value}>{children}</ZohoContext.Provider>;
};

// Custom hook to use Zoho context
export const useZoho = (): ZohoContextType => {
  const context = useContext(ZohoContext);
  if (!context) {
    throw new Error("useZoho must be used within a ZohoProvider");
  }
  return context;
};
