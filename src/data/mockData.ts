/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Property, Client, BankAccount, FinancialTransaction, DailySettlement, Supplier, EmailNotification, Visit, LeaseContract } from '../types';

// Mock initial properties
export const initialProperties: Property[] = [
  {
    id: 'prop-1',
    code: 'AP0102',
    title: 'Apartamento Jardins Família Moro',
    type: 'Apartamento',
    purpose: 'Aluguel',
    price: 0,
    rentPrice: 4200,
    bedrooms: 2,
    bathrooms: 2,
    area: 85,
    address: 'Alameda Lorena, 1420 - Apt 102',
    neighborhood: 'Jardins',
    city: 'São Paulo',
    description: 'Imóvel residencial da família sob administração direta. Ampla iluminação natural, vaga de garagem coberta, portaria 24h.',
    commission: 10, // 10% de taxa de administração familiar
    status: 'Alugado',
    ownerName: 'Mãe (Sílvia Moro)',
    ownerPhone: '(11) 98111-5511',
    imageUrl: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=600&q=80',
    familyMemberOwner: 'Sílvia Moro (Mãe)',
    tenantName: 'Cláudio Ferreira',
    tenantPhone: '(11) 98765-4321',
    rentDueDate: 5,
    familyNetPercent: 90
  },
  {
    id: 'prop-2',
    code: 'CA0401',
    title: 'Casa Duplex Pinheiros - Tio Carlos',
    type: 'Casa',
    purpose: 'Aluguel',
    price: 0,
    rentPrice: 6500,
    bedrooms: 3,
    bathrooms: 3,
    area: 180,
    address: 'Rua Pedroso de Alvarenga, 78',
    neighborhood: 'Pinheiros',
    city: 'São Paulo',
    description: 'Excelente casa de rua para locação, ideal para escritório comercial ou residência. Recém-pintada e com encanamento novo.',
    commission: 10, // 10% de taxa de administração
    status: 'Alugado',
    ownerName: 'Carlos Moro (Tio)',
    ownerPhone: '(11) 99122-3344',
    imageUrl: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=600&q=80',
    familyMemberOwner: 'Carlos Moro (Tio)',
    tenantName: 'Mariana Junqueira',
    tenantPhone: '(11) 99344-8855',
    rentDueDate: 10,
    familyNetPercent: 90
  },
  {
    id: 'prop-3',
    code: 'AP0341',
    title: 'Studio Mobiliado Consolação - Wagner Moro',
    type: 'Apartamento',
    purpose: 'Aluguel',
    price: 0,
    rentPrice: 2800,
    bedrooms: 1,
    bathrooms: 1,
    area: 40,
    address: 'Rua Augusta, 1200 - Bloco B - Apt 154',
    neighborhood: 'Consolação',
    city: 'São Paulo',
    description: 'Studio compacto e moderno mobiliado com eletrodomésticos inclusos para locação de curta ou longa duração.',
    commission: 8,
    status: 'Disponível',
    ownerName: 'Wagner Moro (Próprio)',
    ownerPhone: '(11) 90000-1111',
    imageUrl: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=600&q=80',
    familyMemberOwner: 'Wagner Moro (Próprio)',
    tenantName: '',
    tenantPhone: '',
    rentDueDate: 15,
    familyNetPercent: 92
  },
  {
    id: 'prop-4',
    code: 'CO0029',
    title: 'Salão Comercial Tatuapé - Tia Madalena',
    type: 'Comercial',
    purpose: 'Aluguel',
    price: 0,
    rentPrice: 5200,
    bedrooms: 0,
    bathrooms: 2,
    area: 120,
    address: 'Rua Tuiuti, 1850',
    neighborhood: 'Tatuapé',
    city: 'São Paulo',
    description: 'Imóvel comercial espaçoso com excelente visibilidade de pedestres. Pronto para instalação de padaria, mercado ou academia.',
    commission: 10,
    status: 'Alugado',
    ownerName: 'Madalena Moro (Tia)',
    ownerPhone: '(11) 98114-5566',
    imageUrl: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=600&q=80',
    familyMemberOwner: 'Madalena Moro (Tia)',
    tenantName: 'Juliana Gigliotti',
    tenantPhone: '(11) 91100-2233',
    rentDueDate: 20,
    familyNetPercent: 90
  }
];

// Mock initial clients
export const initialClients: Client[] = [
  {
    id: 'cli-1',
    name: 'Ana Paula Rodrigues',
    email: 'anapaula.rod@gmail.com',
    phone: '(11) 98150-1289',
    role: 'Comprador',
    status: 'Ativo',
    notes: 'Busca apartamento em Pinheiros ou Vila Madalena de pelo menos 100m² com 3 dormitórios. Orçamento de até R$ 1.5M. Já visitou o imóvel AP0102 e demonstrou excelente interesse.',
    budgetMax: 1500000,
    preferredType: 'Apartamento',
    preferredLocation: 'Pinheiros',
    interactionHistory: [
      { id: 'int-1', date: '2026-05-15', type: 'Ligação', description: 'Atendimento inicial para levantamento de interesse imobiliário.' },
      { id: 'int-2', date: '2026-05-20', type: 'E-mail', description: 'Envio do book de apresentação do apartamento AP0102.' },
      { id: 'int-3', date: '2026-05-25', type: 'Visita', description: 'Visita presencial acompanhada pelo corretor no imóvel AP0102. Cliente gostou do sol da manhã e da área comum do condomínio.', propertyCode: 'AP0102' }
    ]
  },
  {
    id: 'cli-2',
    name: 'Roberto Silveira Mendes',
    email: 'roberto.mendes@outlook.com',
    phone: '(11) 99188-7722',
    role: 'Proprietário',
    status: 'Ativo',
    notes: 'Proprietário de duas salas comerciais para alugar e uma cobertura residencial no Itaim Bibi que gostaria de agenciar futuramente. Exige triagem rigorosa de fiadores.',
    budgetMax: 0,
    preferredType: 'Qualquer',
    interactionHistory: [
      { id: 'int-4', date: '2026-04-10', type: 'Mensagem', description: 'Solicitou avaliação de mercado de sua sala comercial na Av. Paulista.' },
      { id: 'int-5', date: '2026-04-12', type: 'Reunião', description: 'Assinatura do contrato de agenciamento de aluguel exclusivo.' }
    ]
  },
  {
    id: 'cli-3',
    name: 'Fernanda Silveira Cruz',
    email: 'fernanda.cruz@live.com',
    phone: '(21) 98833-4411',
    role: 'Inquilino',
    status: 'Negociando',
    notes: 'Busca aluguel de apartamento mobiliado com vista pro mar em Leblon ou Ipanema. Orçamento mensal até R$ 13.000 completo. Em processo de análise de ficha cadastral.',
    budgetMax: 13000,
    preferredType: 'Apartamento',
    preferredLocation: 'Leblon',
    interactionHistory: [
      { id: 'int-6', date: '2026-05-28', type: 'Mensagem', description: 'Fez contato interessada no imóvel AP0341 no Leblon.' },
      { id: 'int-7', date: '2026-06-01', type: 'Visita', description: 'Visitou o Leblon Vista Mar, solicitou ficha de cadastro para proposta.', propertyCode: 'AP0341' }
    ]
  },
  {
    id: 'cli-4',
    name: 'Gerson Viana',
    email: 'gerson.viana@vianaempreendimentos.com.br',
    phone: '(11) 99312-3200',
    role: 'Investidor',
    status: 'Ativo',
    notes: 'Comprador ativo. Compra imóveis com baixa liquidez ou necessidade de reformas para valorização e posterior revenda (Flipping). Orçamento acima de R$ 3 milhões.',
    budgetMax: 4000000,
    preferredType: 'Casa',
    preferredLocation: 'Barueri',
    interactionHistory: [
      { id: 'int-8', date: '2026-05-10', type: 'Ligação', description: 'Gostou da casa Duplex CA0401 na planta alta de Alphaville. Está estudando fazer proposta com permuta de menor valor.' }
    ]
  }
];

// Mock Initial Bank Accounts (for Livro Caixa Digital)
export const initialBankAccounts: BankAccount[] = [
  {
    id: 'acc-1',
    name: 'Itaú Agência Central',
    bankName: 'Banco Itaú Unibanco',
    type: 'Conta Corrente',
    balance: 84500.00
  },
  {
    id: 'acc-2',
    name: 'Caixa Econômica - Fundo Garantia',
    bankName: 'Caixa Econômica Federal',
    type: 'Poupança',
    balance: 152000.00
  },
  {
    id: 'acc-3',
    name: 'Caixinha Escritório Físico',
    bankName: 'Caixa Escritório',
    type: 'Caixa Físico',
    balance: 3250.00
  },
  {
    id: 'acc-4',
    name: 'Asaas Carteira Digital',
    bankName: 'Asaas Serviços S/A',
    type: 'Carteira Digital',
    balance: 19480.90
  }
];

// Mock Initial Financial Bills (Contas a Pagar e Receber)
export const initialTransactions: FinancialTransaction[] = [
  // Receivables (Receitas)
  {
    id: 'tx-1',
    title: 'Comissão de Venda - Cobertura Itaim',
    type: 'Receita',
    amount: 54000.00,
    dueDate: '2026-06-15',
    status: 'Pendente',
    category: 'Comissão Venda',
    accountId: 'acc-1',
    recurrence: 'Única',
    entityName: 'Cláudio Ferreira',
    companyName: 'Wagner Moro Negócios Imobiliários'
  },
  {
    id: 'tx-2',
    title: 'Taxa de Agenciamento Mensal - Aluguéis Pinheiros',
    type: 'Receita',
    amount: 1450.00,
    dueDate: '2026-06-05',
    status: 'Pendente',
    category: 'Comissão Aluguel',
    accountId: 'acc-4',
    recurrence: 'Mensal',
    entityName: 'Roberto Silveira Mendes',
    companyName: 'Moro Administradora de Locações'
  },
  {
    id: 'tx-3',
    title: 'Comissão de Aluguel - Flat Moema',
    type: 'Receita',
    amount: 4200.00,
    dueDate: '2026-06-01',
    paymentDate: '2026-06-01',
    status: 'Pago',
    category: 'Comissão Aluguel',
    accountId: 'acc-1',
    recurrence: 'Única',
    entityName: 'Juliana Gigliotti',
    companyName: 'Wagner Moro Negócios Imobiliários'
  },
  {
    id: 'tx-4',
    title: 'Sinal de Compra Casa Alphaville',
    type: 'Receita',
    amount: 100000.00,
    dueDate: '2026-05-20',
    paymentDate: '2026-05-20',
    status: 'Pago',
    category: 'Comissão Venda',
    accountId: 'acc-2',
    recurrence: 'Única',
    entityName: 'Gerson Viana',
    companyName: 'WM Incorporações & Empreendimentos'
  },

  // Payables (Despesas)
  {
    id: 'tx-5',
    title: 'Recorrência Portal de Anúncios ZapImóveis',
    type: 'Despesa',
    amount: 1250.00,
    dueDate: '2026-06-10',
    status: 'Pendente',
    category: 'Marketing',
    accountId: 'acc-1',
    recurrence: 'Mensal',
    entityName: 'Portal ZapImóveis',
    companyName: 'ImobiGest PRO Soluções'
  },
  {
    id: 'tx-6',
    title: 'Fotografia Profissional e Drone - Casa Alphaville',
    type: 'Despesa',
    amount: 850.00,
    dueDate: '2026-06-08',
    status: 'Pendente',
    category: 'Fotos e Vídeos',
    accountId: 'acc-3',
    recurrence: 'Única',
    entityName: 'Studio Foto Imóvel',
    companyName: 'Wagner Moro Negócios Imobiliários'
  },
  {
    id: 'tx-7',
    title: 'Aluguel da Sede Central - Imobiliária',
    type: 'Despesa',
    amount: 4800.00,
    dueDate: '2026-06-05',
    status: 'Pendente',
    category: 'Aluguel Sede',
    accountId: 'acc-1',
    recurrence: 'Mensal',
    entityName: 'Lopes Administradora de Imóveis',
    companyName: 'ImobiGest PRO Soluções'
  },
  {
    id: 'tx-8',
    title: 'Pintura Interna e Fachada - Apartamento Pinheiros',
    type: 'Despesa',
    amount: 2500.00,
    dueDate: '2026-05-30',
    paymentDate: '2026-05-30',
    status: 'Pago',
    category: 'Manutenção',
    accountId: 'acc-1',
    recurrence: 'Única',
    entityName: 'Pinturas Express',
    companyName: 'Moro Administradora de Locações'
  },
  {
    id: 'tx-9',
    title: 'Honorários de Assessoria Jurídica - Análise de Contratos',
    type: 'Despesa',
    amount: 1200.00,
    dueDate: '2026-05-25',
    paymentDate: '2026-05-25',
    status: 'Pago',
    category: 'Regularização Legal',
    accountId: 'acc-4',
    recurrence: 'Mensal',
    entityName: 'Advogados Associados Rezende',
    companyName: 'WM Incorporações & Empreendimentos'
  }
];

// Mock Initial Suppliers (Gestão de fornecedores)
export const initialSuppliers: Supplier[] = [
  {
    id: 'sup-1',
    name: 'Studio Foto Imóvel',
    serviceType: 'Fotografia',
    phone: '(11) 98322-1200',
    email: 'contato@studiofotoimovel.com.br',
    cnpj: '45.182.903/0001-99',
    rating: 5,
    status: 'Ativo',
    pendingPaymentsCount: 1
  },
  {
    id: 'sup-2',
    name: 'Pinturas Express',
    serviceType: 'Reformas e Manutenção',
    phone: '(11) 97411-9292',
    email: 'atendimento@pinturasexpress.com',
    cnpj: '12.890.111/0001-02',
    rating: 4,
    status: 'Ativo',
    pendingPaymentsCount: 0
  },
  {
    id: 'sup-3',
    name: 'Portal ZapImóveis',
    serviceType: 'Marketing / Portais',
    phone: '0800 550 1234',
    email: 'faturamento@zapimoveis.com.br',
    cnpj: '08.223.444/0001-88',
    rating: 5,
    status: 'Ativo',
    pendingPaymentsCount: 1
  },
  {
    id: 'sup-4',
    name: 'Advogados Associados Rezende',
    serviceType: 'Assessoria Jurídica',
    phone: '(11) 3214-9000',
    email: 'dr.marcelo@rezendeadv.com.br',
    cnpj: '22.333.444/0001-50',
    rating: 4.8,
    status: 'Ativo',
    pendingPaymentsCount: 0
  },
  {
    id: 'sup-5',
    name: 'Cartório de Notas Silva Ramos',
    serviceType: 'Regularização e Cartórios',
    phone: '(11) 3105-4422',
    email: 'registro@silvaramoscartorio.com.br',
    cnpj: '55.666.111/0002-33',
    rating: 4.2,
    status: 'Ativo',
    pendingPaymentsCount: 0
  }
];

// Mock Initial Daily Settlements (Fechamento de Caixa Diário)
export const initialSettlements: DailySettlement[] = [
  {
    id: 'set-1',
    date: '2026-06-01',
    openedBy: 'Wagner Moro',
    closedBy: 'Wagner Moro',
    openingBalance: 254820.50,
    totalInflow: 4200.00,
    totalOutflow: 0.00,
    closingBalance: 259020.50,
    status: 'Fechado',
    observations: 'Fechamento perfeito sem divergência de fluxo físico ou digital.'
  },
  {
    id: 'set-2',
    date: '2026-06-02',
    openedBy: 'Wagner Moro',
    closedBy: 'Wagner Moro',
    openingBalance: 259020.50,
    totalInflow: 0.00,
    totalOutflow: 0.00,
    closingBalance: 259020.50,
    status: 'Fechado',
    observations: 'Dia sem movimentação líquida direta no balanço primário.'
  },
  {
    id: 'set-3',
    date: '2026-06-03', // Today
    openedBy: 'Wagner Moro',
    openingBalance: 259020.50,
    totalInflow: 0.00,
    totalOutflow: 0.00,
    closingBalance: 259020.50,
    status: 'Aberto',
    observations: 'Caixa de hoje aberto às 08:30 da manhã.'
  }
];

// Mock Initial Email Notifications log
export const initialNotifications: EmailNotification[] = [
  {
    id: 'not-1',
    recipientName: 'Ana Paula Rodrigues',
    recipientEmail: 'anapaula.rod@gmail.com',
    type: 'Confirmação de Visita',
    subject: 'Confirmação de Visita: Apartamento Pinheiros - Amanhã',
    body: 'Olá Ana Paula, sua visita ao belíssimo Apartamento de Alto Padrão Pinheiros (Cód: AP0102) está confirmada para amanhã, 4 de Junho de 2026, às 14:00. O corretor responsável estará lhe aguardando na portaria do prédio. Qualquer alteração ou dúvida, nos contate pelo telefone.',
    sentAt: '2026-06-03T10:00:00Z',
    status: 'Enviado'
  },
  {
    id: 'not-2',
    recipientName: 'Gerson Viana',
    recipientEmail: 'gerson.viana@vianaempreendimentos.com.br',
    type: 'Boas-vindas',
    subject: 'Bem-vindo à ImobiGest - Portfólio Ativo',
    body: 'Prezado Gerson, é uma honra tê-lo como investidor parceiro. Cadastramos seu perfil em nossa base de inteligência de imóveis e você começará a receber com exclusividade as oportunidades de "flipping" e revenda rápida de nossa imobiliária.',
    sentAt: '2026-06-02T15:20:00Z',
    status: 'Enviado'
  },
  {
    id: 'not-3',
    recipientName: 'Cláudio Ferreira',
    recipientEmail: 'claudio.ferreira@hotmail.com',
    type: 'Alerta de Contas',
    subject: 'Recebimento de Sinal de Venda Agenciado',
    body: 'Olá Sr. Cláudio! Confirmamos que o sinal de entrada referente à proposta de agenciamento de seu imóvel foi devidamente processado e o crédito está previsto para sua conta de repasse conforme termos contratuais.',
    sentAt: '2026-05-20T11:45:00Z',
    status: 'Enviado'
  }
];

// Mock Initial Visits
export const initialVisits: Visit[] = [
  {
    id: 'visit-1',
    propertyId: 'prop-1',
    propertyCode: 'AP0102',
    clientId: 'cli-1',
    clientName: 'Ana Paula Rodrigues',
    date: '2026-06-04',
    time: '14:00',
    notes: 'Segunda visita conjunta com o marido para conferência da vaga de garagem.',
    status: 'Agendada'
  },
  {
    id: 'visit-2',
    propertyId: 'prop-3',
    propertyCode: 'AP0341',
    clientId: 'cli-3',
    clientName: 'Fernanda Silveira Cruz',
    date: '2026-06-01',
    time: '10:30',
    notes: 'A rampa de acesso, portas e vista lateral. Cliente amou.',
    status: 'Realizada'
  }
];

// LocalStorage helpers to load and store states dynamically
export const getLocalStorageData = <T>(key: string, initialData: T): T => {
  const data = localStorage.getItem(`imobigest_${key}`);
  if (!data) {
    localStorage.setItem(`imobigest_${key}`, JSON.stringify(initialData));
    return initialData;
  }
  try {
    return JSON.parse(data) as T;
  } catch {
    return initialData;
  }
};

export const setLocalStorageData = <T>(key: string, data: T): void => {
  localStorage.setItem(`imobigest_${key}`, JSON.stringify(data));
};

export const initialLeaseContracts: LeaseContract[] = [
  {
    id: 'contract-1',
    clientId: 'cli-1',
    tenantName: 'Cláudio Ferreira',
    tenantPhone: '(11) 98765-4321',
    propertyId: 'prop-1',
    propertyCode: 'AP0102',
    monthlyRent: 4200,
    installmentsCount: 12,
    startDate: '2026-01-05',
    dueDay: 5,
    familyNetPercent: 90,
    familyMemberOwner: 'Sílvia Moro (Mãe)',
    status: 'Ativo',
    companyName: 'Moro Administradora de Locações',
    notes: 'Contrato de locação residencial de 12 meses. Repasse de 90% para Sílvia Moro através do faturamento.'
  },
  {
    id: 'contract-2',
    clientId: 'cli-2',
    tenantName: 'Mariana Junqueira',
    tenantPhone: '(11) 99344-8855',
    propertyId: 'prop-2',
    propertyCode: 'CA0401',
    monthlyRent: 6500,
    installmentsCount: 24,
    startDate: '2026-03-10',
    dueDay: 10,
    familyNetPercent: 90,
    familyMemberOwner: 'Carlos Moro (Tio)',
    status: 'Ativo',
    companyName: 'Moro Administradora de Locações',
    notes: 'Contrato de locação de 24 parcelas. Repasse familiar de 90% para Carlos Moro.'
  }
];

