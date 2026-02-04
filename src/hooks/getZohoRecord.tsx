import { useQuery } from "@tanstack/react-query";
import { useZoho } from "./ZohoContext";

interface Approval {
  delegate: boolean;
  approve: boolean;
  reject: boolean;
  resubmit: boolean;
}

interface ReviewProcess {
  approve: boolean;
  reject: boolean;
  resubmit: boolean;
}

interface CreatedBy {
  name: string;
  id: string;
  email: string;
}

interface ModifiedBy {
  name: string;
  id: string;
  email: string;
}

interface AccountName {
  name: string;
  id: string;
}

interface DealData {
  $approval: Approval;
  $approval_state: string;
  $approved: boolean;
  $canvas_id: string | null;
  $currency_symbol: string;
  $editable: boolean;
  $field_states: string | null;
  $in_merge: boolean;
  $locked_for_me: boolean;
  $orchestration: boolean;
  $photo_id: string | null;
  $process_flow: boolean;
  $review: string | null;
  $review_process: ReviewProcess;
  $state: string;
  $status: string;
  $zia_owner_assignment: string;
  Account_Name: AccountName;
  Amount: number;
  Closing_Date: string;
  Contact_Name: string | null;
  Created_By: CreatedBy;
  Created_Time: string;
  Currency_rate: string | null;
  Deal_Name: string;
  Description: string | null;
  Expected_Revenue: number;
  Last_Activity_Time: string | null;
  Lead_Conversion_Time: string | null;
  Lead_Source: string | null;
  Locked__s: boolean;
  Modified_By: ModifiedBy;
  Modified_Time: string;
  Next_Step: string | null;
  Overall_Sales_Duration: number;
  Owner: CreatedBy;
  Probability: number;
  ProductWeb: string | null;
  Reason_For_Loss__s: string | null;
  Sales_Cycle_Duration: number;
  Single_Line_1: string | null;
  Stage: string;
  Status: string | null;
  Tag: any[];
  Type: string | null;
  URL_s_Contacts: string | null;
  countBills: number | null;
  id: string;
  product: string | null;
  web_site: string | null;
}

export const GetZohoRecord = () => {
  const { zohoReady, zohoObj, zohoData } = useZoho();

  const queryFn = async () => {
    if (zohoObj?.CRM?.API) {
      const res = await zohoObj.CRM.API.getRecord({
        Entity: zohoData.Entity,
        RecordID: zohoData.EntityId,
      });
      return res?.data ?? [];
    }
    return [];
  };

  const queryResult = useQuery<DealData[]>({
    queryKey: [zohoData.Entity, zohoData.EntityId],
    queryFn,
    enabled: zohoReady,
  });

  return queryResult;
};
