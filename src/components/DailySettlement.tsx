/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Lock, Unlock, ShieldAlert, CheckCircle, Clock, 
  Calendar, FileSpreadsheet, Plus, AlertCircle, X
} from 'lucide-react';
import { DailySettlement, FinancialTransaction } from '../types';

interface DailySettlementProps {
  settlements: DailySettlement[];
  transactions: FinancialTransaction[];
  onCloseSettlement: (id: string, closingData: { closedBy: string, observations: string, closingBalance: number }) => void;
  onOpenNewSettlement: (settlement: DailySettlement) => void;
}

export const DailySettlementManager: React.FC<DailySettlementProps> = ({
  settlements,
  transactions,
  onCloseSettlement,
  onOpenNewSettlement,
}) => {
  const [isCloseModalOpen, setIsCloseModalOpen] = useState(false);
  const [isNewOpenModalOpen, setIsNewOpenModalOpen] = useState(false);

  // Forms
  const [closingNotes, setClosingNotes] = useState('');
  const [operatorName, setOperatorName] = useState('Wagner Moro');
  const [nextOpeningBalance, setNextOpeningBalance] = useState(0);

  // Data atual de simulação
  const todayStr = '2026-06-03';

  // Obter sessão de caixa ativo
  const activeSession = settlements.find(s => s.status === 'Aberto');

  // Filtrar lançamentos liquidados hoje (2026-06-03)
  const todayTransactions = transactions.filter(t => t.paymentDate === todayStr && t.status === 'Pago');

  // Fluxo consolidado ativo do dia
  const todayFlow = React.useMemo(() => {
    let inflow = 0;
    let outflow = 0;
    todayTransactions.forEach(tx => {
      if (tx.type === 'Receita') inflow += tx.amount;
      else outflow += tx.amount;
    });
    return { inflow, outflow };
  }, [todayTransactions]);

  // Saldo projetado para fechamento
  const projectedClosingBalance = activeSession 
    ? (activeSession.openingBalance + todayFlow.inflow - todayFlow.outflow)
    : 0;

  // Fechar Caixa definitivo
  const handleExecuteClose = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSession) return;

    onCloseSettlement(activeSession.id, {
      closedBy: operatorName,
      observations: closingNotes,
      closingBalance: projectedClosingBalance
    });

    alert('Sessão de caixa encerrada com sucesso! Relatório de auditoria gerado.');
    setIsCloseModalOpen(false);
    setClosingNotes('');
  };

  // Abrir Novo Caixa
  const handleExecuteOpen = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Garantir que não há caixa ja aberto
    if (activeSession) {
      alert('Já existe uma sessão de caixa aberta. Encerre-a primeiro.');
      return;
    }

    const lastClosed = [...settlements]
      .filter(s => s.status === 'Fechado')
      .sort((a, b) => b.date.localeCompare(a.date))[0];

    const balanceToOpen = nextOpeningBalance || (lastClosed ? lastClosed.closingBalance : 0);

    onOpenNewSettlement({
      id: `set-${Date.now()}`,
      date: todayStr,
      openedBy: operatorName,
      openingBalance: balanceToOpen,
      totalInflow: 0,
      totalOutflow: 0,
      closingBalance: balanceToOpen,
      status: 'Aberto'
    });

    alert('Novo caixa diário iniciado para recebimentos e pagamentos!');
    setIsNewOpenModalOpen(false);
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Cabeçalho */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-gray-100 pb-5">
        <div>
          <h1 id="settlement-title" className="text-2xl font-sans font-bold text-gray-900 tracking-tight">
            Fechamento de Caixa Diário
          </h1>
          <p className="text-xs text-gray-500 mt-1">
            Consolidação diária de pagamentos e repasses. Garanta a conformidade auditável e relatórios de fluxo físico e eletrônico.
          </p>
        </div>

        {/* Status atual do Caixa */}
        <div>
          {activeSession ? (
            <button
              id="btn-trigger-close-caixa"
              onClick={() => setIsCloseModalOpen(true)}
              className="flex items-center gap-1.5 px-4.5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs rounded-lg hover:shadow-md transition-all active:scale-95 cursor-pointer"
            >
              <Lock className="w-4 h-4" /> Encerra Turno / Fechar Caixa
            </button>
          ) : (
            <button
              id="btn-trigger-open-caixa"
              onClick={() => {
                const lastClosed = [...settlements]
                  .filter(s => s.status === 'Fechado')
                  .sort((a, b) => b.date.localeCompare(a.date))[0];
                setNextOpeningBalance(lastClosed ? lastClosed.closingBalance : 0);
                setIsNewOpenModalOpen(true);
              }}
              className="flex items-center gap-1.5 px-4.5 py-2.5 bg-[#6366F1] hover:bg-[#4F46E5] text-white font-semibold text-xs rounded-lg hover:shadow-md transition-all active:scale-95 cursor-pointer shadow-sm"
            >
              <Unlock className="w-4 h-4" /> Iniciar Novo Caixa Diário
            </button>
          )}
        </div>
      </div>

      {/* Sessão Ativa do Caixa */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Painel de Auditoria ao Vivo */}
        <div id="live-session-panel" className="lg:col-span-2 bg-white rounded-2xl border border-gray-150 p-6 space-y-6 shadow-xs">
          <div className="flex items-center justify-between border-b border-gray-100 pb-3">
            <h3 className="font-sans font-bold text-gray-900 text-sm flex items-center gap-2">
              <Calendar className="w-4.5 h-4.5 text-emerald-600" /> Fluxo Diário de Hoje ({todayStr.split('-').reverse().join('/')})
            </h3>
            
            <span className={`inline-flex items-center gap-1 text-[9px] px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider ${
              activeSession ? 'bg-emerald-50 text-emerald-800' : 'bg-rose-50 text-rose-800'
            }`}>
              {activeSession ? '● Caixa Aberto ao Público' : '■ Turno Encerrado'}
            </span>
          </div>

          {activeSession ? (
            <div className="space-y-6">
              {/* Valores Principais */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <div className="bg-slate-50 p-4 border border-slate-100 rounded-xl">
                  <span className="text-gray-400 font-bold block">SALDO DE ABERTURA</span>
                  <p className="text-sm font-bold text-slate-800 font-mono mt-1">{formatCurrency(activeSession.openingBalance)}</p>
                  <p className="text-[10px] text-gray-400 mt-1">Por: {activeSession.openedBy}</p>
                </div>

                <div className="bg-emerald-50/50 p-4 border border-emerald-100 rounded-xl">
                  <span className="text-emerald-800 font-bold block">ENTRADAS HOJE</span>
                  <p className="text-sm font-bold text-emerald-700 font-mono mt-1">+{formatCurrency(todayFlow.inflow)}</p>
                  <p className="text-[10px] text-emerald-600 font-semibold mt-1">{todayTransactions.filter(t => t.type === 'Receita').length} comissão líquida</p>
                </div>

                <div className="bg-rose-50/50 p-4 border border-rose-100 rounded-xl">
                  <span className="text-rose-800 font-bold block">RETIRADAS / SAÍDAS HOJE</span>
                  <p className="text-sm font-bold text-rose-700 font-mono mt-1">-{formatCurrency(todayFlow.outflow)}</p>
                  <p className="text-[10px] text-rose-600 font-semibold mt-1">{todayTransactions.filter(t => t.type === 'Despesa').length} contas quistas</p>
                </div>
              </div>

              {/* Saldo de Fechamento Projetado */}
              <div className="p-4.5 bg-gradient-to-br from-slate-900 to-slate-800 text-white rounded-xl flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-slate-300 font-bold uppercase tracking-wider">SALDO ATUAL EM CAIXA (PROJEÇÃO)</span>
                  <p className="text-xl font-bold font-mono mt-1">{formatCurrency(projectedClosingBalance)}</p>
                </div>
                <div className="text-right text-xs">
                  <span className="text-emerald-400 font-bold">BALANÇO EM DIA</span>
                  <p className="text-[10px] text-slate-300 mt-0.5">Clique em Encerra Turno para consolidar</p>
                </div>
              </div>
            </div>
          ) : (
            <div id="no-active-session" className="py-12 text-center space-y-3.5 bg-slate-50 rounded-xl border border-dashed border-slate-200">
              <ShieldAlert className="w-8 h-8 text-rose-400 mx-auto" />
              <div>
                <p className="text-sm font-bold text-gray-700">O caixa está fechado no momento!</p>
                <p className="text-xs text-slate-400 max-w-sm mx-auto mt-1">Antes de registrar qualquer recebimento de comissões ou pagar contas de fornecedores, você deve habilitar a abertura do caixa diário.</p>
              </div>
            </div>
          )}
        </div>

        {/* Lançamentos que Entraram/Saíram HOJE */}
        <div id="today-receipts-panel" className="bg-white rounded-2xl border border-gray-150 p-5 space-y-4 shadow-xs">
          <h3 className="text-xs font-bold text-slate-800 uppercase tracking-widest border-b border-gray-50 pb-2">Movimentações do Dia ({todayTransactions.length})</h3>

          {todayTransactions.length === 0 ? (
            <p className="text-xs text-gray-400 text-center py-10 italic">Nenhum título foi quitado ou arrecadado na data de hoje.</p>
          ) : (
            <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
              {todayTransactions.map(tx => (
                <div key={tx.id} className="flex justify-between items-start text-xs border-b border-gray-50 pb-2">
                  <div className="space-y-0.5 max-w-[70%]">
                    <p className="font-bold text-slate-800 truncate">{tx.title}</p>
                    <p className="text-[10px] text-gray-500">{tx.entityName} • {tx.category}</p>
                  </div>
                  <div className="text-right font-mono">
                    <span className={`font-bold ${tx.type === 'Receita' ? 'text-emerald-600' : 'text-rose-600'}`}>
                      {tx.type === 'Receita' ? '+' : '-'} {formatCurrency(tx.amount)}
                    </span>
                    <p className="text-[8px] text-gray-400 uppercase">Liquidado</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Histórico Consolidado de Fechamentos (Auditoria) */}
      <div className="bg-white rounded-2xl border border-gray-150 p-5 space-y-4 shadow-xs">
        <div className="flex items-center justify-between border-b border-gray-50 pb-2">
          <h3 className="font-sans font-bold text-gray-900 text-sm flex items-center gap-2">
            <FileSpreadsheet className="w-4.5 h-4.5 text-emerald-600" /> Histórico de Sessões de Caixa Homologadas
          </h3>
          <span className="text-[10px] font-bold text-gray-400 uppercase font-mono">Segurança Auditiva Ativa</span>
        </div>

        <div className="overflow-x-auto">
          <table id="settlements-history-table" className="w-full text-left text-xs text-slate-600 border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-500 font-bold border-b border-slate-100">
                <th className="p-3">Data Ref.</th>
                <th className="p-3">Responsável Fim</th>
                <th className="p-3 text-right">Saldo Inicial</th>
                <th className="p-3 text-right">Entradas</th>
                <th className="p-3 text-right">Saídas</th>
                <th className="p-3 text-right">Saldo Final</th>
                <th className="p-3">Observações / Homologação</th>
                <th className="p-3 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {settlements.map((set) => (
                <tr key={set.id} className="hover:bg-slate-50/60 transition-all font-sans">
                  <td className="p-3 font-mono font-medium">{set.date.split('-').reverse().join('/')}</td>
                  <td className="p-3 text-gray-500 font-bold">{set.closedBy || set.openedBy || 'S/D'}</td>
                  <td className="p-3 text-right font-mono">{formatCurrency(set.openingBalance)}</td>
                  <td className="p-3 text-right font-mono text-emerald-600">+{formatCurrency(set.totalInflow || todayFlow.inflow)}</td>
                  <td className="p-3 text-right font-mono text-rose-600">-{formatCurrency(set.totalOutflow || todayFlow.outflow)}</td>
                  <td className="p-3 text-right font-mono font-bold text-slate-800">{formatCurrency(set.closingBalance)}</td>
                  <td className="p-3 text-gray-400 italic font-mono text-[11px] max-w-xs truncate" title={set.observations}>
                    {set.observations || 'Nenhuma ressalva cadastrada.'}
                  </td>
                  <td className="p-3 text-center">
                    <span className={`inline-block text-[9px] font-bold px-2 py-0.5 rounded uppercase ${
                      set.status === 'Fechado' ? 'bg-slate-100 text-slate-700' : 'bg-emerald-100 text-emerald-800 animate-pulse'
                    }`}>
                      {set.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Fechamento Caixa */}
      {isCloseModalOpen && activeSession && (
        <div id="close-caixa-modal" className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 font-sans">
          <div className="bg-white rounded-3xl border border-gray-100 w-full max-w-sm shadow-2xl animate-scale-up">
            <div className="p-6">
              <div className="flex items-center justify-between border-b border-gray-100 pb-4 mb-5">
                <h2 className="text-base font-bold text-gray-900 flex items-center gap-1 text-rose-600">
                  <Lock className="w-5 h-5" /> Encerramento de Caixa
                </h2>
                <button 
                  id="close-settle-modal"
                  onClick={() => setIsCloseModalOpen(false)}
                  className="p-1 hover:bg-gray-100 rounded-full transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5 text-gray-400" />
                </button>
              </div>

              <form onSubmit={handleExecuteClose} className="space-y-4 text-xs">
                <div className="bg-rose-50/50 border border-rose-100/60 p-3 rounded-lg text-rose-800 flex items-start gap-2">
                  <AlertCircle className="w-5 h-5 flex-shrink-0" />
                  <div>
                    <p className="font-bold text-[11px]">ATENÇÃO EMISSOR</p>
                    <p className="text-[10.5px] mt-0.5">Ao encerrar a sessão, as transações faturadas hoje serão congeladas para este balanço do dia.</p>
                  </div>
                </div>

                <div className="space-y-1.5 p-3.5 bg-gray-50 rounded-lg">
                  <div className="flex justify-between">
                    <span className="text-gray-400 font-semibold">Previsão Inicial:</span>
                    <span className="font-mono text-slate-700">{formatCurrency(activeSession.openingBalance)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-emerald-600 font-semibold">Total Arrecadado:</span>
                    <span className="font-mono text-emerald-700 font-bold">+{formatCurrency(todayFlow.inflow)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-rose-600 font-semibold">Total Sacado:</span>
                    <span className="font-mono text-rose-700 font-bold">-{formatCurrency(todayFlow.outflow)}</span>
                  </div>
                  <div className="flex justify-between border-t border-gray-200 pt-1.5 font-bold text-slate-900">
                    <span>Saldo de Fechamento:</span>
                    <span className="font-mono text-slate-950">{formatCurrency(projectedClosingBalance)}</span>
                  </div>
                </div>

                <div>
                  <label className="block text-gray-600 font-bold mb-1">Nome do Operador de Fechamento *</label>
                  <input
                    id="input-close-operator"
                    type="text"
                    className="w-full text-xs p-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500 text-slate-850 bg-white"
                    value={operatorName}
                    onChange={(e) => setOperatorName(e.target.value)}
                    required
                  />
                </div>

                <div>
                  <label className="block text-gray-600 font-bold mb-1">Parecer de Homologação / Ressalvas</label>
                  <textarea
                    id="textarea-close-notes"
                    rows={3}
                    placeholder="Ex: Caixa fechado sem nenhuma inconsistência física de depósitos..."
                    className="w-full text-xs p-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500 text-slate-850 bg-white"
                    value={closingNotes}
                    onChange={(e) => setClosingNotes(e.target.value)}
                  />
                </div>

                <div className="flex justify-end gap-2 border-t border-gray-100 pt-4">
                  <button
                    id="btn-close-cancel"
                    type="button"
                    onClick={() => setIsCloseModalOpen(false)}
                    className="px-4 py-2 border border-slate-200 text-slate-700 font-semibold rounded-lg hover:bg-slate-50 cursor-pointer"
                  >
                    Mudar de Ideia
                  </button>
                  <button
                    id="btn-close-submit"
                    type="submit"
                    className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-semibold rounded-lg hover:shadow-md transition-all cursor-pointer"
                  >
                    Encerrar e Auditar
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Modal Abertura Caixa */}
      {isNewOpenModalOpen && (
        <div id="open-caixa-modal" className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 font-sans">
          <div className="bg-white rounded-3xl border border-gray-100 w-full max-w-sm shadow-2xl animate-scale-up">
            <div className="p-6">
              <div className="flex items-center justify-between border-b border-gray-100 pb-4 mb-5">
                <h2 className="text-base font-bold text-gray-900 flex items-center gap-1 text-emerald-600">
                  <Unlock className="w-5 h-5" /> Abrir Caixa Diário
                </h2>
                <button 
                  id="close-open-modal"
                  onClick={() => setIsNewOpenModalOpen(false)}
                  className="p-1 hover:bg-gray-100 rounded-full transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5 text-gray-400" />
                </button>
              </div>

              <form onSubmit={handleExecuteOpen} className="space-y-4 text-xs">
                <div>
                  <label className="block text-gray-600 font-bold mb-1">Nome do Operador de Abertura *</label>
                  <input
                    id="input-open-operator"
                    type="text"
                    className="w-full text-xs p-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500 font-semibold text-slate-800 bg-white"
                    value={operatorName}
                    onChange={(e) => setOperatorName(e.target.value)}
                    required
                  />
                </div>

                <div>
                  <label className="block text-gray-600 font-bold mb-1">Saldo de Abertura Informado (R$)</label>
                  <input
                    id="input-open-balance"
                    type="number"
                    className="w-full text-xs p-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500 font-mono font-bold text-slate-800 bg-white"
                    value={nextOpeningBalance || ''}
                    onChange={(e) => setNextOpeningBalance(Number(e.target.value))}
                  />
                  <p className="text-[10px] text-gray-400 mt-1">Sugerido conforme fechamento anterior.</p>
                </div>

                <div className="flex justify-end gap-2 border-t border-gray-100 pt-4">
                  <button
                    id="btn-open-cancel"
                    type="button"
                    onClick={() => setIsNewOpenModalOpen(false)}
                    className="px-4 py-2 border border-slate-200 text-slate-700 font-semibold rounded-lg hover:bg-slate-50 cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    id="btn-open-submit"
                    type="submit"
                    className="px-4 py-2 bg-[#6366F1] hover:bg-[#4F46E5] text-white font-semibold rounded-lg hover:shadow-md transition-all cursor-pointer shadow-sm"
                  >
                    Autorizar Entrada
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
