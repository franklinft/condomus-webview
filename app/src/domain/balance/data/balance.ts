export type BalancePeriod = "Este mês" | "Últimos 3 meses" | "Este ano";

export type TransactionType = "income" | "expense";

export type BalanceTransaction = {
    id: string;
    description: string;
    category: string;
    date: string;
    amount: number;
    type: TransactionType;
};

export type UpcomingBill = {
    id: string;
    description: string;
    dueDate: string;
    amount: number;
};

export const balancePeriods: BalancePeriod[] = [
    "Este mês",
    "Últimos 3 meses",
    "Este ano",
];

export const mockTransactions: BalanceTransaction[] = [
    {
        id: "tx-1",
        description: "Taxa condominial",
        category: "Receitas",
        date: "05/12/2026",
        amount: 12800,
        type: "income",
    },
    {
        id: "tx-2",
        description: "Manutenção do elevador",
        category: "Manutenção",
        date: "04/12/2026",
        amount: 2450,
        type: "expense",
    },
    {
        id: "tx-3",
        description: "Consumo de energia",
        category: "Contas",
        date: "02/12/2026",
        amount: 1380,
        type: "expense",
    },
    {
        id: "tx-4",
        description: "Aluguel do salão",
        category: "Receitas",
        date: "01/12/2026",
        amount: 900,
        type: "income",
    },
];

export const mockUpcomingBills: UpcomingBill[] = [
    {
        id: "bill-1",
        description: "Folha de pagamento",
        dueDate: "10/12/2026",
        amount: 6800,
    },
    {
        id: "bill-2",
        description: "Limpeza e conservação",
        dueDate: "15/12/2026",
        amount: 2100,
    },
];

export const formatCurrency = (value: number) =>
    value.toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL",
    });
