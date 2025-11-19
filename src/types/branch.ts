export interface Branch {
  uid: string;
  name: string;
  address: string;
  cellphone: string;
  days: string[];
  cash?: {
    [cashId: string]: CashRegister;
  };
  sales?: {
    [saleId: string]: Sale;
  };
}

export interface CashRegister {
  close: boolean;
  closeAmount: number;
  closeTime: string | Date | any;
  date: string | Date | any;
  employee: string;
  initial: number;
  card: number;
  cash: number;
  qr: number;
  register: Array<{
    amount: number;
    concept: string;
    type: 'income' | 'outcome';
  }>;
}

export interface Sale {
  amount: number;
  branch: string;
  date: string | Date;
  paymentType: string;
  tokenQty: number;
  tokenType: string;
}
