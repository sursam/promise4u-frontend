export type CustomFieldStatus = "active" | "inactive";
export type CustomFieldType =
  | "text" | "textarea" | "rich_text" | "number" | "email" | "phone" | "url"
  | "image" | "gallery" | "file" | "select" | "multi_select" | "radio"
  | "checkbox" | "date" | "datetime" | "color" | "repeater";

export const customFieldTypeLabels: Record<CustomFieldType, string> = {
  text: "Text", textarea: "Textarea", rich_text: "Rich Text", number: "Number",
  email: "Email", phone: "Phone", url: "URL", image: "Image", gallery: "Gallery",
  file: "File", select: "Select", multi_select: "Multi Select", radio: "Radio",
  checkbox: "Checkbox", date: "Date", datetime: "Date & Time", color: "Color",
  repeater: "Repeater",
};

export const customFieldTypes = Object.keys(customFieldTypeLabels) as CustomFieldType[];

export interface CustomFieldOption { label: string; value: string; }
export interface RepeaterSubField {
  label: string;
  name: string;
  type: Exclude<CustomFieldType, "repeater">;
  required?: boolean;
  options?: CustomFieldOption[];
}

export interface CustomFieldDefinition {
  id: string;
  uuid: string;
  label: string;
  name: string;
  type: CustomFieldType;
  isRequired: boolean;
  status: CustomFieldStatus;
  sortOrder: number;
  options?: CustomFieldOption[] | null;
  repeaterFields?: RepeaterSubField[] | null;
  pageIds?: string[];
  pageAssignments?: CustomFieldPageAssignment[];
  group?: Pick<CustomFieldGroup, "id" | "uuid" | "name" | "sortOrder"> | null;
  value?: unknown;
  createdAt: string;
  updatedAt?: string | null;
  _count?: { pages: number; values: number };
}

export interface PageOption { id: string; title: string; slug: string; }
export interface CustomFieldPageAssignment { pageId: string; groupId?: string; }
export interface CustomFieldGroup {
  id: string;
  uuid: string;
  pageId: string;
  name: string;
  status: CustomFieldStatus;
  sortOrder: number;
  createdAt: string;
  updatedAt?: string | null;
  deletedAt?: string | null;
  page: PageOption;
  _count?: { fields: number };
}
export interface CustomFieldGroupPayload {
  pageId: string;
  name: string;
  status: CustomFieldStatus;
  sortOrder: number;
}
export interface CustomFieldPayload {
  label: string;
  name: string;
  type: CustomFieldType;
  isRequired: boolean;
  status: CustomFieldStatus;
  sortOrder: number;
  options: CustomFieldOption[];
  repeaterFields: RepeaterSubField[];
  pageIds: string[];
  pageAssignments: CustomFieldPageAssignment[];
}
