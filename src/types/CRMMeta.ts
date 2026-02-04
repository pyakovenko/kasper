export interface CRMMetaFieldDetails {
  additional_column: null | unknown; // Type 'unknown' can be replaced with more specific type if known
  api_name: string;
  association_details: null | unknown;
  auto_number: Record<string, unknown>; // Or define more specific type if structure is known
  businesscard_supported: boolean;
  category: number;
  column_name: string;
  created_source: string;
  crypt: null | unknown;
  currency: {
    rounding_option: string;
    precision: number;
  };
  custom_field: boolean;
  data_type: string;
  decimal_place: number;
  display_label: string;
  external: null | unknown;
  field_label: string;
  field_read_only: boolean;
  formula: Record<string, unknown>; // Or define more specific type if structure is known
  history_tracking: boolean;
  id: string;
  json_type: string;
  length: number;
  lookup: Record<string, unknown>; // Or define more specific type if structure is known
  mass_update: boolean;
  multiselectlookup: Record<string, unknown>; // Or define more specific type if structure is known
  pick_list_values: unknown[]; // Define more specific type for list values if structure is known
  quick_sequence_number: string;
  read_only: boolean;
  refer_from_field: null | unknown;
  rollup_summary: Record<string, unknown>; // Or define more specific type if structure is known
  show_type: number;
  subform: null | unknown;
  system_mandatory: boolean;
  tooltip: null | unknown;
  ui_type: number;
  unique: Record<string, unknown>; // Or define more specific type if structure is known
  view_type: {
    view: boolean;
    edit: boolean;
    quick_create: boolean;
    create: boolean;
  };
  visible: boolean;
  webhook: boolean;
}
