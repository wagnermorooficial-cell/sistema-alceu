/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  Building, Plus, Search, Star, MessageSquare, Phone, 
  Mail, Ban, CheckCircle, Trash2, ShieldCheck, CreditCard, X
} from 'lucide-react';
import { Supplier, FinancialTransaction } from '../types';

interface SuppliersManagerProps {
  suppliers: Supplier[];
  transactions: FinancialTransaction[];
  onAddSupplier: (supplier: Supplier) => void;
  onUpdateSupplier: (id: string, updated: Partial<Supplier>) => void;
  onDeleteSupplier: (id: string) => void;
}

export const SuppliersManager: React.FC<SuppliersManagerProps> = ({
  suppliers,
  transactions,
  onAddSupplier,
  onUpdateSupplier,
  onDeleteSupplier,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [serviceFilter, setServiceFilter] = useState<'Todos' | Supplier['serviceType']>('Todos');
  const [isAddOpen, setIsAddOpen] = useState(false);

  // Form Novo Fornecedor
  const [newSup, setNewSup] = useState({
    name: '',
    serviceType: 'Fotografia' as Supplier['serviceType'],
    phone: '',
    email: '',
    cnpj: '',
    rating: 5,
  });

  // Cross-reference: Obter saldo pendente de contas a pagar para cada fornecedor
  const suppliersWithPendingBills = useMemo(() => {
    return suppliers.map(sup => {
      const correlatedBills = transactions.filter(
        tx => tx.type === 'Despesa' && 
              tx.status === 'Pendente' && 
              tx.entityName.toLowerCase().includes(sup.name.toLowerCase())
      );

      const pendingAmount = correlatedBills.reduce((acc, b) => acc + b.amount, 0);
      const pendingCount = correlatedBills.length;

      return {
        ...sup,
        pendingAmount,
        pendingCount
      };
    });
  }, [suppliers, transactions]);

  // Filtros aplicados
  const filteredSuppliers = useMemo(() => {
    return suppliersWithPendingBills.filter(sup => {
      const matchSearch = 
        sup.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        sup.cnpj.toLowerCase().includes(searchTerm.toLowerCase()) ||
        sup.email.toLowerCase().includes(searchTerm.toLowerCase());

      const matchService = serviceFilter === 'Todos' || sup.serviceType === serviceFilter;

      return matchSearch && matchService;
    });
  }, [suppliersWithPendingBills, searchTerm, serviceFilter]);

  // Enviar cadastro novo
  const handleCreateSupplier = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSup.name || !newSup.cnpj) {
      alert('Favor preencher os dados obrigatórios (*).');
      return;
    }

    const created: Supplier = {
      id: `sup-${Date.now()}`,
      name: newSup.name,
      serviceType: newSup.serviceType,
      phone: newSup.phone,
      email: newSup.email,
      cnpj: newSup.cnpj,
      rating: Number(newSup.rating),
      status: 'Ativo',
      pendingPaymentsCount: 0
    };

    onAddSupplier(created);
    setIsAddOpen(false);
    setNewSup({
      name: '',
      serviceType: 'Fotografia',
      phone: '',
      email: '',
      cnpj: '',
      rating: 5
    });
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  return (
    <div className="space-y-6 animate-fade-in font-sans">
      {/* Cabeçalho */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-gray-100 pb-5">
        <div>
          <h1 id="suppliers-title" className="text-2xl font-bold text-gray-900 tracking-tight">
            Gestão de Fornecedores Partner
          </h1>
          <p className="text-xs text-gray-500 mt-1">
            Controle e homologação de parceiros estratégicos: fotógrafos de imóveis, profissionais de reformas, cartórios e assessoria jurídica.
          </p>
        </div>

        <button
          id="btn-add-sup-top"
          onClick={() => setIsAddOpen(true)}
          className="flex items-center justify-center gap-1.5 px-4 py-2.5 bg-[#6366F1] hover:bg-[#4F46E5] text-white font-semibold text-xs rounded-lg hover:shadow-md transition-all active:scale-95 cursor-pointer shadow-sm"
        >
          <Plus className="w-4 h-4" /> Homologar Fornecedor
        </button>
      </div>

      {/* Barra de Filtros e Busca de Fornecedores */}
      <div id="suppliers-filters-box" className="bg-white p-4 rounded-xl border border-gray-150 flex flex-col md:flex-row gap-3 shadow-xs">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            id="suppliers-search-input"
            type="text"
            placeholder="Pesquisar fornecedor por nome, CNPJ, e-mail..."
            className="w-full pl-9 pr-4 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500 text-slate-800"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {/* Tipo de serviço */}
        <div className="w-full md:w-56">
          <select
            id="suppliers-service-select"
            className="w-full text-xs py-2 px-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500 bg-white"
            value={serviceFilter}
            onChange={(e) => setServiceFilter(e.target.value as any)}
          >
            <option value="Todos">Segmento de Apoio (Todos)</option>
            <option value="Fotografia">Fotografia de Imóveis</option>
            <option value="Regularização e Cartórios">Regularização e Cartórios</option>
            <option value="Reformas e Manutenção">Reformas e Manutenção</option>
            <option value="Marketing / Portais">Marketing / Portais</option>
            <option value="Assessoria Jurídica">Assessoria Jurídica</option>
          </select>
        </div>
      </div>

      {/* Grid de Fornecedores */}
      {filteredSuppliers.length === 0 ? (
        <div id="no-suppliers-found" className="bg-gray-50 text-center py-16 rounded-2xl border border-dashed border-gray-200 space-y-2">
          <Building className="w-8 h-8 text-gray-300 mx-auto" />
          <p className="text-sm font-semibold text-gray-500">Nenhum parceiro homologado encontrado</p>
          <p className="text-xs text-gray-400">Tente ajustar seus termos de pesquisa acima.</p>
        </div>
      ) : (
        <div id="suppliers-grid" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredSuppliers.map((sup) => (
            <div 
              key={sup.id}
              id={`supplier-card-${sup.id}`}
              className="bg-white border border-gray-150 rounded-2xl p-5 shadow-xs flex flex-col justify-between group hover:border-emerald-500/70 hover:shadow-xs transition-all duration-300"
            >
              {/* Info Central */}
              <div className="space-y-4">
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <span className="text-[9px] font-bold text-slate-500 bg-slate-100 p-1 px-2 rounded-sm font-mono uppercase tracking-wider">
                      {sup.serviceType}
                    </span>
                    <h3 className="font-sans font-bold text-slate-900 text-sm mt-1">{sup.name}</h3>
                  </div>

                  <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                    sup.status === 'Ativo' ? 'bg-emerald-50 text-emerald-800' : 'bg-rose-50 text-rose-800'
                  }`}>
                    {sup.status}
                  </span>
                </div>

                {/* Rating em Estrelas Amarelas */}
                <div className="flex items-center gap-1">
                  {Array.from({ length: 5 }).map((_, index) => (
                    <Star
                      key={index}
                      className={`w-3.5 h-3.5 ${
                        index < Math.floor(sup.rating) 
                          ? 'fill-amber-400 text-amber-400' 
                          : 'text-gray-200'
                      }`}
                    />
                  ))}
                  <span className="text-[11px] font-bold text-gray-400 ml-1 font-mono">{sup.rating.toFixed(1)}</span>
                </div>

                {/* Info de Contato Prático */}
                <div className="text-[11px] space-y-1 text-gray-500 border-t border-gray-50 pt-3">
                  <p className="flex items-center gap-1.5"><Phone className="w-3.5 h-3.5" /> {sup.phone}</p>
                  <p className="flex items-center gap-1.5"><Mail className="w-3.5 h-3.5" /> {sup.email}</p>
                  <p className="text-[10px] text-gray-400 font-mono mt-1 pt-1 border-t border-gray-100/50">CNPJ: {sup.cnpj}</p>
                </div>
              </div>

              {/* Balanço de Contas Pendente do Fornecedor */}
              <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between">
                <div>
                  {sup.pendingCount > 0 ? (
                    <div className="space-y-0.5">
                      <span className="text-[9px] text-amber-800 bg-amber-50 rounded-sm font-semibold p-0.5 px-1 uppercase block tracking-wider w-fit">A vencer / pagar</span>
                      <p className="text-xs font-bold text-rose-600 font-mono">{formatCurrency(sup.pendingAmount)} <span className="text-[9.5px] font-normal text-gray-400">({sup.pendingCount} títulos)</span></p>
                    </div>
                  ) : (
                    <span className="text-[10px] text-emerald-600 font-bold flex items-center gap-1">
                      <ShieldCheck className="w-4 h-4 text-emerald-500" /> Sem faturas pendentes
                    </span>
                  )}
                </div>

                {/* Ações Rápidas */}
                <div className="flex items-center gap-1 flex-shrink-0">
                  <button
                    id={`toggle-status-sup-${sup.id}`}
                    onClick={() => {
                        const nextStatus = sup.status === 'Ativo' ? 'Inativo' : 'Ativo';
                        onUpdateSupplier(sup.id, { status: nextStatus });
                    }}
                    className="p-1.5 hover:bg-slate-100 rounded text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
                    title={sup.status === 'Ativo' ? 'Desativar contrato' : 'Re-ativar contrato'}
                  >
                    <Ban className="w-3.5 h-3.5" />
                  </button>
                  <button
                    id={`delete-sup-${sup.id}`}
                    onClick={() => {
                      if (confirm(`Tem certeza que deseja descredenciar permanentemente ${sup.name}?`)) {
                        onDeleteSupplier(sup.id);
                      }
                    }}
                    className="p-1.5 hover:bg-rose-50 rounded text-gray-300 hover:text-rose-600 transition-colors cursor-pointer animate-fade-in"
                    title="Excluir parceiro"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal De Cadastro de Fornecedor */}
      {isAddOpen && (
        <div id="add-supplier-modal" className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-gray-100 w-full max-w-sm shadow-2xl animate-scale-up">
            <div className="p-6">
              <div className="flex items-center justify-between border-b border-gray-100 pb-4 mb-5">
                <h2 className="text-base font-bold text-gray-900">Homologar Novo Fornecedor Partner</h2>
                <button 
                  id="close-add-sup-modal"
                  onClick={() => setIsAddOpen(false)}
                  className="p-1 hover:bg-gray-100 rounded-full transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5 text-gray-400" />
                </button>
              </div>

              <form onSubmit={handleCreateSupplier} className="space-y-4 text-xs">
                <div>
                  <label className="block text-gray-600 font-bold mb-1">Razão Social / Nome Fantasia *</label>
                  <input
                    id="input-sup-name"
                    type="text"
                    placeholder="Ex: Studio Drone & Filmes S/C"
                    className="w-full text-xs p-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500 text-slate-800 bg-white"
                    value={newSup.name}
                    onChange={(e) => setNewSup({ ...newSup, name: e.target.value })}
                    required
                  />
                </div>

                <div>
                  <label className="block text-gray-600 font-bold mb-1">CNPJ / CPF do Prestador *</label>
                  <input
                    id="input-sup-cnpj"
                    type="text"
                    placeholder="Ex: 00.000.000/0001-00"
                    className="w-full text-xs p-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500 text-slate-800 bg-white"
                    value={newSup.cnpj}
                    onChange={(e) => setNewSup({ ...newSup, cnpj: e.target.value })}
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-gray-600 font-bold mb-1">E-mail</label>
                    <input
                      id="input-sup-email"
                      type="email"
                      placeholder="Ex: contato@parceiro.com"
                      className="w-full text-xs p-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500 text-slate-800 bg-white"
                      value={newSup.email}
                      onChange={(e) => setNewSup({ ...newSup, email: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-gray-600 font-bold mb-1">Telefone WhatsApp</label>
                    <input
                      id="input-sup-phone"
                      type="text"
                      placeholder="Ex: (11) 99999-5555"
                      className="w-full text-xs p-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500 text-slate-800 bg-white"
                      value={newSup.phone}
                      onChange={(e) => setNewSup({ ...newSup, phone: e.target.value })}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-gray-600 font-bold mb-1">Segmento de Serviço</label>
                    <select
                      id="select-sup-segment"
                      className="w-full text-xs p-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500 bg-white text-slate-800"
                      value={newSup.serviceType}
                      onChange={(e) => setNewSup({ ...newSup, serviceType: e.target.value as any })}
                    >
                      <option value="Fotografia">Fotografia de Imóveis</option>
                      <option value="Regularização e Cartórios">Regularização e Cartórios</option>
                      <option value="Reformas e Manutenção">Reformas e Manutenção</option>
                      <option value="Marketing / Portais">Marketing / Portais</option>
                      <option value="Assessoria Jurídica">Assessoria Jurídica</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-gray-600 font-bold mb-1">Nível de Avaliação Inicial</label>
                    <select
                      id="select-sup-rating"
                      className="w-full text-xs p-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500 bg-white text-slate-800"
                      value={newSup.rating}
                      onChange={(e) => setNewSup({ ...newSup, rating: Number(e.target.value) })}
                    >
                      <option value="5">Excelente (5 Estrelas)</option>
                      <option value="4">Bom (4 Estrelas)</option>
                      <option value="3">Regular (3 Estrelas)</option>
                    </select>
                  </div>
                </div>

                <div className="flex justify-end gap-2 border-t border-gray-100 pt-4">
                  <button
                    id="btn-cancel-sup"
                    type="button"
                    onClick={() => setIsAddOpen(false)}
                    className="px-4 py-2 border border-slate-200 text-slate-700 font-semibold rounded-lg hover:bg-slate-50 cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    id="btn-submit-sup"
                    type="submit"
                    className="px-4 py-2 bg-[#6366F1] hover:bg-[#4F46E5] text-white font-semibold rounded-lg hover:shadow-md transition-all cursor-pointer shadow-sm"
                  >
                    Homologar Parceiro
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
