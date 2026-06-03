/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { 
  Building, Users, Wallet, CreditCard, Bell, Lock, 
  Briefcase, Calendar, LayoutDashboard, Menu, X, Globe, User, FileText
} from 'lucide-react';

// Tipos
import { 
  Property, Client, BankAccount, FinancialTransaction, 
  DailySettlement, Supplier, EmailNotification, Visit, LeaseContract 
} from './types';

// Dados Iniciais e LocalStorage Helpers
import { 
  initialProperties, initialClients, initialBankAccounts, 
  initialTransactions, initialSettlements, initialSuppliers, 
  initialNotifications, initialVisits, initialLeaseContracts, getLocalStorageData, setLocalStorageData 
} from './data/mockData';

// Componentes Customizados
import { Dashboard } from './components/Dashboard';
import { PropertiesManager } from './components/PropertiesManager';
import { ClientsManager } from './components/ClientsManager';
import { DigitalCashbook } from './components/DigitalCashbook';
import { FinancialManager } from './components/FinancialManager';
import { DailySettlementManager } from './components/DailySettlement';
import { SuppliersManager } from './components/SuppliersManager';
import { NotificationCenter } from './components/NotificationCenter';
import { VisitsManager } from './components/VisitsManager';
import { LeaseContractsManager } from './components/LeaseContractsManager';

export default function App() {
  // Estados de navegação e layout
  const [currentView, setCurrentView] = useState<string>('dashboard');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);

  // Estados dos Dados gerenciados com localStorage Caching
  const [properties, setProperties] = useState<Property[]>(() => 
    getLocalStorageData('properties', initialProperties)
  );
  const [clients, setClients] = useState<Client[]>(() => 
    getLocalStorageData('clients', initialClients)
  );
  const [accounts, setAccounts] = useState<BankAccount[]>(() => 
    getLocalStorageData('accounts', initialBankAccounts)
  );
  const [transactions, setTransactions] = useState<FinancialTransaction[]>(() => 
    getLocalStorageData('transactions', initialTransactions)
  );
  const [settlements, setSettlements] = useState<DailySettlement[]>(() => 
    getLocalStorageData('settlements', initialSettlements)
  );
  const [suppliers, setSuppliers] = useState<Supplier[]>(() => 
    getLocalStorageData('suppliers', initialSuppliers)
  );
  const [notifications, setNotifications] = useState<EmailNotification[]>(() => 
    getLocalStorageData('notifications', initialNotifications)
  );
  const [visits, setVisits] = useState<Visit[]>(() => 
    getLocalStorageData('visits', initialVisits)
  );
  const [leaseContracts, setLeaseContracts] = useState<LeaseContract[]>(() => 
    getLocalStorageData('leaseContracts', initialLeaseContracts)
  );

  // Modais Universais (Interoperabilidade de Atas Rápidas do Dashboard)
  const [isAddPropOpen, setIsAddPropOpen] = useState<boolean>(false);
  const [isAddClientOpen, setIsAddClientOpen] = useState<boolean>(false);
  const [isAddVisitOpen, setIsAddVisitOpen] = useState<boolean>(false);
  const [isAddTxOpen, setIsAddTxOpen] = useState<boolean>(false);

  // Sincronização em Lote com localStorage em decorrência de mutações de State
  useEffect(() => { setLocalStorageData('properties', properties); }, [properties]);
  useEffect(() => { setLocalStorageData('clients', clients); }, [clients]);
  useEffect(() => { setLocalStorageData('accounts', accounts); }, [accounts]);
  useEffect(() => { setLocalStorageData('transactions', transactions); }, [transactions]);
  useEffect(() => { setLocalStorageData('settlements', settlements); }, [settlements]);
  useEffect(() => { setLocalStorageData('suppliers', suppliers); }, [suppliers]);
  useEffect(() => { setLocalStorageData('notifications', notifications); }, [notifications]);
  useEffect(() => { setLocalStorageData('visits', visits); }, [visits]);
  useEffect(() => { setLocalStorageData('leaseContracts', leaseContracts); }, [leaseContracts]);

  // --- Handlers de Ações dos Módulos ---

  // Imóveis
  const handleAddProperty = (newProperty: Property) => {
    setProperties((prev) => [newProperty, ...prev]);
  };
  const handleUpdateProperty = (id: string, updated: Partial<Property>) => {
    setProperties((prev) => prev.map((p) => p.id === id ? { ...p, ...updated } : p));
  };
  const handleDeleteProperty = (id: string) => {
    setProperties((prev) => prev.filter((p) => p.id !== id));
  };

  // Clientes
  const handleAddClient = (newClient: Client) => {
    setClients((prev) => [newClient, ...prev]);
  };
  const handleUpdateClient = (id: string, updated: Partial<Client>) => {
    setClients((prev) => prev.map((c) => c.id === id ? { ...c, ...updated } : c));
  };
  const handleDeleteClient = (id: string) => {
    setClients((prev) => prev.filter((c) => c.id !== id));
  };

  // Caixa Bancário
  const handleAddAccount = (newAccount: BankAccount) => {
    setAccounts((prev) => [...prev, newAccount]);
  };
  const handleUpdateAccount = (id: string, updated: Partial<BankAccount>) => {
    setAccounts((prev) => prev.map((a) => a.id === id ? { ...a, ...updated } : a));
  };
  const handleDeleteAccount = (id: string) => {
    setAccounts((prev) => prev.filter((a) => a.id !== id));
  };

  // Transações / Contas
  const handleAddTransaction = (newTx: FinancialTransaction) => {
    setTransactions((prev) => [newTx, ...prev]);
  };
  const handleUpdateTransaction = (id: string, updated: Partial<FinancialTransaction>) => {
    setTransactions((prev) => prev.map((t) => t.id === id ? { ...t, ...updated } : t));
  };
  const handleDeleteTransaction = (id: string) => {
    setTransactions((prev) => prev.filter((t) => t.id !== id));
  };

  // Caixa Diário (Fechamento)
  const handleCloseSettlement = (id: string, closingData: { closedBy: string, observations: string, closingBalance: number }) => {
    // Para calcular os relatórios estáticos finais de entradas e saídas
    const todayStr = '2026-06-03';
    const activeTodayTxs = transactions.filter(t => t.paymentDate === todayStr && t.status === 'Pago');
    let inflow = 0;
    let outflow = 0;
    activeTodayTxs.forEach(t => {
      if (t.type === 'Receita') inflow += t.amount;
      else outflow += t.amount;
    });

    setSettlements((prev) => prev.map((s) => s.id === id ? { 
      ...s, 
      status: 'Fechado' as const,
      closedBy: closingData.closedBy,
      observations: closingData.observations,
      closingBalance: closingData.closingBalance,
      totalInflow: inflow,
      totalOutflow: outflow
    } : s));
  };
  const handleOpenNewSettlement = (newSettlement: DailySettlement) => {
    setSettlements((prev) => [...prev, newSettlement]);
  };

  // Fornecedores
  const handleAddSupplier = (newSup: Supplier) => {
    setSuppliers((prev) => [newSup, ...prev]);
  };
  const handleUpdateSupplier = (id: string, updated: Partial<Supplier>) => {
    setSuppliers((prev) => prev.map((s) => s.id === id ? { ...s, ...updated } : s));
  };
  const handleDeleteSupplier = (id: string) => {
    setSuppliers((prev) => prev.filter((s) => s.id !== id));
  };

  // Notificações por E-mail
  const handleSendNotification = (newNot: EmailNotification) => {
    setNotifications((prev) => [newNot, ...prev]);
  };
  const handleClearNotifications = () => {
    setNotifications([]);
  };

  // Visitas
  const handleAddVisit = (newVisit: Visit) => {
    setVisits((prev) => [newVisit, ...prev]);
  };
  const handleUpdateVisit = (id: string, updated: Partial<Visit>) => {
    setVisits((prev) => prev.map((v) => v.id === id ? { ...v, ...updated } : v));
  };
  const handleDeleteVisit = (id: string) => {
    setVisits((prev) => prev.filter((v) => v.id !== id));
  };

  // Contratos de Aluguel
  const handleAddLeaseContract = (newContract: LeaseContract) => {
    setLeaseContracts((prev) => [newContract, ...prev]);

    // 1. Atualizar o Imóvel relacionado
    setProperties((prevProps) =>
      prevProps.map((p) =>
        p.id === newContract.propertyId
          ? {
              ...p,
              status: 'Alugado' as const,
              tenantName: newContract.tenantName,
              tenantPhone: newContract.tenantPhone,
              rentDueDate: newContract.dueDay,
              rentPrice: newContract.monthlyRent,
              familyNetPercent: newContract.familyNetPercent,
              familyMemberOwner: newContract.familyMemberOwner,
            }
          : p
      )
    );

    // 2. Atualizar o Cliente se existir na base, mudando para Inquilino e Ativo
    setClients((prevClients) =>
      prevClients.map((c) =>
        c.id === newContract.clientId
          ? {
              ...c,
              role: 'Inquilino' as const,
              status: 'Ativo' as const,
            }
          : c
      )
    );

    // 3. Gerar as parcelas de receitas financeiras (Emissão das parcelas)
    const generatedTxs: FinancialTransaction[] = [];
    const baseDate = new Date(newContract.startDate + 'T00:00:00');
    
    // Pegar o primeiro accountId disponível para receber os lançamentos de aluguel por padrão
    const defaultAccountId = accounts.length > 0 ? accounts[0].id : 'acc-1';

    for (let i = 0; i < newContract.installmentsCount; i++) {
      const currentDueDate = new Date(baseDate.getFullYear(), baseDate.getMonth() + i, newContract.dueDay);
      const yearStr = currentDueDate.getFullYear();
      const monthStr = String(currentDueDate.getMonth() + 1).padStart(2, '0');
      const dayStr = String(currentDueDate.getDate()).padStart(2, '0');
      const dueDateStr = `${yearStr}-${monthStr}-${dayStr}`;

      const installmentNum = i + 1;
      generatedTxs.push({
        id: `tx-lease-${newContract.id}-${installmentNum}-${Date.now()}`,
        title: `Aluguel ${newContract.propertyCode} - Parcela ${installmentNum}/${newContract.installmentsCount}`,
        type: 'Receita',
        amount: newContract.monthlyRent,
        dueDate: dueDateStr,
        status: 'Pendente',
        category: 'Comissão Aluguel',
        accountId: defaultAccountId,
        recurrence: 'Única',
        entityName: newContract.tenantName,
        companyName: newContract.companyName || 'Moro Administradora de Locações'
      });
    }

    setTransactions((prevTxs) => [...generatedTxs, ...prevTxs]);
  };

  const handleCancelLeaseContract = (id: string) => {
    setLeaseContracts((prev) =>
      prev.map((c) => (c.id === id ? { ...c, status: 'Cancelado' as const } : c))
    );
    // Também liberamos o imóvel de volta para Disponível
    const findContract = leaseContracts.find((c) => c.id === id);
    if (findContract) {
      setProperties((prevProps) =>
        prevProps.map((p) =>
          p.id === findContract.propertyId
            ? {
                ...p,
                status: 'Disponível' as const,
                tenantName: undefined,
                tenantPhone: undefined,
              }
            : p
        )
      );
    }
  };

  const handleUpdateLeaseContract = (id: string, updated: Partial<LeaseContract>) => {
    setLeaseContracts((prev) =>
      prev.map((c) => (c.id === id ? { ...c, ...updated } : c))
    );
  };

  // Lista dos botões de menu lateral para renderização iterativa
  const menuItems = [
    { id: 'dashboard', label: 'Painel Principal', icon: LayoutDashboard },
    { id: 'properties', label: 'Gestão de Imóveis', icon: Building },
    { id: 'clients', label: 'Gestão de Clientes', icon: Users },
    { id: 'contracts', label: 'Contratos de Aluguel', icon: FileText },
    { id: 'cashbook', label: 'Livro Caixa Digital', icon: Wallet },
    { id: 'financial', label: 'Contas a Pagar / Rec', icon: CreditCard },
    { id: 'notifications', label: 'Notificações E-mail', icon: Bell },
    { id: 'settlement', label: 'Fechamento de Caixa', icon: Lock },
    { id: 'suppliers', label: 'Fichário Fornecedores', icon: Briefcase },
    { id: 'visits', label: 'Agenda de Visitas', icon: Calendar },
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col md:flex-row font-sans text-[#1E293B]">
      
      {/* Botão de Hamburger flutuante / Cabeçalho para telas mobile */}
      <div className="md:hidden bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between z-40 sticky top-0">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-[#6366F1] flex items-center justify-center text-white font-bold text-sm shadow-sm animate-scale-up">
            I
          </div>
          <span className="font-sans font-extrabold text-sm text-slate-900 tracking-tight">ImobiGest PRO</span>
        </div>
        
        <button
          id="btn-mobile-menu"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="p-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
        >
          {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Sidebar de Navegação Superior-Esquerdo (Desktop fixo, Mobile Drawer) */}
      <aside 
        id="sidebar-navigation"
        className={`fixed inset-y-0 left-0 bg-[#0F172A] border-r border-slate-800 w-64 transform ${
          isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        } md:translate-x-0 transition-transform duration-300 ease-in-out z-50 md:sticky md:top-0 h-screen flex flex-col justify-between`}
      >
        <div className="py-6 flex flex-col flex-1 overflow-y-auto">
          {/* Logo da Marca */}
          <div className="px-6 flex items-center justify-between mb-8">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#6366F1] flex items-center justify-center text-white font-bold text-base shadow-md">
                I
              </div>
              <div>
                <span className="font-sans font-black text-base text-white tracking-tight block leading-none">ImobiGest</span>
                <span className="text-[9px] font-bold text-indigo-400 block tracking-widest mt-0.5 uppercase">Agenciamento</span>
              </div>
            </div>

            {/* Close no mobile */}
            <button
              id="close-mobile-menu"
              onClick={() => setIsMobileMenuOpen(false)}
              className="md:hidden p-1 rounded-lg text-slate-400 hover:text-slate-200"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Links do Menu */}
          <nav className="px-3 space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentView === item.id;
              
              return (
                <button
                  key={item.id}
                  id={`nav-link-${item.id}`}
                  onClick={() => {
                    setCurrentView(item.id);
                    setIsMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-xs font-semibold tracking-wide transition-all ${
                    isActive 
                      ? 'bg-[#334155] text-[#F8FAFC] shadow-sm' 
                      : 'text-[#94A3B8] hover:bg-slate-850 hover:text-[#F8FAFC]'
                  }`}
                >
                  <Icon className={`w-4 h-4 flex-shrink-0 ${isActive ? 'text-[#6366F1]' : 'text-slate-500'}`} />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Footer do Operador Logado */}
        <div className="p-4 border-t border-slate-800 bg-[#0F172A] space-y-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-slate-200 font-extrabold text-xs border border-[#6366F1]">
              WM
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-slate-100 truncate">Wagner Moro</p>
              <p className="text-[9.5px] text-indigo-400 font-bold leading-none flex items-center gap-0.5 mt-0.5">
                ● Operador Master
              </p>
            </div>
          </div>

          {/* Plano Pro Indicator de Cota - Extraído do design HTML */}
          <div className="bg-slate-800/60 p-3 rounded-lg text-[11px] text-[#94A3B8] border border-slate-800">
            <div className="flex justify-between items-center mb-1">
              <span className="font-semibold text-slate-200">Plano Pro</span>
              <span className="text-[9.5px]">75% cota</span>
            </div>
            <div className="h-1 bg-slate-705 bg-slate-700 rounded-full overflow-hidden">
              <div className="w-[75%] h-full bg-[#6366F1] rounded-full"></div>
            </div>
          </div>

          <div className="pt-1.5 border-t border-slate-800 text-[9px] font-mono text-slate-400 leading-relaxed flex items-center justify-between">
            <span>AUDIT: 2026</span>
            <span className="flex items-center gap-0.5 leading-none text-indigo-400 font-semibold"><Globe className="w-3 h-3 text-indigo-400" /> Ativo</span>
          </div>
        </div>
      </aside>

      {/* Capa de Transição para o mobile menu drawer */}
      {isMobileMenuOpen && (
        <div 
          onClick={() => setIsMobileMenuOpen(false)}
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-40 md:hidden"
        />
      )}

      {/* Área de Conteúdo da Direita */}
      <main id="main-content" className="flex-1 p-4 sm:p-6 md:p-8 overflow-x-hidden min-h-0 bg-slate-50">
        <div className="max-w-7xl mx-auto">
           {currentView === 'dashboard' && (
            <Dashboard 
              properties={properties}
              clients={clients}
              accounts={accounts}
              transactions={transactions}
              visits={visits}
              leaseContracts={leaseContracts}
              onNavigate={(view) => setCurrentView(view)}
              onOpenAddPropertyModal={() => { setIsAddPropOpen(true); setCurrentView('properties'); }}
              onOpenAddClientModal={() => { setIsAddClientOpen(true); setCurrentView('clients'); }}
              onOpenAddVisitModal={() => { setIsAddVisitOpen(true); setCurrentView('visits'); }}
              onUpdateTransaction={handleUpdateTransaction}
            />
          )}

          {currentView === 'properties' && (
            <PropertiesManager 
              properties={properties}
              clients={clients}
              onAddProperty={handleAddProperty}
              onUpdateProperty={handleUpdateProperty}
              onDeleteProperty={handleDeleteProperty}
              isAddModalOpen={isAddPropOpen}
              onCloseAddModal={() => setIsAddPropOpen(false)}
              onOpenAddModal={() => setIsAddPropOpen(true)}
            />
          )}

          {currentView === 'clients' && (
            <ClientsManager 
              clients={clients}
              properties={properties}
              onAddClient={handleAddClient}
              onUpdateClient={handleUpdateClient}
              onDeleteClient={handleDeleteClient}
              isAddModalOpen={isAddClientOpen}
              onCloseAddModal={() => setIsAddClientOpen(false)}
              onOpenAddModal={() => setIsAddClientOpen(true)}
            />
          )}

          {currentView === 'contracts' && (
            <LeaseContractsManager 
              properties={properties}
              clients={clients}
              accounts={accounts}
              transactions={transactions}
              leaseContracts={leaseContracts}
              onAddLeaseContract={handleAddLeaseContract}
              onCancelLeaseContract={handleCancelLeaseContract}
              onUpdateLeaseContract={handleUpdateLeaseContract}
              onUpdateTransaction={handleUpdateTransaction}
              onNavigate={(view) => setCurrentView(view)}
            />
          )}

          {currentView === 'cashbook' && (
            <DigitalCashbook 
              accounts={accounts}
              transactions={transactions}
              onAddAccount={handleAddAccount}
              onUpdateAccount={handleUpdateAccount}
              onDeleteAccount={handleDeleteAccount}
              onAddTransaction={handleAddTransaction}
            />
          )}

          {currentView === 'financial' && (
            <FinancialManager 
              transactions={transactions}
              accounts={accounts}
              onAddTransaction={handleAddTransaction}
              onUpdateTransaction={handleUpdateTransaction}
              onDeleteTransaction={handleDeleteTransaction}
              onUpdateAccount={handleUpdateAccount}
              isAddModalOpen={isAddTxOpen}
              onCloseAddModal={() => setIsAddTxOpen(false)}
              onOpenAddModal={() => setIsAddTxOpen(true)}
            />
          )}

          {currentView === 'settlement' && (
            <DailySettlementManager 
              settlements={settlements}
              transactions={transactions}
              onCloseSettlement={handleCloseSettlement}
              onOpenNewSettlement={handleOpenNewSettlement}
            />
          )}

          {currentView === 'suppliers' && (
            <SuppliersManager 
              suppliers={suppliers}
              transactions={transactions}
              onAddSupplier={handleAddSupplier}
              onUpdateSupplier={handleUpdateSupplier}
              onDeleteSupplier={handleDeleteSupplier}
            />
          )}

          {currentView === 'notifications' && (
            <NotificationCenter 
              notifications={notifications}
              clients={clients}
              onSendNotification={handleSendNotification}
              onClearHistory={handleClearNotifications}
            />
          )}

          {currentView === 'visits' && (
            <VisitsManager 
              visits={visits}
              properties={properties}
              clients={clients}
              onAddVisit={handleAddVisit}
              onUpdateVisit={handleUpdateVisit}
              onDeleteVisit={handleDeleteVisit}
              isAddModalOpen={isAddVisitOpen}
              onCloseAddModal={() => setIsAddVisitOpen(false)}
              onOpenAddModal={() => setIsAddVisitOpen(true)}
            />
          )}
        </div>
      </main>
    </div>
  );
}
