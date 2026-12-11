
/**
 * Contact row data from Google Sheets
 */
export type RowData = Record<
  string,
  string | number | boolean | null | undefined
>;

/**
 * Contact form fields
 */
export type Contact = {
  name: string;
  profession: string;
  contact: string;
  email?: string;
  address?: string;
  password?: string;
  [key: string]: string | number | boolean | null | undefined;
};

/**
 * Contact API action types
 */
export type ContactAction =
  | "add"
  | "update"
  | "delete";

/**
 * Contact API payload
 */
export type ContactApiPayload = {
  action: ContactAction;
  row?: RowData;
  index?: number;
};
