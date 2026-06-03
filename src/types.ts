/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Property {
  id: string;
  code: string;
  title: string;
  type: 'Apartamento' | 'Casa' | 'Terreno' | 'Comercial';
  purpose: 'Venda' | 'Aluguel' | 'Ambos';
  price: number;
  rentPrice?: number;
  bedrooms: number;
  bathrooms: number;
  area: number; // in m²
  address: string;
  neighborhood: string;
  city: string;
  description: string;
  commission: number; // e.g., 6% or 50% first rent
  status: 'Disponível' | 'Reservado' | 'Vendido' | 'Alugado';
  ownerName: string;
  ownerPhone: string;
  imageUrl: string;
  familyMemberOwner?: string; // e.g., "Mãe", "Tio Carlos", "Avó Maria"
  tenantName?: string; // Inquilino atual
  tenantPhone?: string; // Inquilino contato
  rentDueDate?: number; // Dia de vencimento do aluguel
  familyNetPercent?: number; // Porcentagem de repasse líquido para o familiar
}

export interface Client {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: 'Comprador' | 'Inquilino' | 'Proprietário' | 'Investidor';
  status: 'Ativo' | 'Inativo' | 'Negociando';
  notes: string;
  budgetMax: number;
  preferredType: 'Apartamento' | 'Casa' | 'Terreno' | 'Comercial' | 'Qualquer';
  preferredLocation?: string;
  interactionHistory: Interaction[];
}

export interface Interaction {
  id: string;
  date: string;
  type: 'Ligação' | 'Reunião' | 'Visita' | 'Mensagem' | 'E-mail';
  description: string;
  propertyCode?: string;
}

export interface BankAccount {
  id: string;
  name: string;
  bankName: string;
  type: 'Conta Corrente' | 'Poupança' | 'Caixa Físico' | 'Carteira Digital';
  balance: number;
}

export interface FinancialTransaction {
  id: string;
  title: string;
  type: 'Receita' | 'Despesa';
  amount: number;
  dueDate: string;
  paymentDate?: string;
  status: 'Pendente' | 'Pago' | 'Atrasado';
  category: 'Comissão Venda' | 'Comissão Aluguel' | 'Aluguel Sede' | 'Marketing' | 'Fotos e Vídeos' | 'Manutenção' | 'Regularização Legal' | 'Salários' | 'Impostos' | 'Outros';
  accountId: string; // references BankAccount
  recurrence: 'Única' | 'Mensal' | 'Anual';
  entityName: string; // Name of Client or Supplier related to transaction
  companyName?: string; // One of the 4 user companies
  receiptUrl?: string; // Base64 encoding or file URL/identifier of payment receipt
  receiptName?: string; // Display name of attached file
}

export interface DailySettlement {
  id: string;
  date: string; // YYYY-MM-DD
  openedBy: string;
  closedBy?: string;
  openingBalance: number;
  totalInflow: number;
  totalOutflow: number;
  closingBalance: number;
  status: 'Aberto' | 'Fechado';
  observations?: string;
}

export interface Supplier {
  id: string;
  name: string;
  serviceType: 'Fotografia' | 'Regularização e Cartórios' | 'Reformas e Manutenção' | 'Marketing / Portais' | 'Assessoria Jurídica';
  phone: string;
  email: string;
  cnpj: string;
  rating: number; // 1 to 5
  status: 'Ativo' | 'Inativo';
  pendingPaymentsCount: number;
}

export interface EmailNotification {
  id: string;
  recipientName: string;
  recipientEmail: string;
  type: 'Alerta de Contas' | 'Confirmação de Visita' | 'Envio de Proposta' | 'Fechamento de Caixa' | 'Cobrança de Aluguel' | 'Boas-vindas';
  subject: string;
  body: string;
  sentAt: string;
  status: 'Enviado' | 'Pendente' | 'Falhou';
}

export interface Visit {
  id: string;
  propertyId: string;
  propertyCode: string;
  clientId: string;
  clientName: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  notes: string;
  status: 'Agendada' | 'Realizada' | 'Cancelada';
}

export interface LeaseContract {
  id: string;
  clientId: string;
  tenantName: string;
  tenantPhone: string;
  propertyId: string;
  propertyCode: string;
  monthlyRent: number;
  installmentsCount: number;
  startDate: string;
  dueDay: number;
  familyNetPercent?: number;
  familyMemberOwner?: string;
  status: 'Ativo' | 'Finalizado' | 'Cancelado';
  companyName?: string;
  notes?: string;
  contractFileUrl?: string;
  contractFileName?: string;
}

