/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  Plus, Search, Check, AlertCircle, Calendar, Filter, 
  ArrowUpRight, ArrowDownRight, Clock, PlusSquare, Trash2, X
} from 'lucide-react';
import { FinancialTransaction, BankAccount } from '../types';

interface FinancialManagerProps {
  transactions: FinancialTransaction[];
  accounts: BankAccount[];
  onAddTransaction: (transaction: FinancialTransaction) => void;
  onUpdateTransaction: (id: string, updated: Partial<FinancialTransaction>) => void;
  onDeleteTransaction: (id: string) => void;
  onUpdateAccount: (id: string, updated: Partial<BankAccount>) => void;
  isAddModalOpen: boolean;
  onCloseAddModal: () => void;
  onOpenAddModal: () => void;
}

export const MY_COMPANIES = [
  'Wagner Moro Negócios Imobiliários',
  'WM Incorporações & Empreendimentos',
  'Moro Administradora de Locações',
  'ImobiGest PRO Soluções'
];

export const FinancialManager: React.FC<FinancialManagerProps> = ({
  transactions,
  accounts,
  onAddTransaction,
  onUpdateTransaction,
  onDeleteTransaction,
  onUpdateAccount,
  isAddModalOpen,
  onCloseAddModal,
  onOpenAddModal,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<'Todos' | 'Receita' | 'Despesa'>('Todos');
  const [statusFilter, setStatusFilter] = useState<'Todos' | 'Pago' | 'Pendente' | 'Atrasado'>('Todos');
  const [companyFilter, setCompanyFilter] = useState<string>('Todos');
  const [dateQuickFilter, setDateQuickFilter] = useState<'Todos' | 'Hoje' | 'Atrasados'>('Todos');

  // Form de Lançamento
  const [newTx, setNewTx] = useState<Omit<FinancialTransaction, 'id'>>({
    title: '',
    type: 'Receita',
    amount: 0,
    dueDate: new Date().toISOString().split('T')[0],
    status: 'Pendente',
    category: 'Comissão Venda',
    accountId: accounts[0]?.id || '',
    recurrence: 'Única',
    entityName: '',
    companyName: 'Wagner Moro Negócios Imobiliários'
  });

  // Data atual de simulação para calcular atrasados
  const todayStr = '2026-06-03';

  // Processamento e formatação de contas (incluindo cálculo dinâmico de atraso)
  const processedTransactions = useMemo(() => {
    return transactions.map(tx => {
      if (tx.status === 'Pendente' && tx.dueDate < todayStr) {
        return { ...tx, status: 'Atrasado' as const };
      }
      return tx;
    });
  }, [transactions]);

  // Filtros aplicados
  const filteredTransactions = useMemo(() => {
    return processedTransactions.filter(tx => {
      const matchSearch = 
        tx.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tx.entityName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tx.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (tx.companyName && tx.companyName.toLowerCase().includes(searchTerm.toLowerCase()));
      
      const matchType = typeFilter === 'Todos' || tx.type === typeFilter;
      const matchStatus = statusFilter === 'Todos' || tx.status === statusFilter;
      const matchCompany = companyFilter === 'Todos' || tx.companyName === companyFilter;
      
      let matchDate = true;
      if (dateQuickFilter === 'Hoje') {
        matchDate = tx.dueDate === todayStr;
      } else if (dateQuickFilter === 'Atrasados') {
        matchDate = tx.status === 'Atrasado';
      }

      return matchSearch && matchType && matchStatus && matchCompany && matchDate;
    });
  }, [processedTransactions, searchTerm, typeFilter, statusFilter, companyFilter, dateQuickFilter]);

  // Estatísticas financeiras superiores do Módulo
  const financeStats = useMemo(() => {
    let totalPaidIn = 0;
    let totalPaidOut = 0;
    let pendingIn = 0;
    let pendingOut = 0;
    let overdueCount = 0;

    processedTransactions.forEach(tx => {
      if (tx.status === 'Pago') {
        if (tx.type === 'Receita') totalPaidIn += tx.amount;
        else totalPaidOut += tx.amount;
      } else {
        if (tx.type === 'Receita') pendingIn += tx.amount;
        else pendingOut += tx.amount;

        if (tx.status === 'Atrasado') overdueCount++;
      }
    });

    return { totalPaidIn, totalPaidOut, pendingIn, pendingOut, overdueCount };
  }, [processedTransactions]);

  // Executar liquidação (Receber / Pagar título)
  const handleSettleBill = (tx: FinancialTransaction) => {
    const associatedAcc = accounts.find(a => a.id === tx.accountId);
    if (!associatedAcc) {
      alert('Nenhuma conta bancária associada encontrada para liquidar este lançamento.');
      return;
    }

    // Calcula novo saldo
    let newBalance = associatedAcc.balance;
    if (tx.type === 'Receita') {
      newBalance += tx.amount;
    } else {
      newBalance -= tx.amount;
    }

    // Atualiza saldo bancário real no Livro Caixa
    onUpdateAccount(tx.accountId, { balance: newBalance });

    // Atualiza status do título para Pago
    onUpdateTransaction(tx.id, {
      status: 'Pago',
      paymentDate: new Date().toISOString().split('T')[0]
    });

    alert(`Título "${tx.title}" liquidado com sucesso! Lançamento associado ao ${associatedAcc.name}`);
  };

  // Criação de Lançamento
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTx.title || newTx.amount <= 0 || !newTx.entityName) {
      alert('Preencha os campos obrigatórios (*).');
      return;
    }

    const created: FinancialTransaction = {
      ...newTx,
      id: `tx-${Date.now()}`,
      amount: Number(newTx.amount),
    };

    onAddTransaction(created);
    onCloseAddModal();
    // Reseta form
    setNewTx({
      title: '',
      type: 'Receita',
      amount: 0,
      dueDate: new Date().toISOString().split('T')[0],
      status: 'Pendente',
      category: 'Comissão Venda',
      accountId: accounts[0]?.id || '',
      recurrence: 'Única',
      entityName: '',
      companyName: 'Wagner Moro Negócios Imobiliários'
    });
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
          <h1 id="financial-title" className="text-2xl font-sans font-bold text-gray-900 tracking-tight">
            Contas a Pagar e Receber
          </h1>
          <p className="text-xs text-gray-500 mt-1">
            Planejamento de caixa, fluxo recorrente de recebimentos, repasses e quitações de boletos de fornecedores.
          </p>
        </div>

        <button
          id="btn-add-tx-top"
          onClick={onOpenAddModal}
          className="flex items-center justify-center gap-1.5 px-4 py-2.5 bg-[#6366F1] hover:bg-[#4F46E5] text-white font-semibold text-xs rounded-lg hover:shadow-md transition-all active:scale-95 cursor-pointer shadow-sm"
        >
          <Plus className="w-4 h-4" /> Novo Lançamento Financeiro
        </button>
      </div>

      {/* Caixa de Métricas do Módulo */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Receitas Líquidas */}
        <div id="fin-metric-paidin" className="bg-white border border-gray-150 p-4 rounded-xl shadow-xs">
          <span className="text-[10px] font-bold text-gray-400 block uppercase tracking-wider">Receitas Liquidadas</span>
          <p className="text-lg font-bold text-emerald-600 mt-1">{formatCurrency(financeStats.totalPaidIn)}</p>
          <p className="text-[10px] text-gray-400 mt-1">Comissões recebidas</p>
        </div>

        {/* Despesas Pagas */}
        <div id="fin-metric-paidout" className="bg-white border border-gray-150 p-4 rounded-xl shadow-xs">
          <span className="text-[10px] font-bold text-gray-400 block uppercase tracking-wider">Despesas Quitações</span>
          <p className="text-lg font-bold text-rose-600 mt-1">{formatCurrency(financeStats.totalPaidOut)}</p>
          <p className="text-[10px] text-gray-400 mt-1">Multas, marketing e repasses</p>
        </div>

        {/* Provisão a Receber */}
        <div id="fin-metric-pendingin" className="bg-white border border-gray-150 p-4 rounded-xl shadow-xs">
          <span className="text-[10px] font-bold text-gray-400 block uppercase tracking-wider">Provisão de Entrada</span>
          <p className="text-lg font-bold text-amber-600 mt-1">{formatCurrency(financeStats.pendingIn)}</p>
          <p className="text-[10px] text-gray-400 mt-1">Contas pendentes de recebimento</p>
        </div>

        {/* Provisão de Saída */}
        <div id="fin-metric-pendingout" className="bg-white border border-gray-150 p-4 rounded-xl shadow-xs">
          <span className="text-[10px] font-bold text-gray-400 block uppercase tracking-wider">Contas a Vencer</span>
          <p className="text-lg font-bold text-slate-800 mt-1">{formatCurrency(financeStats.pendingOut)}</p>
          {financeStats.overdueCount > 0 ? (
            <p className="text-[10px] text-rose-600 font-bold flex items-center gap-1 mt-1">
              <AlertCircle className="w-3.5 h-3.5" /> {financeStats.overdueCount} Contas em atraso
            </p>
          ) : (
            <p className="text-[10px] text-emerald-600 font-semibold mt-1">Todos os vencimentos em dia</p>
          )}
        </div>
      </div>

      {/* Barra de Filtros e Busca de Contas */}
      <div id="financial-filters-box" className="bg-white p-4 rounded-xl border border-gray-150 flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            id="financial-search-input"
            type="text"
            placeholder="Pesquisar por título, fornecedor, cliente, categoria..."
            className="w-full pl-9 pr-4 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500 text-slate-800"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {/* Tipo de fluxo */}
        <div className="w-full md:w-36 flex items-center gap-2">
          <select
            id="financial-type-select"
            className="w-full text-xs py-2 px-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 bg-white"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as any)}
          >
            <option value="Todos">Tipo: Todos</option>
            <option value="Receita">Receitas (Entradas)</option>
            <option value="Despesa">Despesas (Saídas)</option>
          </select>
        </div>

        {/* Situação de pagamento */}
        <div className="w-full md:w-36">
          <select
            id="financial-status-select"
            className="w-full text-xs py-2 px-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 bg-white"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
          >
            <option value="Todos">Situação: Todas</option>
            <option value="Pago">Quitados (Pago)</option>
            <option value="Pendente">Pendentes</option>
            <option value="Atrasado">Em Atraso</option>
          </select>
        </div>

        {/* Minha Empresa */}
        <div className="w-full md:w-56">
          <select
            id="financial-company-select"
            className="w-full text-xs py-2 px-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 bg-white font-semibold text-slate-700"
            value={companyFilter}
            onChange={(e) => setCompanyFilter(e.target.value)}
          >
            <option value="Todos">Minha Empresa: Todas</option>
            {MY_COMPANIES.map(company => (
              <option key={company} value={company}>{company}</option>
            ))}
          </select>
        </div>

        {/* Período / Vencimento */}
        <div className="w-full md:w-44">
          <select
            id="financial-date-select"
            className="w-full text-xs py-2 px-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 bg-white text-slate-700"
            value={dateQuickFilter}
            onChange={(e) => setDateQuickFilter(e.target.value as any)}
          >
            <option value="Todos">Período: Todos os Períodos</option>
            <option value="Hoje">Contas de Hoje (Diárias)</option>
            <option value="Atrasados">Apenas Contas Atrasadas</option>
          </select>
        </div>
      </div>

      {/* Seletor de Abas de Empresas e Contas a Pagar Rápidas */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200">
        <div className="flex flex-wrap gap-1.5">
          <button
            onClick={() => setCompanyFilter('Todos')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
              companyFilter === 'Todos'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
            }`}
          >
            Todas ({transactions.length})
          </button>
          {MY_COMPANIES.map((company) => {
            const count = transactions.filter(t => t.companyName === company).length;
            const payablesCount = transactions.filter(t => t.companyName === company && t.type === 'Despesa' && t.status !== 'Pago').length;
            return (
              <button
                key={company}
                onClick={() => setCompanyFilter(company)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all flex items-center gap-1.5 ${
                  companyFilter === company
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                <span className="truncate max-w-[140px] md:max-w-none">{company.split(' ')[0]} {company.split(' ')[1] || ''}</span>
                {payablesCount > 0 ? (
                  <span className="bg-rose-100 text-rose-700 text-[10px] px-1.5 py-0.2 rounded-full font-bold">
                    {payablesCount} ap
                  </span>
                ) : (
                  <span className="bg-slate-100 text-slate-500 text-[10px] px-1.5 py-0.2 rounded-full">
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              setTypeFilter('Despesa');
              setStatusFilter('Pendente');
            }}
            className={`px-2.5 py-1.5 border hover:shadow-xs text-[11px] font-bold rounded-lg cursor-pointer transition-colors ${
              typeFilter === 'Despesa' && statusFilter === 'Pendente'
                ? 'bg-rose-600 border-rose-600 text-white'
                : 'bg-rose-50 border-rose-100 text-rose-700 hover:bg-rose-100'
            }`}
          >
            Contas a Pagar
          </button>
          <button
            onClick={() => {
              setDateQuickFilter(dateQuickFilter === 'Hoje' ? 'Todos' : 'Hoje');
            }}
            className={`px-2.5 py-1.5 border hover:shadow-xs text-[11px] font-bold rounded-lg cursor-pointer transition-colors ${
              dateQuickFilter === 'Hoje'
                ? 'bg-amber-600 border-amber-600 text-white'
                : 'bg-amber-50 border-amber-100 text-amber-700 hover:bg-amber-100'
            }`}
          >
            Contas Diárias (Hoje)
          </button>
          {(typeFilter !== 'Todos' || statusFilter !== 'Todos' || companyFilter !== 'Todos' || dateQuickFilter !== 'Todos' || searchTerm !== '') && (
            <button
              onClick={() => {
                setSearchTerm('');
                setTypeFilter('Todos');
                setStatusFilter('Todos');
                setCompanyFilter('Todos');
                setDateQuickFilter('Todos');
              }}
              className="px-2.5 py-1.5 text-slate-500 hover:text-slate-800 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
              title="Limpar todos os filtros"
            >
              <X className="w-3.5 h-3.5" /> Limpar Filtros
            </button>
          )}
        </div>
      </div>

      {/* Tabela de Transações */}
      <div className="bg-white rounded-2xl border border-gray-150 overflow-hidden shadow-xs">
        {filteredTransactions.length === 0 ? (
          <p className="text-xs text-gray-400 text-center py-16 italic font-medium">Nenhum lançamento financeiro correspondente aos filtros.</p>
        ) : (
          <div className="overflow-x-auto">
            <table id="financial-ledger-table" className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-500 font-bold border-b border-gray-100">
                  <th className="p-3.5">Vencimento</th>
                  <th className="p-3.5">Título / Histórico</th>
                  <th className="p-3.5">Minha Empresa</th>
                  <th className="p-3.5">Remetente / Cliente</th>
                  <th className="p-3.5">Categoria</th>
                  <th className="p-3.5">Canal Caixa</th>
                  <th className="p-3.5">Situação</th>
                  <th className="p-3.5 text-right">Valor</th>
                  <th className="p-3.5 text-center">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-slate-600">
                {filteredTransactions.map(tx => {
                  const associatedAcc = accounts.find(a => a.id === tx.accountId)?.name || 'Conta Inativa';
                  return (
                    <tr key={tx.id} id={`tx-row-${tx.id}`} className="hover:bg-slate-50/50 transition-colors">
                      <td className="p-3.5 font-mono font-medium whitespace-nowrap">
                        {tx.dueDate.split('-').reverse().join('/')}
                      </td>
                      <td className="p-3.5 font-bold text-slate-900">
                        <div>{tx.title}</div>
                        {tx.recurrence !== 'Única' && (
                          <span className="inline-block mt-1 text-[9px] bg-indigo-50 text-indigo-700 px-1.5 py-0.2 rounded font-semibold">
                            {tx.recurrence}
                          </span>
                        )}
                      </td>
                      <td className="p-3.5 whitespace-nowrap">
                        <span className="inline-block px-2.5 py-1 rounded bg-indigo-50 border border-indigo-100 text-indigo-700 font-bold text-[10.5px]">
                          {tx.companyName || 'Wagner Moro Negócios Imobiliários'}
                        </span>
                      </td>
                      <td className="p-3.5">
                        <div className="font-bold text-slate-900">{tx.entityName}</div>
                        <div className="text-[10px] text-slate-400">Cliente/Remetente</div>
                      </td>
                      <td className="p-3.5 font-semibold text-slate-500">{tx.category}</td>
                      <td className="p-3.5 font-mono text-[11px] text-gray-400">{associatedAcc}</td>
                      <td className="p-3.5">
                        <span className={`inline-flex items-center gap-1 font-bold text-[9px] px-2 py-0.5 rounded uppercase tracking-wider ${
                          tx.status === 'Pago' ? 'bg-emerald-50 text-emerald-800' :
                          tx.status === 'Atrasado' ? 'bg-rose-50 text-rose-800 animate-pulse' :
                          'bg-amber-50 text-amber-800'
                        }`}>
                          {tx.status === 'Pago' ? <Check className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                          {tx.status}
                        </span>
                      </td>
                      <td className={`p-3.5 text-right font-bold font-mono text-xs ${tx.type === 'Receita' ? 'text-emerald-700' : 'text-rose-700'}`}>
                        {tx.type === 'Receita' ? '+' : '-'} {formatCurrency(tx.amount)}
                      </td>
                      <td className="p-3.5">
                        <div className="flex items-center justify-center gap-1">
                          {tx.status !== 'Pago' && (
                            <button
                              id={`settle-btn-${tx.id}`}
                              onClick={() => handleSettleBill(tx)}
                              className="px-2 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold text-[10px] rounded"
                              title={tx.type === 'Receita' ? 'Quitar / Receber' : 'Quitar / Pagar'}
                            >
                              Quitar
                            </button>
                          )}
                          <button
                            id={`delete-tx-btn-${tx.id}`}
                            onClick={() => {
                              if (confirm(`Remover permanentemente o lançamento "${tx.title}"?`)) {
                                onDeleteTransaction(tx.id);
                              }
                            }}
                            className="p-1 text-gray-400 hover:text-rose-600 rounded"
                            title="Excluir lançamento"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal Novo Lançamento */}
      {isAddModalOpen && (
        <div id="add-tx-modal" className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-gray-100 w-full max-w-md max-h-[90vh] overflow-y-auto shadow-2xl animate-scale-up">
            <div className="p-6">
              <div className="flex items-center justify-between border-b border-gray-100 pb-4 mb-5">
                <h2 className="text-lg font-sans font-bold text-gray-900">Novo Lançamento Imobiliário</h2>
                <button 
                  id="close-add-tx"
                  onClick={onCloseAddModal}
                  className="p-1 hover:bg-gray-100 rounded-full transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5 text-gray-400" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4 text-xs">
                {/* Tipo de Fluxo e Valor */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-gray-600 font-bold mb-1">Tipo de Lançamento</label>
                    <select
                      id="input-tx-type"
                      className="w-full text-xs p-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500 bg-white text-slate-800"
                      value={newTx.type}
                      onChange={(e) => {
                        const val = e.target.value as 'Receita' | 'Despesa';
                        setNewTx({ 
                          ...newTx, 
                          type: val,
                          category: val === 'Receita' ? 'Comissão Venda' : 'Marketing'
                        });
                      }}
                    >
                      <option value="Receita">Receita (Entrada)</option>
                      <option value="Despesa">Despesa (Saída)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-gray-600 font-bold mb-1">Valor Montante (R$) *</label>
                    <input
                      id="input-tx-amount"
                      type="number"
                      step="0.01"
                      placeholder="0.00"
                      className="w-full text-xs p-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500 text-slate-800"
                      value={newTx.amount || ''}
                      onChange={(e) => setNewTx({ ...newTx, amount: Number(e.target.value) })}
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-gray-600 font-bold mb-1">Descrição / Título do Lançamento *</label>
                  <input
                    id="input-tx-title"
                    type="text"
                    placeholder="Ex: Comissão Relativa Apt Pinheiros AP0102"
                    className="w-full text-xs p-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500 text-slate-800"
                    value={newTx.title}
                    onChange={(e) => setNewTx({ ...newTx, title: e.target.value })}
                    required
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-gray-600 font-bold mb-1">Cliente / Remetente da Cobrança *</label>
                    <input
                      id="input-tx-entity"
                      type="text"
                      placeholder="Ex: Cláudio Ramos ou Portal ZapImóveis"
                      className="w-full text-xs p-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 bg-white text-slate-800"
                      value={newTx.entityName}
                      onChange={(e) => setNewTx({ ...newTx, entityName: e.target.value })}
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-gray-600 font-bold mb-1">Empresa Destinatária *</label>
                    <select
                      id="input-tx-company"
                      className="w-full text-xs p-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 bg-white text-slate-800 font-semibold"
                      value={newTx.companyName || 'Wagner Moro Negócios Imobiliários'}
                      onChange={(e) => setNewTx({ ...newTx, companyName: e.target.value })}
                      required
                    >
                      {MY_COMPANIES.map(company => (
                        <option key={company} value={company}>{company}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-gray-600 font-bold mb-1">Data Vencimento *</label>
                    <input
                      id="input-tx-date"
                      type="date"
                      className="w-full text-xs p-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500 text-slate-800"
                      value={newTx.dueDate}
                      onChange={(e) => setNewTx({ ...newTx, dueDate: e.target.value })}
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-gray-600 font-bold mb-1">Periodicidade</label>
                    <select
                      id="select-tx-recurrence"
                      className="w-full text-xs p-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500 bg-white text-slate-800"
                      value={newTx.recurrence}
                      onChange={(e) => setNewTx({ ...newTx, recurrence: e.target.value as any })}
                    >
                      <option value="Única">Lançamento Único</option>
                      <option value="Mensal">Recorrência Mensal</option>
                      <option value="Anual">Recorrência Anual</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-gray-600 font-bold mb-1">Classificação Categoria</label>
                    <select
                      id="select-tx-category"
                      className="w-full text-xs p-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500 bg-white text-slate-800"
                      value={newTx.category}
                      onChange={(e) => setNewTx({ ...newTx, category: e.target.value as any })}
                    >
                      {newTx.type === 'Receita' ? (
                        <>
                          <option value="Comissão Venda">Comissão Venda</option>
                          <option value="Comissão Aluguel">Comissão Aluguel</option>
                          <option value="Outros">Outras Entradas</option>
                        </>
                      ) : (
                        <>
                          <option value="Marketing">Marketing / Portais</option>
                          <option value="Fotos e Vídeos">Fotos e Vídeos Profissionais</option>
                          <option value="Aluguel Sede">Aluguel de Sede</option>
                          <option value="Manutenção">Reformas e Manutenção</option>
                          <option value="Regularização Legal">Regularização e Cartórios</option>
                          <option value="Salários">Salários e Comissionamento</option>
                          <option value="Impostos">Impostos e Taxas Federais</option>
                          <option value="Outros">Outros Repasses</option>
                        </>
                      )}
                    </select>
                  </div>

                  <div>
                    <label className="block text-gray-600 font-bold mb-1">Portfólio Caixa Associado</label>
                    <select
                      id="select-tx-account"
                      className="w-full text-xs p-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500 bg-white text-slate-800"
                      value={newTx.accountId}
                      onChange={(e) => setNewTx({ ...newTx, accountId: e.target.value })}
                    >
                      {accounts.map(acc => (
                        <option key={acc.id} value={acc.id}>{acc.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="flex justify-end gap-2 border-t border-gray-100 pt-4">
                  <button
                    id="btn-cancel-tx"
                    type="button"
                    onClick={onCloseAddModal}
                    className="px-4 py-2 border border-slate-200 text-slate-700 font-semibold rounded-lg hover:bg-slate-50 cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    id="btn-submit-add-tx"
                    type="submit"
                    className="px-4 py-2 bg-[#6366F1] hover:bg-[#4F46E5] text-white font-semibold rounded-lg hover:shadow-md transition-all cursor-pointer shadow-sm"
                  >
                    Salvar Título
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
