/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { 
  Building, Users, Wallet, CreditCard, Bell, Lock, 
  Briefcase, Calendar, TrendingUp, ArrowUpRight, ArrowDownRight, Plus, Eye,
  Paperclip, Upload, X, FileText
} from 'lucide-react';
import { Property, Client, BankAccount, FinancialTransaction, Visit, LeaseContract } from '../types';

interface DashboardProps {
  properties: Property[];
  clients: Client[];
  accounts: BankAccount[];
  transactions: FinancialTransaction[];
  visits: Visit[];
  leaseContracts: LeaseContract[];
  onNavigate: (view: string) => void;
  onOpenAddPropertyModal: () => void;
  onOpenAddClientModal: () => void;
  onOpenAddVisitModal: () => void;
  onUpdateTransaction: (id: string, updated: Partial<FinancialTransaction>) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  properties,
  clients,
  accounts,
  transactions,
  visits,
  leaseContracts,
  onNavigate,
  onOpenAddPropertyModal,
  onOpenAddClientModal,
  onOpenAddVisitModal,
  onUpdateTransaction,
}) => {
  const [selectedMaturityTab, setSelectedMaturityTab] = useState<'hoje' | 'atrasados' | 'mensal'>('hoje');
  const [selectedDayOfMonth, setSelectedDayOfMonth] = useState<number | null>(null);
  const [dashboardViewingReceipt, setDashboardViewingReceipt] = useState<FinancialTransaction | null>(null);

  const handleDashFileAttach = (e: React.ChangeEvent<HTMLInputElement>, txId: string) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      onUpdateTransaction(txId, {
        receiptUrl: reader.result as string,
        receiptName: file.name,
        status: 'Pago',
        paymentDate: todayStr
      });
    };
    reader.readAsDataURL(file);
  };

  // Filtrar transações de aluguel
  const rentTransactions = useMemo(() => {
    return transactions.filter(t => t.title.toLowerCase().includes('aluguel') || t.category === 'Comissão Aluguel');
  }, [transactions]);

  const todayStr = '2026-06-03'; // Data base de auditoria real do sistema

  const rentStats = useMemo(() => {
    const listHoje = rentTransactions.filter(t => t.dueDate === todayStr);
    const listAtrasados = rentTransactions.filter(t => {
      if (t.status === 'Pago') return false;
      const tDate = new Date(t.dueDate + 'T00:00:00');
      const todayDate = new Date(todayStr + 'T00:00:00');
      return tDate < todayDate;
    });
    
    // Todos de Junho/2026
    const listMensal = rentTransactions.filter(t => t.dueDate.startsWith('2026-06'));

    const totalReceitasMonth = listMensal.reduce((acc, t) => acc + t.amount, 0);
    const totalPagasMonth = listMensal.filter(t => t.status === 'Pago').reduce((acc, t) => acc + t.amount, 0);

    return {
      listHoje,
      listAtrasados,
      listMensal,
      totalReceitasMonth,
      totalPagasMonth
    };
  }, [rentTransactions]);

  // Dias com vencimento neste mês para renderizar o painel mensal
  const dueDaysInMonth = useMemo(() => {
    const days = new Set<number>();
    rentTransactions.forEach(t => {
      if (t.dueDate.startsWith('2026-06')) {
        const day = new Date(t.dueDate + 'T00:00:00').getDate();
        days.add(day);
      }
    });
    return Array.from(days).sort((a, b) => a - b);
  }, [rentTransactions]);

  // Transações de aluguel filtradas pelo dia do mês selecionado
  const transactionsForSelectedDay = useMemo(() => {
    if (selectedDayOfMonth === null) return [];
    return rentTransactions.filter(t => {
      const dateParts = t.dueDate.split('-');
      return dateParts[0] === '2026' && dateParts[1] === '06' && Number(dateParts[2]) === selectedDayOfMonth;
    });
  }, [selectedDayOfMonth, rentTransactions]);

  // Calculos financeiros
  const totalInflowBank = useMemo(() => {
    return accounts.reduce((acc, account) => acc + account.balance, 0);
  }, [accounts]);

  const pendingReceivables = useMemo(() => {
    return transactions
      .filter(t => t.type === 'Receita' && t.status === 'Pendente')
      .reduce((acc, t) => acc + t.amount, 0);
  }, [transactions]);

  const pendingPayables = useMemo(() => {
    return transactions
      .filter(t => t.type === 'Despesa' && t.status === 'Pendente')
      .reduce((acc, t) => acc + t.amount, 0);
  }, [transactions]);

  // Visitas próximas
  const upcomingVisits = useMemo(() => {
    return visits
      .filter(v => v.status === 'Agendada')
      .sort((a, b) => new Date(`${a.date}T${a.time}`).getTime() - new Date(`${b.date}T${b.time}`).getTime())
      .slice(0, 5);
  }, [visits]);

  // Imóveis Recentes
  const recentProperties = useMemo(() => {
    return properties.slice(0, 3);
  }, [properties]);

  // Estatísticas de Imóveis
  const propertyStats = useMemo(() => {
    const total = properties.length;
    const disponivel = properties.filter(p => p.status === 'Disponível').length;
    const reservado = properties.filter(p => p.status === 'Reservado').length;
    const vendido = properties.filter(p => p.status === 'Vendido').length;
    const alugado = properties.filter(p => p.status === 'Alugado').length;

    return { total, disponivel, reservado, vendido, alugado };
  }, [properties]);

  // Formatador de Moeda
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Cabeçalho */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-200/80 pb-5">
        <div>
          <h1 id="dashboard-title" className="text-2xl md:text-3xl font-sans font-bold text-slate-900 tracking-tight">
            Painel de Controle Imobiliário
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Gestão consolidada de carteira, clientes e movimentações financeiras.
          </p>
        </div>
        
        {/* Ações Rápidas */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            id="btn-add-property-dash"
            onClick={onOpenAddPropertyModal}
            className="flex items-center gap-1.5 px-4 py-2 bg-[#6366F1] hover:bg-[#4F46E5] text-white font-medium text-xs rounded-lg hover:shadow-md transition-all active:scale-95 cursor-pointer shadow-sm"
          >
            <Plus className="w-4 h-4" /> Novo Imóvel
          </button>
          
          <button
            id="btn-add-client-dash"
            onClick={onOpenAddClientModal}
            className="flex items-center gap-1.5 px-4 py-2 bg-slate-900 text-white font-medium text-xs rounded-lg hover:bg-slate-800 hover:shadow-md transition-all active:scale-95 cursor-pointer shadow-sm"
          >
            <Plus className="w-4 h-4" /> Novo Cliente
          </button>

          <button
            id="btn-add-visit-dash"
            onClick={onOpenAddVisitModal}
            className="flex items-center gap-1.5 px-4 py-2 bg-white text-slate-700 border border-slate-200 font-medium text-xs rounded-lg hover:bg-slate-50 hover:shadow-sm transition-all active:scale-95 cursor-pointer"
          >
            <Calendar className="w-4 h-4" /> Agendar Visita
          </button>
        </div>
      </div>

      {/* Cards de Métricas Rápidas */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total em Contas (Livro Caixa) */}
        <div id="metric-card-balance" className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs flex items-start justify-between">
          <div className="space-y-2">
            <span className="text-xs font-mono text-slate-400 uppercase tracking-widest font-semibold block">SALDO LIVRO CAIXA</span>
            <h2 className="text-2xl font-bold font-sans text-slate-900 tracking-tight">
              {formatCurrency(totalInflowBank)}
            </h2>
            <p className="text-xs text-[#166534] flex items-center gap-1 font-medium">
              <TrendingUp className="w-3.5 h-3.5" /> Caixas consolidados
            </p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center text-[#6366F1]">
            <Wallet className="w-5 h-5" />
          </div>
        </div>

        {/* Contas a Receber Pendentes */}
        <div id="metric-card-receivables" className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs flex items-start justify-between">
          <div className="space-y-2">
            <span className="text-xs font-mono text-slate-400 uppercase tracking-widest font-semibold block">CONTAS A RECEBER</span>
            <h2 className="text-2xl font-bold font-sans text-amber-600 tracking-tight">
              {formatCurrency(pendingReceivables)}
            </h2>
            <p className="text-xs text-slate-500 font-medium">
              Previsão de comissão ativa
            </p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-amber-50 border border-amber-150 flex items-center justify-center text-amber-600">
            <ArrowUpRight className="w-5 h-5" />
          </div>
        </div>

        {/* Contas a Pagar Pendentes */}
        <div id="metric-card-payables" className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs flex items-start justify-between">
          <div className="space-y-2">
            <span className="text-xs font-mono text-slate-400 uppercase tracking-widest font-semibold block">CONTAS A PAGAR</span>
            <h2 className="text-2xl font-bold font-sans text-rose-600 tracking-tight">
              {formatCurrency(pendingPayables)}
            </h2>
            <p className="text-xs text-slate-500 font-medium">
              Despesas e repasses pendentes
            </p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-rose-50 border border-rose-150 flex items-center justify-center text-rose-600">
            <ArrowDownRight className="w-5 h-5" />
          </div>
        </div>

        {/* Imóveis Disponíveis */}
        <div id="metric-card-properties" className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs flex items-start justify-between">
          <div className="space-y-2">
            <span className="text-xs font-mono text-slate-400 uppercase tracking-widest font-semibold block">DISPONIBILIDADE</span>
            <h2 className="text-2xl font-bold font-sans text-slate-800 tracking-tight">
              {propertyStats.disponivel} <span className="text-sm font-normal text-slate-450 text-slate-500">/ {propertyStats.total}</span>
            </h2>
            <p className="text-xs text-slate-500 font-medium">
              Imóveis ativos com agenciamento
            </p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-700">
            <Building className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* SEÇÃO INÉDITA: Indicadores de Vencimento Diários de Aluguel */}
      <div id="rent-due-dates-panel" className="bg-white p-6 rounded-2xl border border-slate-200/85 shadow-xs space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100 pb-4">
          <div className="space-y-1">
            <h3 id="rent-due-title" className="text-base font-sans font-bold text-slate-900 tracking-tight flex items-center gap-2">
              <Calendar className="w-5 h-5 text-[#6366F1]" /> Indicadores Diários de Vencimento de Aluguel
            </h3>
            <p className="text-xs text-slate-500">
              Acompanhamento de fluxo de recebimento de locações por dia de vencimento em tempo real. Data Base: <strong className="text-slate-800">03/06/2026</strong>
            </p>
          </div>

          <div className="flex items-center gap-1 bg-slate-50 p-1 rounded-lg border border-slate-150">
            <button
              id="tab-rent-today"
              onClick={() => { setSelectedMaturityTab('hoje'); setSelectedDayOfMonth(null); }}
              className={`text-[10px] font-bold px-2.5 py-1.5 rounded transition-all cursor-pointer ${
                selectedMaturityTab === 'hoje' && selectedDayOfMonth === null
                  ? 'bg-white text-slate-900 shadow-xs border border-slate-200/30'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              Hoje ({rentStats.listHoje.length})
            </button>
            <button
              id="tab-rent-overdue"
              onClick={() => { setSelectedMaturityTab('atrasados'); setSelectedDayOfMonth(null); }}
              className={`text-[10px] font-bold px-2.5 py-1.5 rounded transition-all cursor-pointer ${
                selectedMaturityTab === 'atrasados' && selectedDayOfMonth === null
                  ? 'bg-rose-50 text-rose-750 font-bold border border-rose-100'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              Atrasados ({rentStats.listAtrasados.length})
            </button>
            <button
              id="tab-rent-monthly"
              onClick={() => { setSelectedMaturityTab('mensal'); setSelectedDayOfMonth(null); }}
              className={`text-[10px] font-bold px-2.5 py-1.5 rounded transition-all cursor-pointer ${
                selectedMaturityTab === 'mensal' || selectedDayOfMonth !== null
                  ? 'bg-white text-slate-900 shadow-xs border border-slate-200/30'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              Calendário Mensal
            </button>
          </div>
        </div>

        {/* Mini Kpis Consolidados */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-sans">
          <div className="bg-indigo-50/50 p-4 rounded-xl border border-indigo-150/40 relative overflow-hidden">
            <p className="text-[10px] uppercase font-bold tracking-wider text-indigo-700">FATURAMENTO DE COMPLIANCE</p>
            <h4 className="text-lg font-black text-indigo-900 mt-1">{formatCurrency(rentStats.totalReceitasMonth)}</h4>
            <p className="text-[9.5px] text-indigo-700/80 mt-1 font-medium">Previsto total para Junho/2026</p>
          </div>
          <div className="bg-emerald-50/50 p-4 rounded-xl border border-emerald-150/40 relative overflow-hidden">
            <p className="text-[10px] uppercase font-bold tracking-wider text-[#166534]">ALUGUÉIS CONSOLIDADOS</p>
            <h4 className="text-lg font-black text-[#166534] mt-1">{formatCurrency(rentStats.totalPagasMonth)}</h4>
            <p className="text-[9.5px] text-emerald-700/85 mt-1 font-semibold">
              Efetuado ({rentStats.totalReceitasMonth > 0 ? Math.round((rentStats.totalPagasMonth / rentStats.totalReceitasMonth) * 100) : 0}% de adimplência)
            </p>
          </div>
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-150 p-4 flex flex-col justify-between">
            <div className="flex justify-between items-center text-[10px] font-mono text-slate-400">
              <span className="font-bold">STATUS CONTRUTIVO</span>
              <span className="font-bold text-indigo-500">MÉTRICA</span>
            </div>
            <p className="text-[11px] text-slate-500 leading-tight mt-1.5">
              Administração automatizada Moro Administradora. Acompanhe as parcelas de locação em tempo real.
            </p>
          </div>
        </div>

        {/* Calendário de Dias de Vencimento Mensal */}
        {(selectedMaturityTab === 'mensal' || selectedDayOfMonth !== null) && (
          <div className="space-y-3 bg-slate-50/50 p-4 rounded-xl border border-slate-150/80">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block">Calendário de Junho/2026 (Selecione o Dia para filtrar inquilinos):</span>
              {selectedDayOfMonth && (
                <button 
                  onClick={() => setSelectedDayOfMonth(null)}
                  className="text-[10px] font-bold text-indigo-600 hover:underline cursor-pointer"
                >
                  Ver Todo o Mês
                </button>
              )}
            </div>

            {/* Grid dos Dias do Mês */}
            <div className="grid grid-cols-7 sm:grid-cols-10 md:grid-cols-15 gap-1.5">
              {Array.from({ length: 30 }, (_, index) => {
                const dayNum = index + 1;
                const hasDue = dueDaysInMonth.includes(dayNum);
                const hasPending = rentTransactions.some(t => {
                  if (t.status === 'Pago') return false;
                  const d = new Date(t.dueDate + 'T00:00:00');
                  return d.getDate() === dayNum && t.dueDate.startsWith('2026-06');
                });

                const isSelected = selectedDayOfMonth === dayNum;

                return (
                  <button
                    key={dayNum}
                    type="button"
                    onClick={() => {
                      setSelectedDayOfMonth(dayNum);
                      setSelectedMaturityTab('mensal');
                    }}
                    className={`h-9 rounded-lg flex flex-col items-center justify-center relative transition-all border cursor-pointer text-xs ${
                      isSelected 
                        ? 'bg-indigo-600 border-indigo-700 text-white shadow-md scale-105 z-10 font-bold' 
                        : hasDue
                          ? hasPending
                            ? 'bg-amber-50 border-amber-300 text-amber-950 hover:bg-amber-100 font-bold font-mono'
                            : 'bg-emerald-50 border-emerald-300 text-emerald-950 hover:bg-emerald-105 font-bold font-mono'
                          : 'bg-white border-slate-150 text-slate-400 hover:bg-slate-50'
                    }`}
                  >
                    <span>{dayNum}</span>
                    {hasDue && (
                      <span className={`w-1 h-1 rounded-full absolute bottom-1 ${
                        isSelected 
                          ? 'bg-white' 
                          : hasPending 
                            ? 'bg-amber-500' 
                            : 'bg-emerald-500'
                      }`} />
                    )}
                  </button>
                );
              })}
            </div>
            <p className="text-[10px] text-slate-400 font-mono">
              Legenda: <span className="inline-block w-2.5 h-2.5 rounded-full bg-emerald-500 align-middle mr-1" /> Em Dia | <span className="inline-block w-2.5 h-2.5 rounded-full bg-amber-500 align-middle mr-1" /> Pendente / Atrasado
            </p>
          </div>
        )}

        {/* LISTA DAS PORTARIAS DO MÊS */}
        <div id="dashboard-rents-list" className="space-y-3">
          <h4 className="text-xs font-bold text-slate-800 uppercase tracking-widest block font-mono">
            {selectedDayOfMonth !== null 
              ? `ALUGUÉIS VENCENDO NO DIA ${selectedDayOfMonth}/06/2026` 
              : selectedMaturityTab === 'hoje' 
                ? 'ALUGUÉIS VENCENDO HOJE (03/06/2026)' 
                : selectedMaturityTab === 'atrasados' 
                  ? 'COBRANÇAS DE LOCAÇÃO ATRASADAS' 
                  : 'TODOS OS ALUGUÉIS PREVISTOS NO MÊS'}
          </h4>

          {/* Renderização física das parcelas */}
          {(() => {
            const listToDisplay = selectedDayOfMonth !== null 
              ? transactionsForSelectedDay 
              : selectedMaturityTab === 'hoje' 
                ? rentStats.listHoje 
                : selectedMaturityTab === 'atrasados' 
                  ? rentStats.listAtrasados 
                  : rentStats.listMensal;

            if (listToDisplay.length === 0) {
              return (
                <div className="p-8 text-center text-xs text-slate-400 border border-dashed border-slate-150 rounded-xl bg-slate-50/30">
                  Nenhum aluguel programado ou pendente sob estes parâmetros.
                </div>
              );
            }

            return (
              <div className="divide-y divide-slate-100 border border-slate-150 rounded-xl bg-white overflow-hidden shadow-xs text-xs">
                {listToDisplay.map((tx) => {
                  const isPaid = tx.status === 'Pago';
                  const pMatch = tx.title.match(/Parcela (\d+\/\d+)/i);
                  const parStr = pMatch ? pMatch[1] : '';

                  const cMatch = tx.title.match(/AP[0-9]+|CA[0-9]+|TE[0-9]+/i);
                  const codeStr = cMatch ? cMatch[0] : 'Imóvel';

                  return (
                    <div key={tx.id} className="p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 hover:bg-slate-50/40">
                      <div className="space-y-1 pr-2 min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-[9.5px] font-bold text-indigo-700 bg-indigo-50 px-1.5 rounded font-mono">
                            {codeStr}
                          </span>
                          {parStr && (
                            <span className="text-[9.5px] font-bold text-slate-500 font-mono">
                              {parStr}
                            </span>
                          )}
                          <span className={`text-[8.5px] font-bold px-1.5 rounded font-mono uppercase ${
                            tx.status === 'Pago' ? 'bg-teal-50 text-teal-700' :
                            tx.status === 'Atrasado' ? 'bg-rose-50 text-rose-700' :
                            'bg-amber-50 text-amber-700'
                          }`}>
                            {tx.status}
                          </span>
                        </div>

                        <p className="font-bold text-slate-800 truncate">Cliente Inquilino: {tx.entityName}</p>
                        <p className="text-[10px] text-slate-400">
                          Vencimento: <strong className="font-mono text-slate-600 font-bold">{tx.dueDate.split('-').reverse().join('/')}</strong>
                        </p>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-3 flex-shrink-0 border-t sm:border-t-0 border-slate-50 pt-2 sm:pt-0">
                        <span className="font-bold text-slate-900 text-sm font-mono">{formatCurrency(tx.amount)}</span>
                        
                        {isPaid ? (
                          <div className="flex items-center gap-2">
                            {tx.receiptUrl && (
                              <button
                                type="button"
                                onClick={() => setDashboardViewingReceipt(tx)}
                                className="inline-flex items-center gap-1 text-[10px] bg-indigo-50 hover:bg-indigo-100 text-[#4F46E5] font-bold px-2 py-1 rounded border border-indigo-250 transition-colors cursor-pointer"
                                title="Ver Comprovante de Pagamento"
                              >
                                <Paperclip className="w-3.5 h-3.5 text-indigo-600" /> Comprovante
                              </button>
                            )}
                            <span className="inline-flex items-center gap-1 text-[9px] text-[#166534] font-bold bg-[#DCFCE7] px-2.5 py-1 rounded">
                              RECEBIDO OK
                            </span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-1.5 flex-wrap">
                            {tx.status === 'Atrasado' && (
                              <button
                                type="button"
                                onClick={() => {
                                  alert(`Notificação enviada por e-mail para ${tx.entityName}! Link de boleto de cobrança gerado.`);
                                }}
                                className="px-2 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-[9.5px] rounded"
                              >
                                Cobrar
                              </button>
                            )}

                            {/* Anexar Comprovante Diretamente */}
                            <div className="relative">
                              <input
                                type="file"
                                id={`dash-upload-receipt-${tx.id}`}
                                className="hidden"
                                accept="image/*,application/pdf"
                                onChange={(e) => handleDashFileAttach(e, tx.id)}
                              />
                              <label
                                htmlFor={`dash-upload-receipt-${tx.id}`}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-[10px] rounded cursor-pointer transition-colors"
                                title="Anexar comprovante e marcar como recebido"
                              >
                                <Upload className="w-3.5 h-3.5 text-indigo-600" /> Anexar
                              </label>
                            </div>
                            
                            <button
                              type="button"
                              onClick={() => {
                                onUpdateTransaction(tx.id, { status: 'Pago', paymentDate: todayStr });
                              }}
                              className="px-3 py-1.5 bg-[#6366F1] hover:bg-[#4F46E5] text-white text-[10px] font-bold rounded shadow-xs transition-all active:scale-95 cursor-pointer"
                            >
                              Confirmar Recebimento
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            );
          })()}
        </div>
      </div>

      {/* Os 6 Módulos Solicitados conforme imagem (Grid de Atalhos com Descrição Fiel) */}
      <div className="space-y-4">
        <h3 id="modules-grid-title" className="text-base font-sans font-semibold text-slate-900 tracking-tight">
          Nossos Módulos Funcionais de Gestão
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Card 1: Gestão de clientes */}
          <div 
            id="shortcut-card-clients"
            onClick={() => onNavigate('clients')}
            className="bg-white p-6 rounded-xl border border-slate-200 hover:border-[#6366F1] hover:shadow-md transition-all duration-300 cursor-pointer group flex flex-col justify-between min-h-[170px]"
          >
            <div>
              <div className="w-12 h-12 rounded-lg bg-indigo-50 border border-indigo-100/50 shadow-xs flex items-center justify-center text-[#6366F1] mb-4">
                <Users className="w-6 h-6" />
              </div>
              <h4 className="text-lg font-sans font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                Gestão de clientes
              </h4>
              <p className="text-sm text-slate-500 mt-2 leading-relaxed">
                Controle completo de clientes com histórico de compras, visitas e relacionamento comercial.
              </p>
            </div>
            <span className="text-xs font-bold text-[#6366F1] mt-4 inline-flex items-center gap-1 group-hover:translate-x-1 transition-transform">
              Acessar CRM &rarr;
            </span>
          </div>

          {/* Card 2: Livro caixa digital */}
          <div 
            id="shortcut-card-cashbook"
            onClick={() => onNavigate('cashbook')}
            className="bg-white p-6 rounded-xl border border-slate-200 hover:border-[#6366F1] hover:shadow-md transition-all duration-300 cursor-pointer group flex flex-col justify-between min-h-[170px]"
          >
            <div>
              <div className="w-12 h-12 rounded-lg bg-indigo-50 border border-indigo-100/50 shadow-xs flex items-center justify-center text-[#6366F1] mb-4">
                <Wallet className="w-6 h-6" />
              </div>
              <h4 className="text-lg font-sans font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                Livro caixa digital
              </h4>
              <p className="text-sm text-slate-500 mt-2 leading-relaxed">
                Gerencie múltiplas contas bancárias, carteiras digitais e transferências entre contas facilitadas.
              </p>
            </div>
            <span className="text-xs font-bold text-[#6366F1] mt-4 inline-flex items-center gap-1 group-hover:translate-x-1 transition-transform">
              Acessar Caixa &rarr;
            </span>
          </div>

          {/* Card 3: Contas a pagar e receber */}
          <div 
            id="shortcut-card-financial"
            onClick={() => onNavigate('financial')}
            className="bg-white p-6 rounded-xl border border-slate-200 hover:border-[#6366F1] hover:shadow-md transition-all duration-300 cursor-pointer group flex flex-col justify-between min-h-[170px]"
          >
            <div>
              <div className="w-12 h-12 rounded-lg bg-indigo-50 border border-indigo-100/50 shadow-xs flex items-center justify-center text-[#6366F1] mb-4">
                <CreditCard className="w-6 h-6" />
              </div>
              <h4 className="text-lg font-sans font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                Contas a pagar e receber
              </h4>
              <p className="text-sm text-slate-500 mt-2 leading-relaxed">
                Gestão de vencimentos com alertas automáticos, recorrências e controle financeiro completo.
              </p>
            </div>
            <span className="text-xs font-bold text-[#6366F1] mt-4 inline-flex items-center gap-1 group-hover:translate-x-1 transition-transform">
              Acessar Contas &rarr;
            </span>
          </div>

          {/* Card 4: Notificações por e-mail */}
          <div 
            id="shortcut-card-notifications"
            onClick={() => onNavigate('notifications')}
            className="bg-white p-6 rounded-xl border border-slate-200 hover:border-[#6366F1] hover:shadow-md transition-all duration-300 cursor-pointer group flex flex-col justify-between min-h-[170px]"
          >
            <div>
              <div className="w-12 h-12 rounded-lg bg-indigo-50 border border-indigo-100/50 shadow-xs flex items-center justify-center text-[#6366F1] mb-4">
                <Bell className="w-6 h-6" />
              </div>
              <h4 className="text-lg font-sans font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                Notificações por e-mail
              </h4>
              <p className="text-sm text-slate-500 mt-2 leading-relaxed">
                Receba alertas automáticos de contas a pagar, receber, agendamento de visitas com templates editáveis.
              </p>
            </div>
            <span className="text-xs font-bold text-[#6366F1] mt-4 inline-flex items-center gap-1 group-hover:translate-x-1 transition-transform">
              Ver Notificações &rarr;
            </span>
          </div>

          {/* Card 5: Fechamento de caixa diário */}
          <div 
            id="shortcut-card-settlement"
            onClick={() => onNavigate('settlement')}
            className="bg-white p-6 rounded-xl border border-slate-200 hover:border-[#6366F1] hover:shadow-md transition-all duration-300 cursor-pointer group flex flex-col justify-between min-h-[170px]"
          >
            <div>
              <div className="w-12 h-12 rounded-lg bg-indigo-50 border border-indigo-100/50 shadow-xs flex items-center justify-center text-[#6366F1] mb-4">
                <Lock className="w-6 h-6" />
              </div>
              <h4 className="text-lg font-sans font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                Fechamento de caixa diário
              </h4>
              <p className="text-sm text-slate-500 mt-2 leading-relaxed">
                Consolidação automática de todas as movimentações financeiras geradas com exportação de auditoria.
              </p>
            </div>
            <span className="text-xs font-bold text-[#6366F1] mt-4 inline-flex items-center gap-1 group-hover:translate-x-1 transition-transform">
              Auditar Fechamento &rarr;
            </span>
          </div>

          {/* Card 6: Gestão de fornecedores */}
          <div 
            id="shortcut-card-suppliers"
            onClick={() => onNavigate('suppliers')}
            className="bg-white p-6 rounded-xl border border-slate-200 hover:border-[#6366F1] hover:shadow-md transition-all duration-300 cursor-pointer group flex flex-col justify-between min-h-[170px]"
          >
            <div>
              <div className="w-12 h-12 rounded-lg bg-indigo-50 border border-indigo-100/50 shadow-xs flex items-center justify-center text-[#6366F1] mb-4">
                <Briefcase className="w-6 h-6" />
              </div>
              <h4 className="text-lg font-sans font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                Gestão de fornecedores
              </h4>
              <p className="text-sm text-slate-500 mt-2 leading-relaxed">
                Controle completo de fornecedores com avaliações de desempenho, contatos rápidos e histórico de serviços.
              </p>
            </div>
            <span className="text-xs font-bold text-[#6366F1] mt-4 inline-flex items-center gap-1 group-hover:translate-x-1 transition-transform">
              Ver Fornecedores &rarr;
            </span>
          </div>
        </div>
      </div>

      {/* Conteúdo Secundário: Imóveis Recentes & Visitas Agendadas */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Próximas Visitas Agendadas */}
        <div id="dashboard-visits-panel" className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-gray-50 pb-3">
            <h3 className="font-sans font-bold text-gray-900 text-sm flex items-center gap-2">
              <Calendar className="w-4.5 h-4.5 text-emerald-600" /> Agenda de Visitas
            </h3>
            <button
              id="view-all-visits"
              onClick={() => onNavigate('visits')}
              className="text-xs text-indigo-600 font-semibold hover:underline cursor-pointer"
            >
              Ver todas &rarr;
            </button>
          </div>

          {upcomingVisits.length === 0 ? (
            <p className="text-xs text-slate-400 py-6 text-center">Nenhuma visita agendada pendente.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {upcomingVisits.map((visit) => (
                <div key={visit.id} className="py-3 flex items-center justify-between group">
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-slate-900">{visit.clientName}</p>
                    <p className="text-[11px] text-slate-500">
                      Imóvel: <span className="font-semibold text-slate-700">{visit.propertyCode}</span>
                    </p>
                    {visit.notes && <p className="text-[11px] text-slate-400 italic">"{visit.notes}"</p>}
                  </div>
                  <div className="text-right">
                    <span className="inline-block px-2 py-0.5 bg-indigo-50 text-indigo-700 rounded font-mono text-[10px] font-bold">
                      {visit.date.split('-').reverse().join('/')} às {visit.time}
                    </span>
                    <p className="text-[9px] text-slate-400 mt-1 uppercase tracking-widest font-mono font-bold">AGENDADA</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Imóveis em Destaque */}
        <div id="dashboard-properties-panel" className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="font-sans font-bold text-slate-900 text-sm flex items-center gap-2">
              <Building className="w-4.5 h-4.5 text-indigo-600" /> Imóveis Recém-Agenciados
            </h3>
            <button
              id="view-all-properties"
              onClick={() => onNavigate('properties')}
              className="text-xs text-indigo-600 font-semibold hover:underline cursor-pointer"
            >
              Ver todos &rarr;
            </button>
          </div>

          <div className="space-y-3">
            {recentProperties.map(prop => (
              <div key={prop.id} className="flex items-center gap-3 p-2 hover:bg-slate-50 rounded-lg transition-colors">
                <img
                  src={prop.imageUrl}
                  alt={prop.title}
                  className="w-12 h-12 rounded-lg object-cover bg-slate-100 flex-shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <h4 className="text-xs font-bold text-slate-900 truncate">{prop.title}</h4>
                  <p className="text-[10px] text-slate-500 truncate">{prop.neighborhood}, {prop.city}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-[10px] font-mono text-slate-400 font-semibold uppercase">{prop.code}</span>
                    <span className="text-[10.5px] font-bold text-indigo-600">
                      {prop.purpose === 'Aluguel' ? `${formatCurrency(prop.rentPrice || 0)}/mês` : formatCurrency(prop.price)}
                    </span>
                  </div>
                </div>
                <div className="flex-shrink-0">
                  <span className={`text-[9px] font-bold px-2.5 py-0.5 rounded-full ${
                    prop.status === 'Disponível' ? 'bg-[#DCFCE7] text-[#166534]' :
                    prop.status === 'Reservado' ? 'bg-[#FEF9C3] text-[#854D0E]' :
                    prop.status === 'Vendido' ? 'bg-indigo-50 text-indigo-700' :
                    'bg-slate-100 text-slate-700'
                  }`}>
                    {prop.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* MODAL DE COMPROVANTE DO ALUGUEL NO DASHBOARD */}
      {dashboardViewingReceipt && (
        <div id="dash-viewing-receipt-modal" className="fixed inset-0 bg-slate-900/75 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl border border-slate-150 flex flex-col max-h-[85vh]">
            {/* Header */}
            <div className="p-4 bg-slate-50 border-b border-slate-110 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-[#6366F1]" />
                <div>
                  <h3 className="font-sans font-bold text-slate-900 text-xs sm:text-sm">Comprovante de Pagamento</h3>
                  <p className="text-[10px] text-slate-500 font-mono truncate max-w-[200px] sm:max-w-md">
                    {dashboardViewingReceipt.receiptName || 'comprovante.png'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDashboardViewingReceipt(null)}
                className="p-1.5 hover:bg-slate-200 rounded-full transition-colors cursor-pointer"
              >
                <X className="w-5 h-5 text-slate-400 hover:text-slate-700" />
              </button>
            </div>

            {/* Viewport */}
            <div className="p-4 sm:p-6 bg-slate-100 flex-1 overflow-auto flex items-center justify-center">
              {dashboardViewingReceipt.receiptUrl?.startsWith('data:image/') || dashboardViewingReceipt.receiptUrl?.match(/\.(png|jpe?g|gif|webp)$/i) || !dashboardViewingReceipt.receiptUrl?.startsWith('data:application/pdf') ? (
                <img
                  src={dashboardViewingReceipt.receiptUrl}
                  alt="Comprovante de pagamento"
                  className="max-w-full max-h-[50vh] object-contain rounded border border-slate-200 shadow-sm"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="text-center p-6 bg-white rounded-xl border border-dashed border-slate-300 max-w-sm">
                  <FileText className="w-12 h-12 text-slate-400 mx-auto mb-2" />
                  <p className="text-xs font-bold text-slate-700">Documento PDF Anexado</p>
                  <p className="text-[11px] text-slate-500 mt-1">Este comprovante foi gravado em formato PDF do dispositivo.</p>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="p-4 bg-slate-50 border-t border-slate-150 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs">
              <span className="text-[10px] text-slate-500 font-mono text-center sm:text-left">
                Atrelado à parcela de {formatCurrency(dashboardViewingReceipt.amount)} • Inquilino: {dashboardViewingReceipt.entityName}
              </span>
              <div className="flex gap-2 justify-center sm:justify-end">
                {dashboardViewingReceipt.receiptUrl && (
                  <a
                    href={dashboardViewingReceipt.receiptUrl}
                    download={dashboardViewingReceipt.receiptName || 'comprovante-aluguel.png'}
                    className="px-4 py-2 bg-[#6366F1] hover:bg-[#4F46E5] text-white font-bold rounded-lg transition-colors cursor-pointer flex items-center gap-1 shadow-sm text-xs"
                  >
                    Baixar Arquivo
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => {
                    if (confirm('Deseja remover este comprovante de pagamento?')) {
                      onUpdateTransaction(dashboardViewingReceipt.id, { receiptUrl: undefined, receiptName: undefined });
                      setDashboardViewingReceipt(null);
                    }
                  }}
                  className="px-4 py-2 border border-rose-250 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer text-xs"
                >
                  Excluir Anexo
                </button>
                <button
                  type="button"
                  onClick={() => setDashboardViewingReceipt(null)}
                  className="px-4 py-2 border border-slate-200 text-slate-700 hover:bg-slate-100 rounded-lg cursor-pointer text-xs"
                >
                  Fechar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
