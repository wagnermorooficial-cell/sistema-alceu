/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  FileText, Plus, X, Calendar, DollarSign, Clock, CheckCircle, 
  AlertCircle, Building, Users, Trash, Eye, MapPin, ChevronRight, Check,
  Paperclip, Upload
} from 'lucide-react';
import { Property, Client, BankAccount, FinancialTransaction, LeaseContract } from '../types';
import { motion } from 'motion/react';

interface LeaseContractsManagerProps {
  properties: Property[];
  clients: Client[];
  accounts: BankAccount[];
  transactions: FinancialTransaction[];
  leaseContracts: LeaseContract[];
  onAddLeaseContract: (contract: LeaseContract) => void;
  onCancelLeaseContract: (id: string) => void;
  onUpdateLeaseContract: (id: string, updated: Partial<LeaseContract>) => void;
  onUpdateTransaction: (id: string, updated: Partial<FinancialTransaction>) => void;
  onNavigate: (view: string) => void;
}

export const LeaseContractsManager: React.FC<LeaseContractsManagerProps> = ({
  properties,
  clients,
  accounts,
  transactions,
  leaseContracts,
  onAddLeaseContract,
  onCancelLeaseContract,
  onUpdateLeaseContract,
  onUpdateTransaction,
  onNavigate
}) => {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState<'Todos' | 'Ativo' | 'Cancelado'>('Todos');
  const [selectedContract, setSelectedContract] = useState<LeaseContract | null>(
    leaseContracts.length > 0 ? leaseContracts[0] : null
  );
  
  // Modal de visualização de comprovante de pagamento
  const [viewingReceipt, setViewingReceipt] = useState<FinancialTransaction | null>(null);

  // Modal de visualização do contrato assinado/físico
  const [viewingContractFile, setViewingContractFile] = useState<LeaseContract | null>(null);

  // Estados do formulário de novo contrato
  const [newContractForm, setNewContractForm] = useState<{
    clientId: string;
    propertyId: string;
    monthlyRent: number;
    installmentsCount: number;
    startDate: string;
    dueDay: number;
    familyNetPercent: number;
    familyMemberOwner: string;
    companyName: string;
    notes: string;
    contractFileUrl?: string;
    contractFileName?: string;
  }>({
    clientId: '',
    propertyId: '',
    monthlyRent: 0,
    installmentsCount: 12,
    startDate: new Date().toISOString().split('T')[0],
    dueDay: 5,
    familyNetPercent: 90,
    familyMemberOwner: '',
    companyName: 'Moro Administradora de Locações',
    notes: '',
    contractFileUrl: undefined,
    contractFileName: undefined
  });

  // Criar estado de toggle de "novo cliente simplificado"
  const [isNewClientToggle, setIsNewClientToggle] = useState(false);
  const [simpleClientName, setSimpleClientName] = useState('');
  const [simpleClientPhone, setSimpleClientPhone] = useState('');
  const [simpleClientEmail, setSimpleClientEmail] = useState('');

  // Filtrar imóveis disponíveis para locação
  const rentalProperties = useMemo(() => {
    return properties.filter(p => p.purpose === 'Aluguel' || p.purpose === 'Ambos');
  }, [properties]);

  // Filtrar os contratos da lista
  const filteredContracts = useMemo(() => {
    return leaseContracts.filter(c => {
      if (statusFilter === 'Todos') return true;
      return c.status === statusFilter;
    });
  }, [leaseContracts, statusFilter]);

  // Encontrar todas as parcelas cadastradas para o contrato selecionado
  const contractInstallments = useMemo(() => {
    if (!selectedContract) return [];
    
    // Filtramos as transações que têm no título o código do imóvel e pertencem ao inquilino
    return transactions
      .filter(tx => 
        tx.title.toLowerCase().includes('aluguel') && 
        tx.title.toLowerCase().includes(selectedContract.propertyCode.toLowerCase()) &&
        tx.entityName === selectedContract.tenantName
      )
      .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());
  }, [selectedContract, transactions]);

  // Indicador de recebimento do contrato selecionado
  const contractStats = useMemo(() => {
    if (contractInstallments.length === 0) return { paid: 0, pending: 0, total: 0, receivedAmount: 0 };
    
    const paid = contractInstallments.filter(t => t.status === 'Pago').length;
    const pending = contractInstallments.filter(t => t.status === 'Pendente' || t.status === 'Atrasado').length;
    const receivedAmount = contractInstallments
      .filter(t => t.status === 'Pago')
      .reduce((acc, t) => acc + t.amount, 0);
    const totalAmount = contractInstallments.reduce((acc, t) => acc + t.amount, 0);

    return { 
      paid, 
      pending, 
      total: contractInstallments.length,
      receivedAmount,
      totalAmount
    };
  }, [contractInstallments]);

  // Formatar Moeda
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  // Anexar arquivo de comprovante de pagamento
  const handleFileAttach = (e: React.ChangeEvent<HTMLInputElement>, txId: string) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      onUpdateTransaction(txId, {
        receiptUrl: reader.result as string,
        receiptName: file.name,
        status: 'Pago',
        paymentDate: new Date().toISOString().split('T')[0]
      });
    };
    reader.readAsDataURL(file);
  };

  // Carregar e processar arquivo do contrato físico
  const handleContractFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      setNewContractForm(prev => ({
        ...prev,
        contractFileUrl: reader.result as string,
        contractFileName: file.name
      }));
    };
    reader.readAsDataURL(file);
  };

  // Ao selecionar um imóvel no formulário, preencher o preço ideal e repasse
  const handlePropertyChange = (propertyId: string) => {
    const prop = properties.find(p => p.id === propertyId);
    if (prop) {
      setNewContractForm(prev => ({
        ...prev,
        propertyId,
        monthlyRent: prop.rentPrice || 0,
        familyNetPercent: prop.familyNetPercent || 90,
        familyMemberOwner: prop.familyMemberOwner || prop.ownerName || ''
      }));
    }
  };

  // Submeter a criação do contrato
  const handleCreateContract = (e: React.FormEvent) => {
    e.preventDefault();

    let finalClientId = newContractForm.clientId;
    let finalClientName = '';
    let finalClientPhone = '';

    // Se optou por cadastrar novo inquilino simplificado
    if (isNewClientToggle) {
      if (!simpleClientName) {
        alert('Preencha o nome do novo inquilino.');
        return;
      }
      // Gerar ID de cliente
      const newCliId = `cli-inquilino-${Date.now()}`;
      finalClientId = newCliId;
      finalClientName = simpleClientName;
      finalClientPhone = simpleClientPhone || '(11) 99999-9999';
    } else {
      const existingCli = clients.find(c => c.id === newContractForm.clientId);
      if (!existingCli) {
        alert('Selecione um cliente inquilino válido.');
        return;
      }
      finalClientName = existingCli.name;
      finalClientPhone = existingCli.phone;
    }

    const prop = properties.find(p => p.id === newContractForm.propertyId);
    if (!prop) {
      alert('Selecione um imóvel válido.');
      return;
    }

    const newContract: LeaseContract = {
      id: `lease-${Date.now()}`,
      clientId: finalClientId,
      tenantName: finalClientName,
      tenantPhone: finalClientPhone,
      propertyId: prop.id,
      propertyCode: prop.code,
      monthlyRent: Number(newContractForm.monthlyRent),
      installmentsCount: Number(newContractForm.installmentsCount),
      startDate: newContractForm.startDate,
      dueDay: Number(newContractForm.dueDay),
      familyNetPercent: Number(newContractForm.familyNetPercent),
      familyMemberOwner: newContractForm.familyMemberOwner,
      status: 'Ativo',
      companyName: newContractForm.companyName,
      notes: newContractForm.notes,
      contractFileUrl: newContractForm.contractFileUrl,
      contractFileName: newContractForm.contractFileName
    };

    onAddLeaseContract(newContract);
    setSelectedContract(newContract);
    setIsAddModalOpen(false);

    // Reset formulário
    setNewContractForm({
      clientId: '',
      propertyId: '',
      monthlyRent: 0,
      installmentsCount: 12,
      startDate: new Date().toISOString().split('T')[0],
      dueDay: 5,
      familyNetPercent: 90,
      familyMemberOwner: '',
      companyName: 'Moro Administradora de Locações',
      notes: '',
      contractFileUrl: undefined,
      contractFileName: undefined
    });
    setSimpleClientName('');
    setSimpleClientPhone('');
    setSimpleClientEmail('');
    setIsNewClientToggle(false);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* Cabeçalho */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-gray-150 pb-5">
        <div>
          <h1 id="lease-title" className="text-2xl font-sans font-bold text-gray-900 tracking-tight">
            Administração de Contratos de Locação
          </h1>
          <p className="text-xs text-gray-500 mt-1">
            Gere contratos, defina parcelas ("em quantas vezes pagar") e acompanhe o fluxo de recebimento diário.
          </p>
        </div>

        <button
          id="btn-open-add-lease"
          onClick={() => setIsAddModalOpen(true)}
          className="flex items-center justify-center gap-1.5 px-4 py-2.5 bg-[#6366F1] hover:bg-[#4F46E5] text-white font-semibold text-xs rounded-lg hover:shadow-md transition-all active:scale-95 cursor-pointer shadow-sm"
        >
          <Plus className="w-4 h-4" /> Novo Contrato de Aluguel
        </button>
      </div>

      {/* Grid Principal */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Lado Esquerdo - Menu de Contratos */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white p-4 rounded-xl border border-gray-150 space-y-3 shadow-xs">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider block font-mono">Filtros de Contrato</h3>
            
            <div className="flex items-center gap-1">
              {(['Todos', 'Ativo', 'Cancelado'] as const).map((status) => (
                <button
                  key={status}
                  id={`filter-lease-${status}`}
                  onClick={() => setStatusFilter(status)}
                  className={`flex-1 text-[10.5px] font-bold py-1.5 rounded transition-all cursor-pointer ${
                    statusFilter === status
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>

          {/* Listagem de Contratos */}
          <div id="lease-list-container" className="bg-white rounded-xl border border-gray-150 shadow-xs divide-y divide-gray-100 max-h-[500px] overflow-y-auto">
            {filteredContracts.length === 0 ? (
              <p className="p-8 text-center text-xs text-gray-400 italic">Nenhum contrato cadastrado.</p>
            ) : (
              filteredContracts.map((contract) => (
                <div
                  key={contract.id}
                  id={`lease-item-${contract.id}`}
                  onClick={() => setSelectedContract(contract)}
                  className={`p-4 hover:bg-slate-50 cursor-pointer transition-colors flex items-center justify-between ${
                    selectedContract?.id === contract.id ? 'bg-indigo-50/40 border-l-4 border-indigo-500' : ''
                  }`}
                >
                  <div className="space-y-1 min-w-0 pr-2">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-1.5 rounded font-mono">
                        {contract.propertyCode}
                      </span>
                      <span className={`text-[8.5px] font-bold px-1.5 rounded uppercase ${
                        contract.status === 'Ativo' ? 'bg-indigo-100 text-indigo-800' : 'bg-slate-100 text-slate-500'
                      }`}>
                        {contract.status}
                      </span>
                    </div>

                    <p className="text-xs font-bold text-slate-800 truncate">{contract.tenantName}</p>
                    <p className="text-[10px] text-slate-400 font-medium">
                      {contract.installmentsCount} parcelas • {formatCurrency(contract.monthlyRent)}/mês
                    </p>
                  </div>

                  <ChevronRight className="w-4 h-4 text-slate-350 flex-shrink-0" />
                </div>
              ))
            )}
          </div>
        </div>

        {/* Lado Direito - Visão Geral do Contrato & Cronograma de Parcelas */}
        <div className="lg:col-span-8">
          {selectedContract ? (
            <div id="lease-details-card" className="bg-white rounded-2xl border border-gray-150 shadow-xs divide-y divide-gray-100 overflow-hidden">
              
              {/* Header */}
              <div className="p-5 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 bg-slate-50/50">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <h2 className="text-base font-sans font-bold text-slate-900">Contrato: {selectedContract.propertyCode}</h2>
                    <span className="text-[9px] bg-slate-900 text-white font-mono font-bold px-2 py-0.5 rounded-full">
                      {selectedContract.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">
                    Empresa: <strong className="text-slate-700">{selectedContract.companyName || 'Moro Administradora de Locações'}</strong>
                  </p>
                </div>

                {selectedContract.status === 'Ativo' && (
                  <button
                    id="btn-cancel-lease"
                    onClick={() => {
                      if (confirm('Tem certeza que deseja cancelar essa locação? O imóvel correspondente voltará ao status Disponível.')) {
                        onCancelLeaseContract(selectedContract.id);
                        setSelectedContract({ ...selectedContract, status: 'Cancelado' });
                      }
                    }}
                    className="p-1 px-3 bg-rose-50 hover:bg-rose-100 text-rose-700 text-[10.5px] font-bold rounded-lg transition-colors cursor-pointer self-start"
                  >
                    Encerrar Contrato
                  </button>
                )}
              </div>

              {/* Informações Gerais */}
              <div className="p-5 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                
                {/* Cartão Locatário */}
                <div className="bg-slate-50 border border-slate-100 rounded-xl p-3.5 space-y-1">
                  <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider flex items-center gap-1">
                    <Users className="w-3.5 h-3.5 text-indigo-500" /> Locatário (Inquilino)
                  </p>
                  <p className="font-bold text-slate-800 text-sm truncate">{selectedContract.tenantName}</p>
                  <p className="text-slate-500 font-semibold">{selectedContract.tenantPhone}</p>
                </div>

                {/* Cartão Financeiro */}
                <div className="bg-indigo-50/60 border border-indigo-100/50 rounded-xl p-3.5 space-y-1">
                  <p className="text-[10px] text-indigo-700 font-bold uppercase tracking-wider flex items-center gap-1">
                    <DollarSign className="w-3.5 h-3.5 text-indigo-600" /> Aluguel Mensal
                  </p>
                  <p className="font-extrabold text-indigo-900 text-sm">{formatCurrency(selectedContract.monthlyRent)}</p>
                  <p className="text-[10.5px] text-indigo-700/80 font-medium">
                    Vence todo Dia <strong className="font-bold">{selectedContract.dueDay}</strong>
                  </p>
                </div>

                {/* Cartão Repasse */}
                <div className="bg-emerald-50/60 border border-emerald-100/60 rounded-xl p-3.5 space-y-1">
                  <p className="text-[10px] text-emerald-800 font-bold uppercase tracking-wider flex items-center gap-1">
                    <Building className="w-3.5 h-3.5 text-emerald-600" /> Repasse Proprietário
                  </p>
                  <p className="font-bold text-emerald-900 text-sm">
                    {formatCurrency((selectedContract.monthlyRent * (selectedContract.familyNetPercent || 90)) / 100)}
                  </p>
                  <p className="text-[10.5px] text-emerald-600 font-semibold">
                    ({selectedContract.familyNetPercent || 90}%) para: {selectedContract.familyMemberOwner || 'Familiar'}
                  </p>
                </div>
              </div>

              {/* DOCUMENTO DO CONTRATO DE ALUGUEL */}
              <div id="physical-contract-attachment-section" className="px-5 py-4 bg-slate-50 border-y border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 flex-shrink-0">
                    <Paperclip className="w-4 h-4 text-indigo-600" />
                  </div>
                  <div className="min-w-0">
                    <h4 className="font-bold text-slate-900 leading-tight">Documento do Contrato de Locação</h4>
                    <p className="text-[10.5px] text-slate-500 mt-0.5 truncate max-w-sm sm:max-w-md">
                      {selectedContract.contractFileName ? (
                        <span>Arquivo anexado: <strong className="font-mono text-indigo-600 font-bold">{selectedContract.contractFileName}</strong></span>
                      ) : (
                        "Nenhum arquivo de contrato digitalizado anexado a este agenciamento."
                      )}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-shrink-0">
                  {selectedContract.contractFileUrl ? (
                    <>
                      <button
                        type="button"
                        onClick={() => setViewingContractFile(selectedContract)}
                        className="inline-flex items-center gap-1.5 bg-indigo-50 hover:bg-indigo-100 text-[#4F46E5] font-bold px-3 py-1.5 rounded-lg border border-indigo-200 transition-colors cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5 text-indigo-600" /> Ver Minuta
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (confirm('Tem certeza de que deseja remover o documento deste contrato?')) {
                            onUpdateLeaseContract(selectedContract.id, { contractFileUrl: undefined, contractFileName: undefined });
                            setSelectedContract({ ...selectedContract, contractFileUrl: undefined, contractFileName: undefined });
                          }
                        }}
                        className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-slate-100 rounded-lg cursor-pointer transition-colors"
                        title="Remover documento"
                      >
                        <Trash className="w-4 h-4" />
                      </button>
                    </>
                  ) : (
                    <div className="relative">
                      <input
                        type="file"
                        id={`upload-contract-doc-${selectedContract.id}`}
                        className="hidden"
                        accept="image/*,application/pdf"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          const reader = new FileReader();
                          reader.onload = () => {
                            const updatedFields = {
                              contractFileUrl: reader.result as string,
                              contractFileName: file.name
                            };
                            onUpdateLeaseContract(selectedContract.id, updatedFields);
                            setSelectedContract({ ...selectedContract, ...updatedFields });
                          };
                          reader.readAsDataURL(file);
                        }}
                      />
                      <label
                        htmlFor={`upload-contract-doc-${selectedContract.id}`}
                        className="inline-flex items-center gap-1.5 text-xs bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-3 py-1.5 rounded-lg cursor-pointer transition-colors shadow-sm"
                      >
                        <Upload className="w-3.5 h-3.5" /> Anexar Contrato (PDF/Imagem)
                      </label>
                    </div>
                  )}
                </div>
              </div>

              {/* Status de Fluxo do Contrato */}
              <div className="p-5 space-y-3.5">
                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-widest flex items-center gap-1">
                  <Clock className="w-4 h-4 text-slate-400" /> Fluxo de Amortização Financeira
                </h3>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs text-center">
                  <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                    <span className="text-gray-400 block text-[9px] font-bold uppercase">Parcelas Emitidas</span>
                    <strong className="text-slate-800 text-base">{contractStats.total}</strong>
                  </div>
                  <div className="bg-teal-50/50 p-2.5 rounded-lg border border-teal-100/50">
                    <span className="text-teal-700 block text-[9px] font-bold uppercase">Parcelas Pagas</span>
                    <strong className="text-teal-900 text-base">{contractStats.paid}</strong>
                  </div>
                  <div className="bg-amber-50/50 p-2.5 rounded-lg border border-amber-100/50">
                    <span className="text-amber-700 block text-[9px] font-bold uppercase">Parcelas Pendentes</span>
                    <strong className="text-amber-900 text-base">{contractStats.pending}</strong>
                  </div>
                  <div className="bg-indigo-50/50 p-2.5 rounded-lg border border-indigo-100/55">
                    <span className="text-indigo-700/80 block text-[9px] font-bold uppercase">Total Recebido</span>
                    <strong className="text-indigo-900 text-sm font-black block mt-0.5">{formatCurrency(contractStats.receivedAmount)}</strong>
                  </div>
                </div>

                {selectedContract.notes && (
                  <div className="text-xs bg-slate-50 p-3 rounded-lg border border-slate-100 text-slate-600">
                    <span className="font-bold text-slate-700 block mb-0.5">Observações:</span>
                    <p className="font-sans leading-relaxed">{selectedContract.notes}</p>
                  </div>
                )}
              </div>

              {/* Cronograma / Listagem Real das Parcelas */}
              <div className="p-5 space-y-3 font-sans">
                <div className="flex items-center justify-between border-b border-gray-100 pb-2">
                  <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Cronograma das Parcelas</h3>
                  <span className="text-[10px] text-indigo-600 font-bold bg-indigo-50 px-2 py-0.5 rounded font-mono">
                    Emitido em {selectedContract.installmentsCount} parcelas
                  </span>
                </div>

                {contractInstallments.length === 0 ? (
                  <p className="text-xs text-slate-400 py-6 text-center italic">Nenhuma transação financeira atrelada ao cronograma deste código.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs text-slate-700 divide-y divide-slate-150">
                      <thead>
                        <tr className="text-[10px] font-bold text-slate-400 tracking-wider uppercase bg-slate-50/60">
                          <th className="py-2.5 px-3">Parcela</th>
                          <th className="py-2.5 px-3">Data Vencimento</th>
                          <th className="py-2.5 px-3 uppercase text-right">Valor Aluguel</th>
                          <th className="py-2.5 px-3 text-center">Status</th>
                          <th className="py-2.5 px-3 text-center">Comprovante de Aluguel</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {contractInstallments.map((tx, idx) => {
                          return (
                            <tr key={tx.id} className="hover:bg-slate-50/40">
                              <td className="py-2.5 px-3 font-semibold text-slate-900">
                                Parcela {idx + 1}/{selectedContract.installmentsCount}
                              </td>
                              <td className="py-2.5 px-3 font-mono font-bold text-slate-650">
                                {tx.dueDate.split('-').reverse().join('/')}
                              </td>
                              <td className="py-2.5 px-3 text-right font-bold text-slate-800 font-mono">
                                {formatCurrency(tx.amount)}
                              </td>
                              <td className="py-2.5 px-3 text-center">
                                <span className={`inline-block text-[9px] font-mono font-bold px-2 py-0.5 rounded ${
                                  tx.status === 'Pago' ? 'bg-teal-500/10 text-teal-700' :
                                  tx.status === 'Atrasado' ? 'bg-rose-500/10 text-rose-700' :
                                  'bg-amber-500/10 text-amber-700'
                                }`}>
                                  {tx.status === 'Pago' ? 'PAGO' : tx.status === 'Atrasado' ? 'ATRASADO' : 'PENDENTE'}
                                </span>
                              </td>
                              <td className="py-2.5 px-3 text-center">
                                {tx.receiptUrl ? (
                                  <div className="flex items-center justify-center gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() => setViewingReceipt(tx)}
                                      className="inline-flex items-center gap-1.5 text-[10px] bg-indigo-50 hover:bg-indigo-100 text-[#4F46E5] font-bold px-2.5 py-1 rounded border border-indigo-200 transition-colors cursor-pointer"
                                      title={tx.receiptName || 'Ver Comprovante'}
                                    >
                                      <Paperclip className="w-3.5 h-3.5 text-indigo-600" /> Ver Comprovante
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        if (confirm('Deseja remover este comprovante de pagamento?')) {
                                          onUpdateTransaction(tx.id, { receiptUrl: undefined, receiptName: undefined });
                                        }
                                      }}
                                      className="p-1 px-1.5 text-slate-400 hover:text-rose-600 rounded hover:bg-slate-100 cursor-pointer transition-colors"
                                      title="Remover Comprovante"
                                    >
                                      <Trash className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                ) : (
                                  <div className="relative inline-block">
                                    <input
                                      type="file"
                                      id={`upload-receipt-${tx.id}`}
                                      className="hidden"
                                      accept="image/*,application/pdf"
                                      onChange={(e) => handleFileAttach(e, tx.id)}
                                    />
                                    <label
                                      htmlFor={`upload-receipt-${tx.id}`}
                                      className="inline-flex items-center gap-1.5 text-[10px] bg-[#6366F1]/10 hover:bg-[#6366F1]/20 text-[#4F46E5] font-bold px-3 py-1 rounded border border-indigo-150 cursor-pointer transition-all hover:scale-[1.02]"
                                    >
                                      <Upload className="w-3 h-3 text-[#4F46E5]" /> Anexar Comprovante
                                    </label>
                                  </div>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div id="no-lease-selected" className="bg-slate-50 text-center py-24 rounded-2xl border border-dashed border-slate-200">
              <FileText className="w-10 h-10 text-slate-300 mx-auto mb-2" />
              <p className="text-sm font-semibold text-slate-500">Selecione um contrato de aluguel</p>
              <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                Consulte ou cadastre no menu ao lado para verificar vencimentos diários, controle de faturamento, split com familiares e parcelamento.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* NOVO CONTRATO MODAL */}
      {isAddModalOpen && (
        <div id="add-lease-modal" className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-slate-100 w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl animate-scale-up">
            <div className="p-6">
              <div className="flex items-center justify-between border-b border-gray-100 pb-4 mb-5">
                <h2 className="text-lg font-sans font-bold text-slate-900">Novo Agenciamento / Contrato de Aluguel</h2>
                <button 
                  id="close-add-lease"
                  onClick={() => setIsAddModalOpen(false)}
                  className="p-1 hover:bg-slate-100 rounded-full transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5 text-slate-400" />
                </button>
              </div>

              <form onSubmit={handleCreateContract} className="space-y-4 text-xs">
                
                {/* SELEÇÃO DO INQUILINO */}
                <div className="bg-slate-50/50 p-4 rounded-xl border border-slate-100 space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-200/50 pb-1.5 mb-1">
                    <span className="font-bold text-slate-800 text-xs uppercase tracking-wider block font-sans">1. Identificação do Inquilino</span>
                    <button
                      type="button"
                      onClick={() => setIsNewClientToggle(!isNewClientToggle)}
                      className="text-[10px] text-indigo-600 font-bold hover:underline cursor-pointer"
                    >
                      {isNewClientToggle ? 'Selecionar da Base (CRM)' : 'Cadastrar Novo Inquilino'}
                    </button>
                  </div>

                  {isNewClientToggle ? (
                    <div className="space-y-2.5">
                      <div>
                        <label className="block text-slate-700 font-bold mb-1">Nome Completo do Inquilino *</label>
                        <input
                          id="input-lease-tenant-name"
                          type="text"
                          placeholder="Ex: Carlos Heitor Ferreira"
                          className="w-full text-xs p-2.5 border border-slate-200 rounded-lg bg-white"
                          value={simpleClientName}
                          onChange={(e) => setSimpleClientName(e.target.value)}
                          required
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-slate-700 font-bold mb-1">Telefone Celular *</label>
                          <input
                            id="input-lease-tenant-phone"
                            type="text"
                            placeholder="Ex: (11) 98722-1144"
                            className="w-full text-xs p-2.5 border border-slate-200 rounded-lg bg-white"
                            value={simpleClientPhone}
                            onChange={(e) => setSimpleClientPhone(e.target.value)}
                            required
                          />
                        </div>
                        <div>
                          <label className="block text-slate-700 font-bold mb-1">E-mail</label>
                          <input
                            id="input-lease-tenant-email"
                            type="email"
                            placeholder="Ex: carlos@exemplo.com"
                            className="w-full text-xs p-2.5 border border-slate-200 rounded-lg bg-white"
                            value={simpleClientEmail}
                            onChange={(e) => setSimpleClientEmail(e.target.value)}
                          />
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <label className="block text-slate-700 font-bold mb-1">Inquilino Cadastrado *</label>
                      <select
                        id="select-lease-client"
                        className="w-full text-xs p-2.5 border border-slate-200 bg-white rounded-lg"
                        value={newContractForm.clientId}
                        onChange={(e) => setNewContractForm({ ...newContractForm, clientId: e.target.value })}
                        required
                      >
                        <option value="">-- Selecione o cliente no CRM --</option>
                        {clients.map(c => (
                          <option key={c.id} value={c.id}>{c.name} ({c.role} - {c.phone})</option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>

                {/* IMÓVEL E PREÇOS */}
                <div className="bg-slate-50/50 p-4 rounded-xl border border-slate-100 space-y-3">
                  <span className="font-bold text-slate-800 text-xs uppercase tracking-wider block border-b border-slate-200/50 pb-1.5 font-sans">2. Imóvel & Parâmetros do Contrato</span>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-slate-700 font-bold mb-1">Código do Imóvel para Locação *</label>
                      <select
                        id="select-lease-property"
                        className="w-full text-xs p-2.5 border border-slate-200 bg-white rounded-lg"
                        value={newContractForm.propertyId}
                        onChange={(e) => handlePropertyChange(e.target.value)}
                        required
                      >
                        <option value="">-- Selecione o imóvel --</option>
                        {rentalProperties.map(p => (
                          <option key={p.id} value={p.id}>[{p.code}] {p.title} ({p.neighborhood})</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-slate-700 font-bold mb-1">Valor do Aluguel de Tabela / Mensal (R$) *</label>
                      <input
                        id="input-lease-rent-price"
                        type="number"
                        placeholder="Ex: 3500"
                        className="w-full text-xs p-2.5 border border-slate-200 rounded-lg bg-white font-semibold text-slate-800"
                        value={newContractForm.monthlyRent || ''}
                        onChange={(e) => setNewContractForm({ ...newContractForm, monthlyRent: Number(e.target.value) })}
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-slate-700 font-bold mb-2">
                        Quant. de Parcelas *
                      </label>
                      <input
                        id="input-lease-installments"
                        type="number"
                        min="1"
                        max="60"
                        placeholder="Ex: 12"
                        className="w-full text-xs p-2.5 border border-slate-200 rounded-lg bg-white font-bold text-indigo-700"
                        value={newContractForm.installmentsCount}
                        onChange={(e) => setNewContractForm({ ...newContractForm, installmentsCount: Number(e.target.value) })}
                        required
                      />
                      <span className="text-[10px] text-indigo-500 font-semibold mt-1 block">Serão emitidos {newContractForm.installmentsCount} carnês</span>
                    </div>

                    <div>
                      <label className="block text-slate-700 font-bold mb-2">Dia de Vencimento *</label>
                      <input
                        id="input-lease-duedate"
                        type="number"
                        min="1"
                        max="31"
                        placeholder="De 1 a 31"
                        className="w-full text-xs p-2.5 border border-slate-200 rounded-lg bg-white font-bold text-slate-700"
                        value={newContractForm.dueDay}
                        onChange={(e) => setNewContractForm({ ...newContractForm, dueDay: Number(e.target.value) })}
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-slate-700 font-bold mb-2">Início do Contrato *</label>
                      <input
                        id="input-lease-startdate"
                        type="date"
                        className="w-full text-xs p-2.5 border border-slate-200 rounded-lg bg-white"
                        value={newContractForm.startDate}
                        onChange={(e) => setNewContractForm({ ...newContractForm, startDate: e.target.value })}
                        required
                      />
                    </div>
                  </div>
                </div>

                {/* DIVISÃO FAMILIAR */}
                <div className="bg-indigo-50/40 p-4 rounded-xl border border-indigo-100/50 space-y-3">
                  <span className="font-bold text-indigo-950 text-xs uppercase tracking-wider block border-b border-indigo-200/40 pb-1.5 font-sans">3. Empresa Credora & Faturamento Familiar</span>
                  
                  <div>
                    <label className="block text-indigo-950 font-bold mb-1">Empresa Emitente / Recebedora *</label>
                    <select
                      id="select-lease-company"
                      className="w-full text-xs p-2.5 border border-indigo-200 bg-white rounded-lg text-indigo-900 font-bold"
                      value={newContractForm.companyName}
                      onChange={(e) => setNewContractForm({ ...newContractForm, companyName: e.target.value })}
                      required
                    >
                      <option value="Wagner Moro Negócios Imobiliários">Wagner Moro Negócios Imobiliários</option>
                      <option value="WM Incorporações & Empreendimentos">WM Incorporações & Empreendimentos</option>
                      <option value="Moro Administradora de Locações">Moro Administradora de Locações</option>
                      <option value="ImobiGest PRO Soluções">ImobiGest PRO Soluções</option>
                    </select>
                    <p className="text-[10px] text-indigo-400 mt-1">
                      As parcelas de aluguel geradas serão destinadas ao caixa da empresa selecionada acima.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-indigo-950 font-bold mb-1">Repasse ao Proprietário (%)</label>
                      <input
                        id="input-lease-family-net"
                        type="number"
                        min="0"
                        max="100"
                        placeholder="Ex: 90"
                        className="w-full text-xs p-2.5 border border-indigo-200 rounded-lg bg-white text-indigo-900 font-bold"
                        value={newContractForm.familyNetPercent}
                        onChange={(e) => setNewContractForm({ ...newContractForm, familyNetPercent: Number(e.target.value) })}
                      />
                    </div>

                    <div>
                      <label className="block text-indigo-950 font-bold mb-1">Nome Líquido p/ Recebimento</label>
                      <input
                        id="input-lease-family-owner"
                        type="text"
                        placeholder="Ex: Sílvia Moro (Mãe)"
                        className="w-full text-xs p-2.5 border border-indigo-200 rounded-lg bg-white text-indigo-900 font-semibold"
                        value={newContractForm.familyMemberOwner}
                        onChange={(e) => setNewContractForm({ ...newContractForm, familyMemberOwner: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="text-[11px] text-indigo-805 text-indigo-900 font-semibold flex items-center justify-between">
                    <span>Faturamento Mensal Estimado Moro PRO:</span>
                    <span className="bg-emerald-100/70 border border-emerald-200 text-[#166534] px-2 py-0.5 rounded text-xs font-bold font-mono">
                      {formatCurrency((newContractForm.monthlyRent * (100 - newContractForm.familyNetPercent)) / 100)} ({100 - newContractForm.familyNetPercent}%)
                    </span>
                  </div>
                </div>

                {/* OBSERVACAO */}
                <div>
                  <label className="block text-slate-700 font-bold mb-1">Observações Internas / Cláusulas Específicas</label>
                  <textarea
                    id="textarea-lease-notes"
                    rows={2}
                    placeholder="Ex: O primeiro mês conterá o adiantamento proporcional da vistoria de fotos..."
                    className="w-full text-xs p-2.5 border border-slate-200 rounded-lg"
                    value={newContractForm.notes}
                    onChange={(e) => setNewContractForm({ ...newContractForm, notes: e.target.value })}
                  />
                </div>

                {/* COMPROVANTE DO CONTRATO FISICO */}
                <div className="bg-slate-50/50 p-4 rounded-xl border border-slate-100 space-y-2">
                  <span className="font-bold text-slate-800 text-[11px] uppercase tracking-wider block font-sans">
                    4. Documento do Contrato Físico / Digital
                  </span>
                  
                  {newContractForm.contractFileName ? (
                    <div className="flex items-center justify-between bg-emerald-50 border border-emerald-100 p-2.5 rounded-lg text-emerald-800">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <Paperclip className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                        <span className="font-mono text-[11px] font-bold truncate">
                          {newContractForm.contractFileName}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setNewContractForm(prev => ({ ...prev, contractFileUrl: undefined, contractFileName: undefined }))}
                        className="text-xs text-rose-600 hover:font-bold font-semibold px-2 cursor-pointer"
                      >
                        Remover
                      </button>
                    </div>
                  ) : (
                    <div className="relative border border-dashed border-slate-200 hover:border-indigo-400 rounded-lg p-4 bg-white transition-colors text-center cursor-pointer">
                      <input
                        type="file"
                        id="form-upload-contract"
                        className="hidden"
                        accept="image/*,application/pdf"
                        onChange={handleContractFileChange}
                      />
                      <label
                        htmlFor="form-upload-contract"
                        className="cursor-pointer flex flex-col items-center justify-center gap-1"
                      >
                        <Upload className="w-5 h-5 text-indigo-500 mb-0.5" />
                        <span className="text-slate-800 font-bold">Anexar Cópia do Contrato</span>
                        <span className="text-[10px] text-slate-400">PDF, JPG, PNG ou formato de imagem</span>
                      </label>
                    </div>
                  )}
                </div>

                {/* BOTAO */}
                <div className="flex justify-end gap-2 border-t border-gray-100 pt-4">
                  <button
                    id="btn-cancel-add-lease"
                    type="button"
                    onClick={() => setIsAddModalOpen(false)}
                    className="px-4 py-2 border border-slate-200 text-slate-700 font-semibold rounded-lg hover:bg-slate-50 cursor-pointer"
                  >
                    Voltar
                  </button>
                  <button
                    id="btn-submit-add-lease"
                    type="submit"
                    className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-lg hover:shadow-md transition-all cursor-pointer shadow-sm flex items-center gap-1.5"
                  >
                    <Check className="w-4 h-4" /> Ativar Contrato & Emitir Parcelas
                  </button>
                </div>

              </form>
            </div>
          </div>
        </div>
      )}

      {/* MODAL DE VISUALIZAÇÃO DE COMPROVANTE */}
      {viewingReceipt && (
        <div id="viewing-receipt-modal" className="fixed inset-0 bg-slate-900/75 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl border border-slate-150 flex flex-col max-h-[85vh]">
            {/* Header */}
            <div className="p-4 bg-slate-50 border-b border-slate-150 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-[#6366F1]" />
                <div>
                  <h3 className="font-sans font-bold text-slate-900 text-xs sm:text-sm">Comprovante de Pagamento</h3>
                  <p className="text-[10px] text-slate-500 font-mono truncate max-w-[200px] sm:max-w-md">
                    {viewingReceipt.receiptName || 'comprovante.png'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setViewingReceipt(null)}
                className="p-1.5 hover:bg-slate-200 rounded-full transition-colors cursor-pointer"
              >
                <X className="w-5 h-5 text-slate-400 hover:text-slate-700" />
              </button>
            </div>

            {/* Viewport */}
            <div className="p-4 sm:p-6 bg-slate-100 flex-1 overflow-auto flex items-center justify-center">
              {viewingReceipt.receiptUrl?.startsWith('data:image/') || viewingReceipt.receiptUrl?.match(/\.(png|jpe?g|gif|webp)$/i) || !viewingReceipt.receiptUrl?.startsWith('data:application/pdf') ? (
                <img
                  src={viewingReceipt.receiptUrl}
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
                Atrelado à parcela de {formatCurrency(viewingReceipt.amount)} • Inquilino: {viewingReceipt.entityName}
              </span>
              <div className="flex gap-2 justify-center sm:justify-end">
                {viewingReceipt.receiptUrl && (
                  <a
                    href={viewingReceipt.receiptUrl}
                    download={viewingReceipt.receiptName || 'comprovante-aluguel.png'}
                    className="px-4 py-2 bg-[#6366F1] hover:bg-[#4F46E5] text-white font-bold rounded-lg transition-colors cursor-pointer flex items-center gap-1 shadow-sm text-xs"
                  >
                    Baixar Arquivo
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setViewingReceipt(null)}
                  className="px-4 py-2 border border-slate-200 text-slate-700 hover:bg-slate-100 rounded-lg cursor-pointer text-xs"
                >
                  Fechar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL DE VISUALIZAÇÃO DO CONTRATO ASSINADO */}
      {viewingContractFile && (
        <div id="viewing-contract-modal" className="fixed inset-0 bg-slate-900/75 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl border border-slate-150 flex flex-col max-h-[85vh]">
            {/* Header */}
            <div className="p-4 bg-slate-50 border-b border-slate-150 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-[#6366F1]" />
                <div>
                  <h3 className="font-sans font-bold text-slate-900 text-xs sm:text-sm">Documento do Contrato de Locação</h3>
                  <p className="text-[10px] text-slate-500 font-mono truncate max-w-[200px] sm:max-w-md">
                    {viewingContractFile.contractFileName || 'contrato.pdf'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setViewingContractFile(null)}
                className="p-1.5 hover:bg-slate-200 rounded-full transition-colors cursor-pointer"
              >
                <X className="w-5 h-5 text-slate-400 hover:text-slate-700" />
              </button>
            </div>

            {/* Viewport */}
            <div className="p-4 sm:p-6 bg-slate-100 flex-1 overflow-auto flex items-center justify-center">
              {viewingContractFile.contractFileUrl?.startsWith('data:image/') || viewingContractFile.contractFileUrl?.match(/\.(png|jpe?g|gif|webp)$/i) || !viewingContractFile.contractFileUrl?.startsWith('data:application/pdf') ? (
                <img
                  src={viewingContractFile.contractFileUrl}
                  alt="Documento do Contrato"
                  className="max-w-full max-h-[50vh] object-contain rounded border border-slate-200 shadow-sm"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="text-center p-6 bg-white rounded-xl border border-dashed border-slate-300 max-w-sm">
                  <FileText className="w-12 h-12 text-slate-400 mx-auto mb-2" />
                  <p className="text-xs font-bold text-slate-700">Documento PDF Anexado</p>
                  <p className="text-[11px] text-slate-500 mt-1">Este contrato foi gravado em formato PDF do seu dispositivo.</p>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="p-4 bg-slate-50 border-t border-slate-150 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs">
              <span className="text-[10px] text-slate-500 font-mono text-center sm:text-left">
                Código Imóvel: {viewingContractFile.propertyCode} • Inquilino: {viewingContractFile.tenantName}
              </span>
              <div className="flex gap-2 justify-center sm:justify-end">
                {viewingContractFile.contractFileUrl && (
                  <a
                    href={viewingContractFile.contractFileUrl}
                    download={viewingContractFile.contractFileName || 'contrato-locacao.pdf'}
                    className="px-4 py-2 bg-[#6366F1] hover:bg-[#4F46E5] text-white font-bold rounded-lg transition-colors cursor-pointer flex items-center gap-1 shadow-sm text-xs"
                  >
                    Baixar Arquivo
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setViewingContractFile(null)}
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
