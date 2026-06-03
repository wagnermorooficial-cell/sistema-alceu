/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  Plus, Search, User, Mail, Phone, Calendar, 
  MessageSquare, History, ListFilter, Eye, Edit, Trash, X, ArrowUpRight
} from 'lucide-react';
import { Client, Property, Interaction } from '../types';

interface ClientsManagerProps {
  clients: Client[];
  properties: Property[];
  onAddClient: (client: Client) => void;
  onUpdateClient: (id: string, updated: Partial<Client>) => void;
  onDeleteClient: (id: string) => void;
  isAddModalOpen: boolean;
  onCloseAddModal: () => void;
  onOpenAddModal: () => void;
}

export const ClientsManager: React.FC<ClientsManagerProps> = ({
  clients,
  properties,
  onAddClient,
  onUpdateClient,
  onDeleteClient,
  isAddModalOpen,
  onCloseAddModal,
  onOpenAddModal
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('Todos');
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);

  // Form de Novo Cliente
  const [newClient, setNewClient] = useState<Omit<Client, 'id' | 'interactionHistory'>>({
    name: '',
    email: '',
    phone: '',
    role: 'Comprador',
    status: 'Ativo',
    notes: '',
    budgetMax: 0,
    preferredType: 'Apartamento',
    preferredLocation: ''
  });

  // Evento de Interação nova
  const [newInteraction, setNewInteraction] = useState({
    type: 'Ligação' as Interaction['type'],
    description: '',
    propertyCode: ''
  });

  // Filtros
  const filteredClients = useMemo(() => {
    return clients.filter((c) => {
      const matchSearch = 
        c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.phone.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (c.notes && c.notes.toLowerCase().includes(searchTerm.toLowerCase()));

      const matchRole = roleFilter === 'Todos' || c.role === roleFilter;

      return matchSearch && matchRole;
    });
  }, [clients, searchTerm, roleFilter]);

  // Imóveis Compatíveis com o Cliente selecionado
  const matchedListings = useMemo(() => {
    if (!selectedClient) return [];
    if (selectedClient.role === 'Proprietário') return [];

    return properties.filter((prop) => {
      // Verificar se coincide com o tipo preferido
      if (selectedClient.preferredType !== 'Qualquer' && prop.type !== selectedClient.preferredType) {
        return false;
      }
      
      // Verificar orçamento máximo
      const propCost = prop.purpose === 'Aluguel' ? (prop.rentPrice || 0) : prop.price;
      if (selectedClient.budgetMax > 0 && propCost > selectedClient.budgetMax) {
        return false;
      }

      // Evita mostrar imóveis indisponíveis se for busca comercial ativa
      return prop.status === 'Disponível';
    });
  }, [selectedClient, properties]);

  // Salva Novo Cliente
  const handleCreateClient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClient.name || !newClient.email) {
      alert('Preencha o nome e e-mail do cliente.');
      return;
    }

    const created: Client = {
      ...newClient,
      id: `cli-${Date.now()}`,
      budgetMax: Number(newClient.budgetMax),
      interactionHistory: [
        {
          id: `int-${Date.now()}`,
          date: new Date().toISOString().split('T')[0],
          type: 'Mensagem',
          description: 'Inserção do cliente na base e triagem de preferências.'
        }
      ]
    };

    onAddClient(created);
    onCloseAddModal();
    // Reset
    setNewClient({
      name: '',
      email: '',
      phone: '',
      role: 'Comprador',
      status: 'Ativo',
      notes: '',
      budgetMax: 0,
      preferredType: 'Apartamento',
      preferredLocation: ''
    });
  };

  // Cadastra nova interação para o cliente selecionado
  const handleAddInteraction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClient) return;
    if (!newInteraction.description) return;

    const interaction: Interaction = {
      id: `int-${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      type: newInteraction.type,
      description: newInteraction.description,
      propertyCode: newInteraction.propertyCode ? newInteraction.propertyCode : undefined
    };

    const updatedInteractions = [interaction, ...selectedClient.interactionHistory];
    onUpdateClient(selectedClient.id, {
      interactionHistory: updatedInteractions
    });

    setSelectedClient({
      ...selectedClient,
      interactionHistory: updatedInteractions
    });

    setNewInteraction({
      type: 'Ligação',
      description: '',
      propertyCode: ''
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
          <h1 id="clients-title" className="text-2xl font-sans font-bold text-gray-900 tracking-tight">
            Gestão de Clientes CRM
          </h1>
          <p className="text-xs text-gray-500 mt-1">
            Histórico completo de visitas, preferências e engajamento comercial de proprietários e compradores.
          </p>
        </div>

        <button
          id="btn-add-client-top"
          onClick={onOpenAddModal}
          className="flex items-center justify-center gap-1.5 px-4 py-2.5 bg-[#6366F1] hover:bg-[#4F46E5] text-white font-semibold text-xs rounded-lg hover:shadow-md transition-all active:scale-95 cursor-pointer shadow-sm"
        >
          <Plus className="w-4 h-4" /> Cadastrar Lead/Cliente
        </button>
      </div>

      {/* Grid Layout Principal: Lista de Clientes à esquerda, Detalhe/CRM à direita */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Lado Esquerdo - Buscas e Listagem */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white p-4 rounded-xl border border-gray-150 space-y-3 shadow-xs">
            {/* Buscas */}
            <div className="relative">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="client-search-input"
                type="text"
                placeholder="Pesquisar por nome, contato, notas..."
                className="w-full pl-9 pr-4 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500 text-slate-850"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            {/* Grupo de Abas / Categorias rápidas */}
            <div className="flex flex-wrap items-center gap-1 pt-1.5 border-t border-gray-50">
              {['Todos', 'Comprador', 'Inquilino', 'Proprietário', 'Investidor'].map((role) => (
                <button
                  key={role}
                  id={`btn-filter-role-${role}`}
                  onClick={() => setRoleFilter(role)}
                  className={`text-[10px] font-bold px-2.5 py-1 rounded-sm transition-all focus:outline-none cursor-pointer ${
                    roleFilter === role
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {role === 'Todos' ? 'Todos' : role}
                </button>
              ))}
            </div>
          </div>

          {/* List Box */}
          <div id="clients-list-container" className="bg-white rounded-xl border border-gray-150 shadow-xs divide-y divide-gray-100 max-h-[500px] overflow-y-auto">
            {filteredClients.length === 0 ? (
              <p className="p-8 text-center text-xs text-gray-400 italic">Nenhum cliente encontrado com os filtros.</p>
            ) : (
              filteredClients.map((client) => (
                <div
                  key={client.id}
                  id={`client-list-item-${client.id}`}
                  onClick={() => {
                    setSelectedClient(client);
                    // Reseta form de interação
                    setNewInteraction({ type: 'Ligação', description: '', propertyCode: '' });
                  }}
                  className={`p-4 hover:bg-slate-50 cursor-pointer transition-colors flex items-center justify-between ${
                    selectedClient?.id === client.id ? 'bg-emerald-50/40 border-l-4 border-emerald-500' : ''
                  }`}
                >
                  <div className="space-y-1 pr-3 min-w-0">
                    <p className="text-xs font-bold text-gray-950 truncate">{client.name}</p>
                    <p className="text-[10.5px] text-gray-500 flex items-center gap-1 font-mono">{client.phone}</p>
                    {client.budgetMax > 0 && (
                      <p className="text-[10px] text-emerald-600 font-semibold">
                        Orçamento: {formatCurrency(client.budgetMax)}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col items-end gap-1 flex-shrink-0">
                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded uppercase tracking-wide ${
                      client.role === 'Comprador' ? 'bg-orange-50 text-orange-700' :
                      client.role === 'Inquilino' ? 'bg-blue-50 text-blue-700' :
                      client.role === 'Proprietário' ? 'bg-purple-50 text-purple-700' :
                      'bg-emerald-50 text-emerald-700'
                    }`}>
                      {client.role}
                    </span>

                    <span className="text-[9px] font-medium text-gray-400">
                      {client.interactionHistory.length} Interações
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Lado Direito - Detalhado do CRM / Ficha Cadastral e Interações */}
        <div className="lg:col-span-7">
          {selectedClient ? (
            <div id="client-crm-details" className="bg-white rounded-2xl border border-gray-150 shadow-xs divide-y divide-gray-100 overflow-hidden">
              {/* Header */}
              <div className="p-5 flex items-start justify-between bg-slate-50/50">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h2 id="crm-client-name" className="text-base font-sans font-bold text-gray-900">{selectedClient.name}</h2>
                    <span className="text-[9px] font-semibold px-2 py-0.5 bg-slate-900 text-white rounded font-mono uppercase tracking-widest">{selectedClient.status}</span>
                  </div>
                  <div className="text-[11px] text-gray-500 space-y-1">
                    <p className="flex items-center gap-1"><Mail className="w-3.5 h-3.5 text-gray-400" /> {selectedClient.email}</p>
                    <p className="flex items-center gap-1"><Phone className="w-3.5 h-3.5 text-gray-400" /> {selectedClient.phone}</p>
                  </div>
                </div>

                <button
                  id="btn-delete-client"
                  onClick={() => {
                    if (confirm('Tem certeza que deseja apagar os registros deste cliente definitivo?')) {
                      onDeleteClient(selectedClient.id);
                      setSelectedClient(null);
                    }
                  }}
                  className="p-1 px-2.5 bg-rose-50 hover:bg-rose-100 text-rose-700 text-[10px] font-bold rounded-lg transition-colors cursor-pointer"
                >
                  Excluir
                </button>
              </div>

              {/* Preferências comerciais de compra/locação */}
              <div className="p-5 space-y-3">
                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-widest">Critérios e Preferências</h3>
                
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div className="bg-amber-50/30 border border-amber-100/60 p-3 rounded-lg">
                    <span className="text-[10px] text-amber-800 font-bold block mb-1">ORÇAMENTO LIMITE</span>
                    <span className="text-slate-800 font-bold">
                      {selectedClient.budgetMax > 0 ? formatCurrency(selectedClient.budgetMax) : 'Indefinido'}
                    </span>
                  </div>

                  <div className="bg-slate-50 p-3 rounded-lg border border-slate-100/50">
                    <span className="text-[10px] text-gray-400 font-bold block mb-1">TIPO BUSCADO</span>
                    <span className="text-slate-800 font-bold">{selectedClient.preferredType}</span>
                  </div>

                  <div className="bg-slate-50 p-3 rounded-lg border border-slate-100/50">
                    <span className="text-[10px] text-gray-400 font-bold block mb-1">BAIRROS DE PREFERÊNCIA</span>
                    <span className="text-slate-800 font-bold truncate block">{selectedClient.preferredLocation || 'Não especulado'}</span>
                  </div>
                </div>

                {selectedClient.notes && (
                  <div className="bg-gray-50/70 p-3 rounded-lg border border-gray-100">
                    <span className="text-[10px] text-gray-400 font-bold block mb-1">NOTAS DA TRIAGEM DO OPERADOR</span>
                    <p className="text-xs text-gray-600 leading-relaxed font-sans">{selectedClient.notes}</p>
                  </div>
                )}
              </div>

              {/* Cruzador de dados de imóveis compatíveis no CRM */}
              {selectedClient.role !== 'Proprietário' && (
                <div className="p-5 space-y-3 bg-violet-50/20 border-b border-gray-100">
                  <h3 className="text-xs font-bold text-violet-800 uppercase tracking-wider flex items-center gap-1.5">
                    <ArrowUpRight className="w-4.5 h-4.5" /> Recomendações Automáticas de Imóveis: Atende Critérios
                  </h3>

                  {matchedListings.length === 0 ? (
                    <p className="text-[11px] text-gray-400 italic">Sem imóveis correspondentes para o orçamento e preferências deste comprador no estoque atual.</p>
                  ) : (
                    <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-thin">
                      {matchedListings.map(prop => (
                        <div key={prop.id} className="w-56 bg-white border border-gray-200 rounded-lg p-3 flex-shrink-0 flex flex-col justify-between shadow-xs space-y-2">
                          <div className="space-y-1">
                            <div className="flex items-center justify-between">
                              <span className="text-[9px] font-bold text-violet-700 bg-violet-50 px-1.5 rounded">{prop.code}</span>
                              <span className="text-[9px] text-gray-400">{prop.neighborhood}</span>
                            </div>
                            <h4 className="text-[11px] font-bold text-slate-800 truncate">{prop.title}</h4>
                            <p className="text-[11px] font-bold text-emerald-600">
                              {prop.purpose === 'Aluguel' ? `${formatCurrency(prop.rentPrice || 0)}/mês` : formatCurrency(prop.price)}
                            </p>
                          </div>
                          
                          <div className="text-[10px] text-slate-500 border-t border-gray-50 pt-2 flex justify-between items-center">
                            <span>{prop.area}m² • {prop.bedrooms} dorms</span>
                            <span className="bg-emerald-50 text-emerald-700 text-[8px] font-bold px-1.5 rounded uppercase">Disponível</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Registro de Atividades e Nova Interação */}
              <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* Linha do tempo de Interações passadas */}
                <div className="space-y-3">
                  <h3 className="text-xs font-bold text-slate-800 uppercase tracking-widest flex items-center gap-1"><History className="w-4 h-4 text-gray-400" /> Linha do Tempo</h3>
                  
                  <div className="space-y-3.5 max-h-56 overflow-y-auto pr-1">
                    {selectedClient.interactionHistory.map((item) => (
                      <div key={item.id} className="relative pl-5 border-l-2 border-gray-150 space-y-1">
                        <div className="absolute -left-1.5 top-1 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-white" />
                        <div className="flex items-center gap-1.5">
                          <span className="text-[10px] bg-slate-100 text-slate-700 px-1.5 rounded-sm font-semibold">{item.type}</span>
                          <span className="text-[9px] text-gray-400 font-mono font-bold">
                            {item.date.split('-').reverse().join('/')}
                          </span>
                        </div>
                        <p className="text-xs text-gray-500 leading-relaxed">{item.description}</p>
                        {item.propertyCode && (
                          <span className="inline-block text-[9px] font-mono text-emerald-700 bg-emerald-50 px-1 rounded-sm">Ref Imóvel: {item.propertyCode}</span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Registrar contato comercial rápido */}
                <div className="bg-slate-50/50 p-4 rounded-xl border border-gray-150/60 space-y-3">
                  <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Logar Atividade Comercial</h3>
                  
                  <form onSubmit={handleAddInteraction} className="space-y-3 text-xs">
                    <div>
                      <label className="block text-gray-500 font-semibold mb-1">Tipo de Contato</label>
                      <select
                        id="select-interaction-type"
                        className="w-full text-xs p-2 border border-gray-200 rounded-md focus:outline-none focus:ring-1 focus:ring-emerald-500 bg-white"
                        value={newInteraction.type}
                        onChange={(e) => setNewInteraction({ ...newInteraction, type: e.target.value as any })}
                      >
                        <option value="Ligação">Ligação Telefônica</option>
                        <option value="Visita">Visita ao Imóvel</option>
                        <option value="Reunião">Reunião Presencial / Meet</option>
                        <option value="Mensagem">Mensagem de WhatsApp</option>
                        <option value="E-mail">Envio de E-mail / Portfólio</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-gray-500 font-semibold mb-1">Cód. Imóvel Relacionado (opcional)</label>
                      <input
                        id="input-interaction-propcode"
                        type="text"
                        placeholder="Ex: AP0102"
                        className="w-full text-xs p-2 border border-gray-200 rounded-md focus:outline-none focus:ring-1 focus:ring-emerald-500 text-slate-800 bg-white"
                        value={newInteraction.propertyCode}
                        onChange={(e) => setNewInteraction({ ...newInteraction, propertyCode: e.target.value.toUpperCase() })}
                      />
                    </div>

                    <div>
                      <label className="block text-gray-500 font-semibold mb-1">Resumo do Diálogo / Ocorrência</label>
                      <textarea
                        id="textarea-interaction-desc"
                        rows={2.5}
                        placeholder="Cliente adorou as fotos..."
                        className="w-full text-xs p-2 border border-gray-200 rounded-md focus:outline-none focus:ring-1 focus:ring-emerald-500 text-slate-800 bg-white"
                        value={newInteraction.description}
                        onChange={(e) => setNewInteraction({ ...newInteraction, description: e.target.value })}
                        required
                      />
                    </div>

                    <button
                      id="btn-submit-interaction"
                      type="submit"
                      className="w-full py-2 bg-slate-900 border border-slate-950 text-white font-semibold text-xs rounded-lg hover:bg-slate-850 cursor-pointer"
                    >
                      Salvar na Linha do Tempo
                    </button>
                  </form>
                </div>
              </div>
            </div>
          ) : (
            <div id="no-client-selected" className="bg-gray-50 text-center py-20 rounded-2xl border border-dashed border-gray-200 space-y-2">
              <User className="w-8 h-8 text-gray-300 mx-auto" />
              <p className="text-sm font-semibold text-gray-500">Selecione um cliente para auditar o CRM</p>
              <p className="text-xs text-gray-400">Clique na listagem ao lado para visualizar históricos, preferências e logar novos contatos comerciais ativos.</p>
            </div>
          )}
        </div>
      </div>

      {/* Cadastrar Cliente Modal */}
      {isAddModalOpen && (
        <div id="add-client-form-modal" className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-gray-100 w-full max-w-md max-h-[90vh] overflow-y-auto shadow-2xl animate-scale-up">
            <div className="p-6">
              <div className="flex items-center justify-between border-b border-gray-100 pb-4 mb-5">
                <h2 className="text-lg font-sans font-bold text-gray-900">Novo Cadastro de Cliente</h2>
                <button 
                  id="close-add-client"
                  onClick={onCloseAddModal}
                  className="p-1 hover:bg-gray-100 rounded-full transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5 text-gray-400" />
                </button>
              </div>

              <form onSubmit={handleCreateClient} className="space-y-4 text-xs">
                <div>
                  <label className="block text-gray-600 font-bold mb-1">Nome Completo *</label>
                  <input
                    id="input-client-name"
                    type="text"
                    placeholder="Ex: Wagner Moro"
                    className="w-full text-xs p-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500 text-slate-800"
                    value={newClient.name}
                    onChange={(e) => setNewClient({ ...newClient, name: e.target.value })}
                    required
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-gray-600 font-bold mb-1">E-mail *</label>
                    <input
                      id="input-client-email"
                      type="email"
                      placeholder="Ex: wagner@exemplo.com"
                      className="w-full text-xs p-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500 text-slate-800"
                      value={newClient.email}
                      onChange={(e) => setNewClient({ ...newClient, email: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-gray-600 font-bold mb-1">Telefone / WhatsApp *</label>
                    <input
                      id="input-client-phone"
                      type="text"
                      placeholder="Ex: (11) 98888-1234"
                      className="w-full text-xs p-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500 text-slate-800"
                      value={newClient.phone}
                      onChange={(e) => setNewClient({ ...newClient, phone: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-gray-600 font-bold mb-1">Classificação CRM</label>
                    <select
                      id="select-client-role"
                      className="w-full text-xs p-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500 bg-white text-slate-800"
                      value={newClient.role}
                      onChange={(e) => setNewClient({ ...newClient, role: e.target.value as any })}
                    >
                      <option value="Comprador">Comprador</option>
                      <option value="Inquilino">Inquilino</option>
                      <option value="Proprietário">Proprietário (Locador/Vendedor)</option>
                      <option value="Investidor">Investidor Parceiro</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-gray-600 font-bold mb-1">Status Negociação</label>
                    <select
                      id="select-client-status"
                      className="w-full text-xs p-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500 bg-white text-slate-800"
                      value={newClient.status}
                      onChange={(e) => setNewClient({ ...newClient, status: e.target.value as any })}
                    >
                      <option value="Ativo">Ativo</option>
                      <option value="Negociando">Negociando Ativo</option>
                      <option value="Inativo">Inativo</option>
                    </select>
                  </div>
                </div>

                {/* Filtro específico de preferências */}
                <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 space-y-3">
                  <p className="font-semibold text-slate-800 text-[10.5px] uppercase tracking-wider border-b border-gray-200 pb-1">Triagem de Preferências</p>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-gray-500 font-semibold mb-1">Orçamento Máximo (R$)</label>
                      <input
                        id="input-client-budget"
                        type="number"
                        placeholder="Ex: 850000"
                        className="w-full text-xs p-2.5 border border-gray-200 bg-white rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500 text-slate-800"
                        value={newClient.budgetMax || ''}
                        onChange={(e) => setNewClient({ ...newClient, budgetMax: Number(e.target.value) })}
                      />
                    </div>
                    <div>
                      <label className="block text-gray-500 font-semibold mb-1">Tipo de Imóvel</label>
                      <select
                        id="select-client-pref-type"
                        className="w-full text-xs p-2.5 border border-gray-200 bg-white rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500 text-slate-800"
                        value={newClient.preferredType}
                        onChange={(e) => setNewClient({ ...newClient, preferredType: e.target.value as any })}
                      >
                        <option value="Apartamento">Apartamento</option>
                        <option value="Casa">Casa</option>
                        <option value="Terreno">Terreno</option>
                        <option value="Comercial">Comercial</option>
                        <option value="Qualquer">Qualquer Tipo</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-gray-500 font-semibold mb-1">Bairros de Interesse</label>
                    <input
                      id="input-client-pref-location"
                      type="text"
                      placeholder="Ex: Pinheiros, Vila Madalena"
                      className="w-full text-xs p-2.5 border border-gray-200 bg-white rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500 text-slate-800"
                      value={newClient.preferredLocation}
                      onChange={(e) => setNewClient({ ...newClient, preferredLocation: e.target.value })}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-gray-600 font-bold mb-1">Observações Internas</label>
                  <textarea
                    id="textarea-client-notes"
                    rows={2}
                    placeholder="Preferencialmente sol da manhã, 2 vagas de garagem demarcadas..."
                    className="w-full text-xs p-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500 text-slate-800"
                    value={newClient.notes}
                    onChange={(e) => setNewClient({ ...newClient, notes: e.target.value })}
                  />
                </div>

                <div className="flex justify-end gap-2 border-t border-gray-100 pt-4">
                  <button
                    id="btn-cancel-client"
                    type="button"
                    onClick={onCloseAddModal}
                    className="px-4 py-2 border border-slate-200 text-slate-700 font-semibold rounded-lg hover:bg-slate-50 cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    id="btn-submit-add-client"
                    type="submit"
                    className="px-4 py-2 bg-[#6366F1] hover:bg-[#4F46E5] text-white font-semibold rounded-lg hover:shadow-md transition-all cursor-pointer shadow-sm"
                  >
                    Salvar Lead Comercial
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
