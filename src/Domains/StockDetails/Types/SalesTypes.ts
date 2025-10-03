export interface GeneralForm {
  realizationDate: string;
  realizationPrice: string;
  source: string;
  sourceComment: string;
  buyer: string;
  buyerInn: string;
  buyerEmail: string;
  buyerPhone: string;
}

export interface MoneyForm {
  initiator: string | null;
  contractNumber: string;
}

export interface LeaseForm {
  initiator: string | null;
  clientManager: string | null;
  groupManager: string | null;
  projectNumber: string;
  leaseContract: string;
}

export interface SaleData {
  uid: string;
  client: {
    uid: string;
    full_name: string;
    inn: string;
    client_type: string;
    phones: Array<{
      phone: string;
      is_main: boolean;
    }>;
    emails: Array<{
      email: string;
      is_main: boolean;
    }>
  };
  type: {
    code: string;
    name: string;
    type: string;
  };
  realization_date: string;
  realization_cost: number;
  initiator?: {
    uid: string;
    employeeDisplay: string;
    isActive: boolean;
  };
  manager?: {
    uid: string;
    employeeDisplay: string;
    isActive: boolean;
  };
  group_leader?: {
    uid: string;
    employeeDisplay: string;
    isActive: boolean;
  };
  agreement: string;
  leasing_agreement?: {
    uid: string;
    number: string;
    isActual: boolean;
  };
  source: {
    name: string;
    value: string;
  };
  source_comment: string;
  project_number?: string;
  delta_rub: number;
  delta_proc: number;
}
export interface Source {
  value: string;
  name: string;
}

export interface User {
  id: string;
  name: string;
  employeeDisplay: string;
}

export interface SelectOption {
  text: string;
  value: string;
}

export interface DeltaResult {
  rub: string;
  percent: string;
}
