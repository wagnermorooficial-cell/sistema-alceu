/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Wallet, Plus, RefreshCw, ArrowRight, TrendingUp, TrendingDown, 
  PlusCircle, Trash2, CreditCard, Building, Banknote, ListCollapse, X
} from 'lucide-react';
import { BankAccount, FinancialTransaction } from '../types';

interface DigitalCashbookProps {
  accounts: BankAccount[];
  transactions: FinancialTransaction[];
  onAddAccount: (account: BankAccount) => void;
  onUpdateAccount: (id: string, updated: Partial<BankAccount>) => void;
  onDeleteAccount: (id: string) => void;
  onAddTransaction: (transaction: FinancialTransaction) => void;
}

export const DigitalCashbook: React.FC<DigitalCashbookProps> = ({
  accounts,
  transactions,
  onAddAccount,
  onUpdateAccount,
  onDeleteAccount,
  onAddTransaction,
}) => {
  const [isAddAccountOpen, setIsAddAccountOpen] = useState(false);
  const [isTransferOpen, setIsTransferOpen] = useState(false);

  // Form Novo Banco
  const [newAcc, setNewAcc] = useState({
    name: '',
    bankName: '',
    type: 'Conta Corrente' as BankAccount['type'],
    balance: 0
  });

  // Form de Transferência
  const [transfer, setTransfer] = useState({
    sourceId: '',
    destinationId: '',
    amount: 0,
    memo: ''
  });

  // Adição de Conta
  const handleCreateAccount = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAcc.name || !newAcc.bankName) {
      alert('Preencha os dados da conta bancária.');
      return;
    }

    const created: BankAccount = {
      id: `acc-${Date.now()}`,
      name: newAcc.name,
      bankName: newAcc.bankName,
      type: newAcc.type,
      balance: Number(newAcc.balance)
    };

    onAddAccount(created);
    setIsAddAccountOpen(false);
    setNewAcc({
      name: '',
      bankName: '',
      type: 'Conta Corrente',
      balance: 0
    });
  };

  // Execução de Transferência interbancária (Livro Caixa Digital)
  const handlePerformTransfer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!transfer.sourceId || !transfer.destinationId || transfer.amount <= 0) {
      alert('Defina as contas origem/destino e um valor superior a R$ 0,00.');
      return;
    }

    if (transfer.sourceId === transfer.destinationId) {
      alert('As contas de origem e destino devem ser diferentes.');
      return;
    }

    const sourceAcc = accounts.find(a => a.id === transfer.sourceId);
    const destAcc = accounts.find(a => a.id === transfer.destinationId);

    if (!sourceAcc || !destAcc) return;

    if (sourceAcc.balance < transfer.amount) {
      alert(`Saldo insuficiente na conta origem (${sourceAcc.name}). Saldo atual: R$ ${sourceAcc.balance.toFixed(2)}`);
      return;
    }

    // Deduzir da conta de origem
    onUpdateAccount(transfer.sourceId, { balance: sourceAcc.balance - transfer.amount });
    // Adicionar na conta de destino
    onUpdateAccount(transfer.destinationId, { balance: destAcc.balance + transfer.amount });

    // Salvar logs de transações de saída/entrada para histórico do livro caixa
    onAddTransaction({
      id: `tx-transf-out-${Date.now()}`,
      title: `Transferência (Saída): ${transfer.memo || `Para ${destAcc.name}`}`,
      type: 'Despesa',
      amount: transfer.amount,
      dueDate: new Date().toISOString().split('T')[0],
      paymentDate: new Date().toISOString().split('T')[0],
      status: 'Pago',
      category: 'Outros',
      accountId: transfer.sourceId,
      recurrence: 'Única',
      entityName: destAcc.name
    });

    onAddTransaction({
      id: `tx-transf-in-${Date.now()}`,
      title: `Transferência (Entrada): ${transfer.memo || `De ${sourceAcc.name}`}`,
      type: 'Receita',
      amount: transfer.amount,
      dueDate: new Date().toISOString().split('T')[0],
      paymentDate: new Date().toISOString().split('T')[0],
      status: 'Pago',
      category: 'Outros',
      accountId: transfer.destinationId,
      recurrence: 'Única',
      entityName: sourceAcc.name
    });

    alert('Transferência realizada com sucesso e registrada no livro caixa!');
    setIsTransferOpen(false);
    setTransfer({ sourceId: '', destinationId: '', amount: 0, memo: '' });
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  // Transações de hoje/recentes liquidadas (livro caixa real)
  const clearedTransactions = transactions.filter(t => t.status === 'Pago');

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Cabeçalho */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-gray-100 pb-5">
        <div>
          <h1 id="cashbook-title" className="text-2xl font-sans font-bold text-gray-900 tracking-tight">
            Livro Caixa Digital
          </h1>
          <p className="text-xs text-gray-500 mt-1">
            Gestão inteligente de saldos líquidos, carteiras eletrônicas, contas correntes e fluxo de transferências internas.
          </p>
        </div>

        {/* Botões de Ação */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            id="btn-open-transf"
            onClick={() => setIsTransferOpen(true)}
            className="flex items-center gap-1 px-4 py-2 bg-slate-900 text-white font-semibold text-xs rounded-lg hover:bg-slate-800 transition-all cursor-pointer shadow-sm"
          >
            <RefreshCw className="w-4 h-4" /> Transferência entre Contas
          </button>
          
          <button
            id="btn-open-add-acc"
            onClick={() => setIsAddAccountOpen(true)}
            className="flex items-center gap-1.5 px-4 py-2 bg-[#6366F1] hover:bg-[#4F46E5] text-white font-semibold text-xs rounded-lg hover:shadow-md transition-all cursor-pointer shadow-sm"
          >
            <Plus className="w-4 h-4" /> Nova Conta Bancária
          </button>
        </div>
      </div>

      {/* Grid de Contas Bancárias (Visual Fiel do Caixa) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {accounts.map(acc => (
          <div 
            key={acc.id}
            id={`balance-acc-card-${acc.id}`}
            className="bg-white border border-slate-200/80 p-6 rounded-xl shadow-xs relative overflow-hidden group flex flex-col justify-between min-h-[160px]"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="p-2.5 rounded-lg bg-indigo-50 border border-indigo-100 text-[#6366F1]">
                  {acc.type === 'Caixa Físico' ? <Banknote className="w-5 h-5" /> : 
                   acc.type === 'Carteira Digital' ? <Wallet className="w-5 h-5" /> :
                   <Building className="w-5 h-5" />}
                </div>

                <button
                  id={`delete-acc-${acc.id}`}
                  onClick={() => {
                    if (confirm(`Remover permanentemente a conta ${acc.name}?`)) {
                      onDeleteAccount(acc.id);
                    }
                  }}
                  className="text-gray-300 hover:text-rose-500 p-1 rounded transition-colors opacity-0 group-hover:opacity-100 cursor-pointer"
                  title="Apagar conta"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>

              <div>
                <h3 className="font-sans font-bold text-gray-900 text-sm leading-tight">{acc.name}</h3>
                <p className="text-[10px] text-gray-400 mt-1 uppercase tracking-wider font-mono">{acc.bankName} • {acc.type}</p>
              </div>
            </div>

            <div className="pt-4 border-t border-gray-50 flex items-baseline justify-between mt-auto">
              <span className="text-[10px] text-gray-400 font-bold uppercase">Saldo Líquido</span>
              <span className="text-base font-bold text-slate-800 font-mono">{formatCurrency(acc.balance)}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Seção Inferior: Histórico de fluxo de Caixa Consolidado */}
      <div className="bg-white rounded-2xl border border-gray-150 p-5 space-y-4 shadow-xs">
        <div className="flex items-center justify-between border-b border-gray-50 pb-3">
          <h3 className="font-sans font-bold text-gray-900 text-sm flex items-center gap-2">
            <ListCollapse className="w-4.5 h-4.5 text-emerald-600" /> Fluxos de Caixa Consolidados (Transações Liquidadas)
          </h3>
          <span className="text-[10px] font-bold text-gray-400 uppercase">Apenas Contas Quitadas</span>
        </div>

        {clearedTransactions.length === 0 ? (
          <p className="text-xs text-gray-400 py-10 text-center italic">Nenhuma transação movimentada e liquidada registrada no momento.</p>
        ) : (
          <div className="overflow-x-auto">
            <table id="transactions-cleared-table" className="w-full text-left text-xs text-slate-600 border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-500 font-bold border-b border-slate-100">
                  <th className="p-3">Data Liq.</th>
                  <th className="p-3">Título / Descrição</th>
                  <th className="p-3">Apoiador / Entidade</th>
                  <th className="p-3">Conta Repasse</th>
                  <th className="p-3">Classificação</th>
                  <th className="p-3 text-right">Montante</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {clearedTransactions.map(tx => {
                  const correlatedAcc = accounts.find(a => a.id === tx.accountId)?.name || 'Desconhecida';
                  return (
                    <tr key={tx.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="p-3 font-mono text-[11px] text-gray-500">
                        {tx.paymentDate ? tx.paymentDate.split('-').reverse().join('/') : tx.dueDate.split('-').reverse().join('/')}
                      </td>
                      <td className="p-3 font-semibold text-slate-800">{tx.title}</td>
                      <td className="p-3 text-gray-500 font-medium">{tx.entityName}</td>
                      <td className="p-3 text-gray-500 font-mono text-[10.5px]">{correlatedAcc}</td>
                      <td className="p-3">
                        <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded-sm text-[10px] uppercase font-bold font-mono">
                          {tx.category}
                        </span>
                      </td>
                      <td className={`p-3 text-right font-bold font-mono ${tx.type === 'Receita' ? 'text-emerald-600' : 'text-rose-600'}`}>
                        {tx.type === 'Receita' ? '+' : '-'} {formatCurrency(tx.amount)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Conta Bancária Modal */}
      {isAddAccountOpen && (
        <div id="add-bank-modal" className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-gray-100 w-full max-w-sm shadow-2xl animate-scale-up">
            <div className="p-6">
              <div className="flex items-center justify-between border-b border-gray-100 pb-4 mb-5">
                <h2 className="text-base font-sans font-bold text-gray-900">Adicionar Nova Conta Clara</h2>
                <button 
                  id="close-add-bank-modal"
                  onClick={() => setIsAddAccountOpen(false)}
                  className="p-1 hover:bg-gray-100 rounded-full transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5 text-gray-400" />
                </button>
              </div>

              <form onSubmit={handleCreateAccount} className="space-y-4 text-xs">
                <div>
                  <label className="block text-gray-600 font-bold mb-1">Nome de Identificação da Conta *</label>
                  <input
                    id="input-acc-name"
                    type="text"
                    placeholder="Ex: Itaú Conta Corrente Agenciamento"
                    className="w-full text-xs p-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500 text-slate-800"
                    value={newAcc.name}
                    onChange={(e) => setNewAcc({ ...newAcc, name: e.target.value })}
                    required
                  />
                </div>

                <div>
                  <label className="block text-gray-600 font-bold mb-1">Nome Fantasia do Banco / Instituição *</label>
                  <input
                    id="input-acc-bank"
                    type="text"
                    placeholder="Ex: Banco Itaú Pleno"
                    className="w-full text-xs p-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500 text-slate-800"
                    value={newAcc.bankName}
                    onChange={(e) => setNewAcc({ ...newAcc, bankName: e.target.value })}
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-gray-600 font-bold mb-1">Tipo da Conta</label>
                    <select
                      id="select-acc-type"
                      className="w-full text-xs p-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500 bg-white text-slate-800"
                      value={newAcc.type}
                      onChange={(e) => setNewAcc({ ...newAcc, type: e.target.value as any })}
                    >
                      <option value="Conta Corrente">Conta Corrente</option>
                      <option value="Poupança">Poupança</option>
                      <option value="Carteira Digital">Carteira Digital</option>
                      <option value="Caixa Físico">Caixa Físico</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-gray-600 font-bold mb-1">Saldo Inicial (R$)</label>
                    <input
                      id="input-acc-balance"
                      type="number"
                      placeholder="0.00"
                      className="w-full text-xs p-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500 text-slate-800"
                      value={newAcc.balance || ''}
                      onChange={(e) => setNewAcc({ ...newAcc, balance: Number(e.target.value) })}
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 border-t border-gray-100 pt-4">
                  <button
                    id="btn-cancel-acc"
                    type="button"
                    onClick={() => setIsAddAccountOpen(false)}
                    className="px-4 py-2 border border-slate-200 text-slate-700 font-semibold rounded-lg hover:bg-slate-50 cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    id="btn-submit-acc"
                    type="submit"
                    className="px-4 py-2 bg-[#6366F1] hover:bg-[#4F46E5] text-white font-semibold rounded-lg hover:shadow-md transition-all cursor-pointer shadow-sm"
                  >
                    Vincular Conta
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Transferência entre Contas Modal (Livro Caixa Digital) */}
      {isTransferOpen && (
        <div id="transfer-modal" className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-gray-100 w-full max-w-sm shadow-2xl animate-scale-up">
            <div className="p-6">
              <div className="flex items-center justify-between border-b border-gray-100 pb-4 mb-5">
                <h2 className="text-base font-sans font-bold text-gray-900">Transferência entre Portfólios</h2>
                <button 
                  id="close-transfer-modal"
                  onClick={() => setIsTransferOpen(false)}
                  className="p-1 hover:bg-gray-100 rounded-full transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5 text-gray-400" />
                </button>
              </div>

              <form onSubmit={handlePerformTransfer} className="space-y-4 text-xs">
                <div>
                  <label className="block text-gray-600 font-bold mb-1">Debitar de (Origem) *</label>
                  <select
                    id="select-transfer-source"
                    className="w-full text-xs p-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500 bg-white text-slate-800 font-mono"
                    value={transfer.sourceId}
                    onChange={(e) => setTransfer({ ...transfer, sourceId: e.target.value })}
                    required
                  >
                    <option value="">Selecione a conta emissora</option>
                    {accounts.map(a => (
                      <option key={a.id} value={a.id}>{a.name} ({formatCurrency(a.balance)})</option>
                    ))}
                  </select>
                </div>

                <div className="flex justify-center text-gray-400">
                  <ArrowRight className="w-6 h-6 rotate-95" />
                </div>

                <div>
                  <label className="block text-gray-600 font-bold mb-1">Creditar em (Destino) *</label>
                  <select
                    id="select-transfer-dest"
                    className="w-full text-xs p-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500 bg-white text-slate-800 font-mono"
                    value={transfer.destinationId}
                    onChange={(e) => setTransfer({ ...transfer, destinationId: e.target.value })}
                    required
                  >
                    <option value="">Selecione a conta receptora</option>
                    {accounts.map(a => (
                      <option key={a.id} value={a.id}>{a.name} ({formatCurrency(a.balance)})</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-gray-600 font-bold mb-1">Valor do Lançamento (R$) *</label>
                  <input
                    id="input-transfer-amount"
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    className="w-full text-xs p-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500 text-slate-800"
                    value={transfer.amount || ''}
                    onChange={(e) => setTransfer({ ...transfer, amount: Number(e.target.value) })}
                    required
                  />
                </div>

                <div>
                  <label className="block text-gray-600 font-bold mb-1">Justificativa / Histórico Interno</label>
                  <input
                    id="input-transfer-memo"
                    type="text"
                    placeholder="Ex: Refreamento de saldo para compras diárias"
                    className="w-full text-xs p-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500 text-slate-800"
                    value={transfer.memo}
                    onChange={(e) => setTransfer({ ...transfer, memo: e.target.value })}
                  />
                </div>

                <div className="flex justify-end gap-2 border-t border-gray-100 pt-4">
                  <button
                    id="btn-cancel-transfer"
                    type="button"
                    onClick={() => setIsTransferOpen(false)}
                    className="px-4 py-2 border border-slate-200 text-slate-700 font-semibold rounded-lg hover:bg-slate-50 cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    id="btn-submit-transfer"
                    type="submit"
                    className="px-4 py-2 bg-[#6366F1] hover:bg-[#4F46E5] text-white font-semibold rounded-lg hover:shadow-md transition-all cursor-pointer shadow-sm"
                  >
                    Executar Transferência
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
