import type { Customer } from "@/types";

/** "Other" is a special option – not persisted in customers list */
export const CUSTOMER_OTHER_ID = "__other__";

export const defaultCustomers: Customer[] = [
  {
    id: "selquet",
    name: "Selquet Testing and Research Laboratory",
    address: "",
  },
  {
    id: "shreya",
    name: "Shreya Lifesciences Pvt. Ltd",
    address: "",
  },
];
