/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  Plus, Search, Edit2, Trash2, Home, MapPin, 
  BedDouble, Bath, Square, DollarSign, Phone, User, Users, X
} from 'lucide-react';
import { Property, Client } from '../types';

interface PropertiesManagerProps {
  properties: Property[];
  clients: Client[];
  onAddProperty: (property: Property) => void;
  onUpdateProperty: (id: string, updated: Partial<Property>) => void;
  onDeleteProperty: (id: string) => void;
  isAddModalOpen: boolean;
  onCloseAddModal: () => void;
  onOpenAddModal: () => void;
}

export const PropertiesManager: React.FC<PropertiesManagerProps> = ({
  properties,
  clients,
  onAddProperty,
  onUpdateProperty,
  onDeleteProperty,
  isAddModalOpen,
  onCloseAddModal,
  onOpenAddModal
}) => {
  // Estados de Filtro
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('Todos');
  const [purposeFilter, setPurposeFilter] = useState<string>('Todos');
  const [statusFilter, setStatusFilter] = useState<string>('Todos');

  // Estados de Criação de Imóvel
  const [newProp, setNewProp] = useState<Omit<Property, 'id'>>({
    code: '',
    title: '',
    type: 'Apartamento',
    purpose: 'Aluguel',
    price: 0,
    rentPrice: 0,
    bedrooms: 2,
    bathrooms: 2,
    area: 70,
    address: '',
    neighborhood: '',
    city: '',
    description: '',
    commission: 10,
    status: 'Disponível',
    ownerName: '',
    ownerPhone: '',
    imageUrl: 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=600&q=80',
    familyMemberOwner: 'Mãe (Sílvia Moro)',
    tenantName: '',
    tenantPhone: '',
    rentDueDate: 10,
    familyNetPercent: 90
  });

  // Estado para ver detalhes / compradores compatíveis
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);

  // Filtragem dos Imóveis
  const filteredProperties = useMemo(() => {
    return properties.filter((prop) => {
      const matchSearch = 
        prop.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        prop.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
        prop.address.toLowerCase().includes(searchTerm.toLowerCase()) ||
        prop.neighborhood.toLowerCase().includes(searchTerm.toLowerCase()) ||
        prop.ownerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (prop.familyMemberOwner && prop.familyMemberOwner.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (prop.tenantName && prop.tenantName.toLowerCase().includes(searchTerm.toLowerCase()));

      const matchType = typeFilter === 'Todos' || prop.type === typeFilter;
      const matchPurpose = purposeFilter === 'Todos' || prop.purpose === purposeFilter || prop.purpose === 'Ambos';
      const matchStatus = statusFilter === 'Todos' || prop.status === statusFilter;

      return matchSearch && matchType && matchPurpose && matchStatus;
    });
  }, [properties, searchTerm, typeFilter, purposeFilter, statusFilter]);

  // Função para encontrar clientes que combinam com o imóvel (Preço/Orçamento & Tipo)
  const getMatchingClients = (prop: Property) => {
    return clients.filter(client => {
      if (client.role !== 'Comprador' && client.role !== 'Inquilino' && client.role !== 'Investidor') return false;
      
      // Checar compatibilidade de tipo de imóvel
      if (client.preferredType !== 'Qualquer' && client.preferredType !== prop.type) return false;

      // Checar compatibilidade física de valor limitante
      const propCost = prop.purpose === 'Aluguel' ? (prop.rentPrice || 0) : prop.price;
      if (client.budgetMax > 0 && propCost > client.budgetMax) return false;

      return true;
    });
  };

  // Envia formulário do novo imóvel
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProp.title || !newProp.code) {
      alert('Por favor, preencha o código e o título do imóvel.');
      return;
    }

    const created: Property = {
      ...newProp,
      id: `prop-${Date.now()}`,
      price: Number(newProp.price),
      rentPrice: newProp.rentPrice ? Number(newProp.rentPrice) : undefined,
      bedrooms: Number(newProp.bedrooms),
      bathrooms: Number(newProp.bathrooms),
      area: Number(newProp.area),
      commission: Number(newProp.commission),
      rentDueDate: newProp.rentDueDate ? Number(newProp.rentDueDate) : undefined,
      familyNetPercent: newProp.familyNetPercent ? Number(newProp.familyNetPercent) : undefined
    };

    onAddProperty(created);
    onCloseAddModal();
    // Reseta estado
    setNewProp({
      code: '',
      title: '',
      type: 'Apartamento',
      purpose: 'Aluguel',
      price: 0,
      rentPrice: 0,
      bedrooms: 2,
      bathrooms: 2,
      area: 70,
      address: '',
      neighborhood: '',
      city: '',
      description: '',
      commission: 10,
      status: 'Disponível',
      ownerName: '',
      ownerPhone: '',
      imageUrl: 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=600&q=80',
      familyMemberOwner: 'Mãe (Sílvia Moro)',
      tenantName: '',
      tenantPhone: '',
      rentDueDate: 10,
      familyNetPercent: 90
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
          <h1 id="properties-title" className="text-2xl font-sans font-bold text-gray-900 tracking-tight">
            Agenciamento de Imóveis
          </h1>
          <p className="text-xs text-gray-500 mt-1">
            Cadastre, pesquise, altere e cruze dados de imóveis com perfis de compradores ideais.
          </p>
        </div>

        <button
          id="btn-add-property-top"
          onClick={onOpenAddModal}
          className="flex items-center justify-center gap-1.5 px-4 py-2.5 bg-[#6366F1] hover:bg-[#4F46E5] text-white font-semibold text-xs rounded-lg hover:shadow-md transition-all active:scale-95 cursor-pointer shadow-sm"
        >
          <Plus className="w-4 h-4" /> Cadastrar Imóvel
        </button>
      </div>

      {/* Caixa de Buscas e Filtros Avançados */}
      <div id="properties-filters-box" className="bg-white p-4 rounded-xl border border-gray-150 flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4.5 h-4.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            id="property-search-input"
            type="text"
            placeholder="Pesquisar por Cód, título, bairro, proprietário..."
            className="w-full pl-9 pr-4 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {/* Tipo */}
        <div className="w-full md:w-40">
          <select
            id="filter-type-select"
            className="w-full text-xs py-2 px-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500 bg-white"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
          >
            <option value="Todos">Todos os Tipos</option>
            <option value="Apartamento">Apartamentos</option>
            <option value="Casa">Casas</option>
            <option value="Terreno">Terrenos</option>
            <option value="Comercial">Comerciais</option>
          </select>
        </div>

        {/* Finalidade */}
        <div className="w-full md:w-40">
          <select
            id="filter-purpose-select"
            className="w-full text-xs py-2 px-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500 bg-white"
            value={purposeFilter}
            onChange={(e) => setPurposeFilter(e.target.value)}
          >
            <option value="Todos">Finalidade (Todas)</option>
            <option value="Venda">Venda</option>
            <option value="Aluguel">Aluguel</option>
          </select>
        </div>

        {/* Status */}
        <div className="w-full md:w-40">
          <select
            id="filter-status-select"
            className="w-full text-xs py-2 px-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500 bg-white"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="Todos">Status (Todos)</option>
            <option value="Disponível">Disponível</option>
            <option value="Reservado">Reservado</option>
            <option value="Vendido">Vendido</option>
            <option value="Alugado">Alugado</option>
          </select>
        </div>
      </div>

      {/* Grid de Imóveis */}
      {filteredProperties.length === 0 ? (
        <div id="no-properties-found" className="bg-gray-50 text-center py-16 rounded-2xl border border-dashed border-gray-200 space-y-2">
          <Home className="w-8 h-8 text-gray-300 mx-auto" />
          <p className="text-sm font-semibold text-gray-500">Nenhum imóvel correspondente encontrado</p>
          <p className="text-xs text-gray-400">Tente ajustar seus termos de pesquisa ou filtros utilizados.</p>
        </div>
      ) : (
        <div id="properties-grid" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProperties.map((prop) => {
            const matchesCount = getMatchingClients(prop).length;

            return (
              <div 
                key={prop.id}
                id={`property-card-${prop.id}`}
                className="bg-white rounded-2xl border border-gray-150 overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
              >
                {/* Imagem e Badge superior */}
                <div className="relative h-44 bg-gray-100">
                  <img
                    src={prop.imageUrl}
                    alt={prop.title}
                    className="w-full h-full object-cover"
                  />
                  
                  {/* Badge de finalidade */}
                  <div className="absolute top-3 left-3 flex gap-1.5">
                    <span className="px-2 py-0.5 bg-slate-900 text-white font-semibold text-[10px] rounded uppercase tracking-wider">
                      {prop.purpose}
                    </span>
                    <span className={`px-2 py-0.5 text-white font-semibold text-[10px] rounded uppercase tracking-wider ${
                      prop.status === 'Disponível' ? 'bg-emerald-600' :
                      prop.status === 'Reservado' ? 'bg-amber-600' :
                      prop.status === 'Vendido' ? 'bg-blue-600' :
                      'bg-slate-600'
                    }`}>
                      {prop.status}
                    </span>
                  </div>

                  <div className="absolute bottom-3 right-3 bg-white/90 backdrop-blur-xs text-slate-900 font-bold text-xs p-1 px-2 rounded-sm shadow-xs font-mono">
                    {prop.code}
                  </div>
                </div>

                {/* Info Text */}
                <div className="p-4 space-y-3 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest block font-mono">
                      {prop.type}
                    </span>
                    {prop.familyMemberOwner && (
                      <span className="inline-flex items-center text-[10px] font-semibold bg-indigo-50 border border-indigo-100/60 text-indigo-700 px-2 py-0.5 rounded">
                        Família: {prop.familyMemberOwner}
                      </span>
                    )}
                  </div>
                  
                  <h3 className="font-sans font-bold text-gray-900 text-sm line-clamp-1 hover:text-emerald-700 cursor-pointer" onClick={() => setSelectedProperty(prop)}>
                    {prop.title}
                  </h3>

                  <p className="text-xs text-gray-500 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 flex-shrink-0 text-gray-400" />
                    <span className="truncate">{prop.neighborhood}, {prop.city}</span>
                  </p>

                  {/* Atributos do Imóvel */}
                  <div className="flex items-center gap-3.5 text-slate-600 text-xs py-2 border-y border-slate-100">
                    <span className="flex items-center gap-1">
                      <BedDouble className="w-3.5 h-3.5 text-gray-400" /> {prop.bedrooms} qt
                    </span>
                    <span className="flex items-center gap-1">
                      <Bath className="w-3.5 h-3.5 text-gray-400" /> {prop.bathrooms} wc
                    </span>
                    <span className="flex items-center gap-1">
                      <Square className="w-3.5 h-3.5 text-gray-400" /> {prop.area} m²
                    </span>
                  </div>

                  {/* Preços e Inquilinos */}
                  <div className="space-y-1 pt-1">
                    {prop.rentPrice ? (
                      <div className="flex items-baseline justify-between">
                        <span className="text-xs text-gray-400 font-semibold">Valor Aluguel</span>
                        <span className="text-sm font-bold text-emerald-600">{formatCurrency(prop.rentPrice)}<span className="text-[11px] font-normal text-gray-400">/mês</span></span>
                      </div>
                    ) : prop.price > 0 ? (
                      <div className="flex items-baseline justify-between">
                        <span className="text-xs text-gray-400 font-semibold">Preço Estimado</span>
                        <span className="text-sm font-bold text-slate-800">{formatCurrency(prop.price)}</span>
                      </div>
                    ) : null}

                    {prop.status === 'Alugado' && prop.tenantName ? (
                      <div className="bg-slate-50 border border-slate-100 rounded-lg p-2 mt-2 flex flex-col gap-0.5 text-[11px]">
                        <div className="flex items-center justify-between text-slate-600">
                          <span className="font-semibold text-slate-800">Inquilino: {prop.tenantName}</span>
                          {prop.rentDueDate && (
                            <span className="bg-amber-100/80 text-amber-800 text-[10px] px-1.5 py-0.2 rounded font-bold font-mono">
                              Venc: Dia {prop.rentDueDate}
                            </span>
                          )}
                        </div>
                        {prop.tenantPhone && <span className="text-slate-400 text-[10px]">📞 {prop.tenantPhone}</span>}
                        {prop.familyNetPercent && prop.rentPrice && (
                          <div className="text-[10px] text-indigo-600/90 font-medium mt-1 pt-1 border-t border-dashed border-slate-200">
                            Repasse P/ Familiar: <span className="font-bold">{formatCurrency((prop.rentPrice * prop.familyNetPercent) / 100)}</span> ({prop.familyNetPercent}%)
                          </div>
                        )}
                      </div>
                    ) : (
                      <p className="text-[10px] text-slate-400 pt-1">
                        Taxa de repasse/comissão imobiliária: <span className="font-semibold text-gray-600">{prop.commission}%</span>
                      </p>
                    )}
                  </div>
                </div>

                {/* Footer com Proprietário e Cruzamento de Dados */}
                <div className="bg-gray-50 p-3 px-4 border-t border-gray-100 flex items-center justify-between">
                  <div className="flex items-center gap-1.5 overflow-hidden">
                    <User className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
                    <div className="text-[11px] truncate">
                      <p className="text-gray-700 font-semibold truncate">{prop.ownerName || 'Familiar não especificado'}</p>
                      <p className="text-gray-400 font-mono text-[9px]">{prop.ownerPhone || 'S/ telefone'}</p>
                    </div>
                  </div>

                  {/* Matches link */}
                  <button 
                    id={`btn-match-${prop.id}`}
                    onClick={() => setSelectedProperty(prop)}
                    className={`flex items-center gap-1 text-[10px] font-bold py-1 px-2.5 rounded-full transition-all cursor-pointer ${
                      matchesCount > 0 
                        ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100' 
                        : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                    }`}
                  >
                    <Users className="w-3.5 h-3.5" />
                    {matchesCount} Compatíveis
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Detalhes do Imóvel / Cruzamento de Dados Modal */}
      {selectedProperty && (
        <div id="property-detail-modal" className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-gray-100 w-full max-w-2xl max-h-[85vh] overflow-y-auto shadow-2xl animate-scale-up">
            <div className="p-6 space-y-6">
              {/* Header */}
              <div className="flex items-start justify-between border-b border-gray-100 pb-4">
                <div>
                  <span className="text-xs font-mono uppercase bg-emerald-50 text-emerald-800 p-1 px-2 rounded-sm font-bold">
                    Código: {selectedProperty.code}
                  </span>
                  <h2 className="text-xl font-sans font-bold text-gray-900 mt-2">{selectedProperty.title}</h2>
                  <p className="text-xs text-gray-500">{selectedProperty.address}</p>
                </div>
                <button 
                  id="close-prop-modal"
                  onClick={() => setSelectedProperty(null)}
                  className="p-1 hover:bg-gray-100 rounded-full transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5 text-gray-400" />
                </button>
              </div>

              {/* Grid content */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <img
                    src={selectedProperty.imageUrl}
                    alt={selectedProperty.title}
                    className="w-full h-44 object-cover rounded-xl bg-gray-100"
                  />
                  <div className="space-y-2">
                    <p className="text-xs font-bold text-gray-700 uppercase">Informações Básicas</p>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                        <span className="text-gray-400 block font-semibold text-[10px]">TIPO</span>
                        <span className="text-slate-800 font-bold">{selectedProperty.type}</span>
                      </div>
                      <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                        <span className="text-gray-400 block font-semibold text-[10px]">FINALIDADE</span>
                        <span className="text-slate-800 font-bold">{selectedProperty.purpose}</span>
                      </div>
                      <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                        <span className="text-gray-400 block font-semibold text-[10px]">ÁREA PRIVATIVA</span>
                        <span className="text-slate-800 font-bold">{selectedProperty.area} m²</span>
                      </div>
                      <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                        <span className="text-gray-400 block font-semibold text-[10px]">TAXA DE ADM</span>
                        <span className="text-slate-800 font-bold">{selectedProperty.commission}%</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="space-y-2">
                    <p className="text-xs font-bold text-gray-700 uppercase">Propriedade Familiar & Locação</p>
                    <div className="bg-indigo-50/70 p-3.5 rounded-xl border border-indigo-100 text-xs space-y-2">
                      <p className="text-indigo-950">
                        <span className="text-[10px] text-indigo-500 font-semibold block uppercase">Proprietário Familiar</span>
                        <strong className="text-sm text-indigo-900 font-bold">{selectedProperty.familyMemberOwner || selectedProperty.ownerName}</strong>
                      </p>
                      
                      {selectedProperty.ownerPhone && (
                        <p className="text-indigo-700 font-semibold flex items-center gap-1">
                          <Phone className="w-3.5 h-3.5" /> Contato Familiar: {selectedProperty.ownerPhone}
                        </p>
                      )}

                      {selectedProperty.tenantName ? (
                        <div className="mt-2 pt-2 border-t border-indigo-200/60 space-y-1 text-slate-700">
                          <p className="text-[10px] text-indigo-500 font-semibold uppercase">Inquilino Atual (Locatário)</p>
                          <p className="font-bold text-slate-800 text-xs">{selectedProperty.tenantName}</p>
                          {selectedProperty.tenantPhone && <p className="text-slate-500">📞 {selectedProperty.tenantPhone}</p>}
                          {selectedProperty.rentDueDate && (
                            <p className="inline-block bg-amber-100 text-amber-800 text-[10.5px] font-bold px-2 py-0.5 rounded-md mt-1">
                              Vence todo Dia {selectedProperty.rentDueDate} de cada mês
                            </p>
                          )}
                          {selectedProperty.rentPrice && selectedProperty.familyNetPercent && (
                            <div className="text-[11px] text-indigo-700 font-semibold pt-1">
                              Repasse Líquido ({selectedProperty.familyNetPercent}%): <span className="font-bold text-[#4F46E5]">{formatCurrency((selectedProperty.rentPrice * selectedProperty.familyNetPercent) / 100)}</span>
                            </div>
                          )}
                        </div>
                      ) : (
                        <p className="text-[11px] text-indigo-600/85 italic pt-1">Imóvel livre para nova locação no momento.</p>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <p className="text-xs font-bold text-gray-700 uppercase">Observações da Administração</p>
                    <p className="text-xs text-gray-500 leading-relaxed max-h-24 overflow-y-auto bg-gray-50 p-3 rounded-lg border border-slate-100">
                      {selectedProperty.description || 'Nenhuma observação interna registrada.'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Automatic Matchmaking section */}
              <div className="border-t border-gray-100 pt-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-gray-800 uppercase tracking-wider flex items-center gap-2">
                    <Users className="w-4 h-4 text-emerald-600 animate-pulse" /> Cruzamento Automático: Clientes Interessados
                  </h3>
                  <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 font-bold text-[10px] rounded-full">
                    {getMatchingClients(selectedProperty).length} Clientes Compatíveis
                  </span>
                </div>

                {getMatchingClients(selectedProperty).length === 0 ? (
                  <p className="text-xs text-gray-400 italic bg-gray-50 p-3 rounded">Nenhum cliente cadastrado em nosso CRM atende os critérios de orçamento ou tipo deste imóvel no momento.</p>
                ) : (
                  <div className="space-y-2 max-h-40 overflow-y-auto">
                    {getMatchingClients(selectedProperty).map(cli => (
                      <div key={cli.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-gray-100/55 hover:bg-slate-100 transition-colors">
                        <div>
                          <p className="text-xs font-bold text-slate-800">{cli.name}</p>
                          <p className="text-[10px] text-gray-500">Orçamento Máx: <span className="font-semibold">{formatCurrency(cli.budgetMax)}</span> • Pref: {cli.preferredType}</p>
                        </div>
                        <div className="text-right">
                          <span className="inline-block px-2 py-0.5 bg-emerald-50 text-emerald-700 text-[9px] font-bold rounded uppercase">
                            {cli.role}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-2 border-t border-gray-100 pt-4">
                <button
                  id="btn-update-prop-dispo"
                  onClick={() => {
                    const nextStatus = selectedProperty.status === 'Disponível' ? 'Reservado' : 'Disponível';
                    onUpdateProperty(selectedProperty.id, { status: nextStatus });
                    setSelectedProperty(prev => prev ? { ...prev, status: nextStatus } : null);
                  }}
                  className="px-3 py-1.5 border border-slate-200 text-slate-700 text-xs font-semibold rounded-lg hover:bg-slate-50 cursor-pointer"
                >
                  Marcar como {selectedProperty.status === 'Disponível' ? 'Reservado' : 'Disponível'}
                </button>
                <button
                  id="btn-delete-prop"
                  onClick={() => {
                    if (confirm('Tem certeza que deseja remover este imóvel permanente da base de dados?')) {
                      onDeleteProperty(selectedProperty.id);
                      setSelectedProperty(null);
                    }
                  }}
                  className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold rounded-lg flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Excluir Agenciamento
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Cadastro de Imóvel Modal */}
      {isAddModalOpen && (
        <div id="add-property-form-modal" className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-gray-100 w-full max-w-xl max-h-[90vh] overflow-y-auto shadow-2xl animate-scale-up">
            <div className="p-6">
              <div className="flex items-center justify-between border-b border-gray-100 pb-4 mb-5">
                <h2 className="text-lg font-sans font-bold text-gray-900">Novo Agenciamento de Imóvel</h2>
                <button 
                  id="close-add-modal"
                  onClick={onCloseAddModal}
                  className="p-1 hover:bg-gray-100 rounded-full transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5 text-gray-400" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4 text-xs">
                {/* Código e Título */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-gray-600 font-bold mb-1">Código de Referência *</label>
                    <input
                      id="input-new-code"
                      type="text"
                      placeholder="Ex: AP0120"
                      className="w-full text-xs p-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500 text-slate-800"
                      value={newProp.code}
                      onChange={(e) => setNewProp({ ...newProp, code: e.target.value.toUpperCase() })}
                      required
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-gray-600 font-bold mb-1">Título do Imóvel *</label>
                    <input
                      id="input-new-title"
                      type="text"
                      placeholder="Ex: Apartamento Amplo Próximo ao Metrô"
                      className="w-full text-xs p-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500 text-slate-800"
                      value={newProp.title}
                      onChange={(e) => setNewProp({ ...newProp, title: e.target.value })}
                      required
                    />
                  </div>
                </div>

                {/* Tipo, Finalidade e Valores */}
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-gray-600 font-bold mb-1">Tipo</label>
                    <select
                      id="select-new-type"
                      className="w-full text-xs p-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500 bg-white text-slate-800"
                      value={newProp.type}
                      onChange={(e) => setNewProp({ ...newProp, type: e.target.value as any })}
                    >
                      <option value="Apartamento">Apartamento</option>
                      <option value="Casa">Casa</option>
                      <option value="Terreno">Terreno</option>
                      <option value="Comercial">Comercial</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-gray-600 font-bold mb-1">Finalidade</label>
                    <select
                      id="select-new-purpose"
                      className="w-full text-xs p-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500 bg-white text-slate-800"
                      value={newProp.purpose}
                      onChange={(e) => setNewProp({ ...newProp, purpose: e.target.value as any })}
                    >
                      <option value="Venda">Venda</option>
                      <option value="Aluguel">Aluguel</option>
                      <option value="Ambos">Ambos</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-gray-600 font-bold mb-1">Preço Venda (R$)</label>
                    <input
                      id="input-new-price"
                      type="number"
                      placeholder="0"
                      className="w-full text-xs p-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500 text-slate-800"
                      value={newProp.price || ''}
                      onChange={(e) => setNewProp({ ...newProp, price: Number(e.target.value) })}
                      disabled={newProp.purpose === 'Aluguel'}
                    />
                  </div>

                  <div>
                    <label className="block text-gray-600 font-bold mb-1">Preço Locação (R$)</label>
                    <input
                      id="input-new-rentprice"
                      type="number"
                      placeholder="0"
                      className="w-full text-xs p-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500 text-slate-800"
                      value={newProp.rentPrice || ''}
                      onChange={(e) => setNewProp({ ...newProp, rentPrice: Number(e.target.value) })}
                      disabled={newProp.purpose === 'Venda'}
                    />
                  </div>
                </div>

                {/* Cômodos, Área e Comissão */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-gray-600 font-bold mb-1">Dormitórios</label>
                    <input
                      id="input-new-bedrooms"
                      type="number"
                      className="w-full text-xs p-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500 text-slate-800"
                      value={newProp.bedrooms}
                      onChange={(e) => setNewProp({ ...newProp, bedrooms: Number(e.target.value) })}
                    />
                  </div>
                  <div>
                    <label className="block text-gray-600 font-bold mb-1">Banheiros</label>
                    <input
                      id="input-new-bathrooms"
                      type="number"
                      className="w-full text-xs p-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500 text-slate-800"
                      value={newProp.bathrooms}
                      onChange={(e) => setNewProp({ ...newProp, bathrooms: Number(e.target.value) })}
                    />
                  </div>
                  <div>
                    <label className="block text-gray-600 font-bold mb-1">Área Privativa (m²)</label>
                    <input
                      id="input-new-area"
                      type="number"
                      className="w-full text-xs p-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500 text-slate-800"
                      value={newProp.area}
                      onChange={(e) => setNewProp({ ...newProp, area: Number(e.target.value) })}
                    />
                  </div>
                  <div>
                    <label className="block text-gray-600 font-bold mb-1">Imob. Comissão (%)</label>
                    <input
                      id="input-new-commission"
                      type="number"
                      className="w-full text-xs p-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500 text-slate-800"
                      value={newProp.commission}
                      onChange={(e) => setNewProp({ ...newProp, commission: Number(e.target.value) })}
                    />
                  </div>
                </div>

                {/* Localização */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-1">
                    <label className="block text-gray-600 font-bold mb-1">Bairro</label>
                    <input
                      id="input-new-neighborhood"
                      type="text"
                      placeholder="Ex: Pinheiros"
                      className="w-full text-xs p-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500 text-slate-800"
                      value={newProp.neighborhood}
                      onChange={(e) => setNewProp({ ...newProp, neighborhood: e.target.value })}
                      required
                    />
                  </div>
                  <div className="sm:col-span-1">
                    <label className="block text-gray-600 font-bold mb-1">Cidade</label>
                    <input
                      id="input-new-city"
                      type="text"
                      placeholder="Ex: São Paulo"
                      className="w-full text-xs p-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500 text-slate-800"
                      value={newProp.city}
                      onChange={(e) => setNewProp({ ...newProp, city: e.target.value })}
                      required
                    />
                  </div>
                  <div className="sm:col-span-1">
                    <label className="block text-gray-600 font-bold mb-1">Foto URL (Demonstrativa)</label>
                    <input
                      id="input-new-imageurl"
                      type="text"
                      className="w-full text-xs p-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500 text-slate-800"
                      value={newProp.imageUrl}
                      onChange={(e) => setNewProp({ ...newProp, imageUrl: e.target.value })}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-gray-600 font-bold mb-1">Endereço Completo</label>
                  <input
                    id="input-new-address"
                    type="text"
                    placeholder="Ex: Rua Mateus Grou, 302 - Apt 61"
                    className="w-full text-xs p-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500 text-slate-800"
                    value={newProp.address}
                    onChange={(e) => setNewProp({ ...newProp, address: e.target.value })}
                  />
                </div>

                {/* Informações do Familiar Proprietário */}
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-3">
                  <h4 className="font-bold text-slate-800 text-xs uppercase tracking-wider mb-1">Propriedade da Família Moro</h4>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-slate-700 font-semibold mb-1">Membro Proprietário *</label>
                      <select
                        id="select-family-owner"
                        className="w-full text-xs p-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 bg-white text-slate-800 font-semibold"
                        value={newProp.familyMemberOwner || 'Mãe (Sílvia Moro)'}
                        onChange={(e) => {
                          const val = e.target.value;
                          let phone = '';
                          if (val === 'Mãe (Sílvia Moro)') phone = '(11) 98111-5511';
                          else if (val === 'Carlos Moro (Tio)') phone = '(11) 99122-3344';
                          else if (val === 'Madalena Moro (Tia)') phone = '(11) 98114-5566';
                          else phone = '(11) 99344-8855';

                          setNewProp({ 
                            ...newProp, 
                            familyMemberOwner: val,
                            ownerName: val,
                            ownerPhone: phone
                          });
                        }}
                      >
                        <option value="Mãe (Sílvia Moro)">Mãe (Sílvia Moro)</option>
                        <option value="Carlos Moro (Tio)">Carlos Moro (Tio)</option>
                        <option value="Madalena Moro (Tia)">Madalena Moro (Tia)</option>
                        <option value="Wagner Moro (Próprio)">Wagner Moro (Próprio)</option>
                        <option value="Outro Familiar">Outro Familiar</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-slate-700 font-semibold mb-1">Nome para Faturamento *</label>
                      <input
                        id="input-owner-name-alt"
                        type="text"
                        placeholder="Nome completo para repasse"
                        className="w-full text-xs p-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 bg-white text-slate-800"
                        value={newProp.ownerName || 'Sílvia Moro'}
                        onChange={(e) => setNewProp({ ...newProp, ownerName: e.target.value })}
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-slate-700 font-semibold mb-1">Telefone do Proprietário *</label>
                      <input
                        id="input-owner-phone"
                        type="text"
                        placeholder="Ex: (11) 98888-2222"
                        className="w-full text-xs p-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 bg-white text-slate-800"
                        value={newProp.ownerPhone || ''}
                        onChange={(e) => setNewProp({ ...newProp, ownerPhone: e.target.value })}
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-slate-700 font-semibold mb-1">Repasse Líquido p/ Familiar (%)</label>
                      <input
                        id="input-new-family-net"
                        type="number"
                        placeholder="Default: 90%"
                        className="w-full text-xs p-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 bg-white text-slate-800 font-semibold"
                        value={newProp.familyNetPercent || ''}
                        onChange={(e) => setNewProp({ ...newProp, familyNetPercent: Number(e.target.value) })}
                      />
                    </div>
                  </div>
                </div>

                {/* Informações da Locação / Inquilino */}
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-3">
                  <h4 className="font-bold text-slate-800 text-xs uppercase tracking-wider mb-1">Contrato de Locação Ativo (Inquilino)</h4>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="sm:col-span-1">
                      <label className="block text-slate-700 font-semibold mb-1">Nome do Inquilino</label>
                      <input
                        id="input-new-tenant-name"
                        type="text"
                        placeholder="Ex: Cláudio Ferreira"
                        className="w-full text-xs p-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 bg-white text-slate-800"
                        value={newProp.tenantName || ''}
                        onChange={(e) => {
                          const name = e.target.value;
                          setNewProp({ 
                            ...newProp, 
                            tenantName: name, 
                            status: name ? 'Alugado' : 'Disponível' 
                          });
                        }}
                      />
                    </div>

                    <div className="sm:col-span-1">
                      <label className="block text-slate-700 font-semibold mb-1">Telefone Inquilino</label>
                      <input
                        id="input-new-tenant-phone"
                        type="text"
                        placeholder="Ex: (11) 98765-4321"
                        className="w-full text-xs p-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 bg-white text-slate-800"
                        value={newProp.tenantPhone || ''}
                        onChange={(e) => setNewProp({ ...newProp, tenantPhone: e.target.value })}
                      />
                    </div>

                    <div className="sm:col-span-1">
                      <label className="block text-slate-700 font-semibold mb-1">Dia Vencimento</label>
                      <input
                        id="input-new-rent-due"
                        type="number"
                        placeholder="Ex: 10"
                        min="1"
                        max="31"
                        className="w-full text-xs p-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 bg-white text-slate-800 font-semibold"
                        value={newProp.rentDueDate || ''}
                        onChange={(e) => setNewProp({ ...newProp, rentDueDate: Number(e.target.value) })}
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-gray-600 font-bold mb-1">Observações / Descrição Interna do Agenciamento</label>
                  <textarea
                    id="textarea-new-description"
                    rows={2}
                    placeholder="Adicione detalhes comerciais relevantes, sol parcial, pontos de referência..."
                    className="w-full text-xs p-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500 text-slate-800"
                    value={newProp.description}
                    onChange={(e) => setNewProp({ ...newProp, description: e.target.value })}
                  />
                </div>

                <div className="flex justify-end gap-2 border-t border-gray-100 pt-4">
                  <button
                    id="btn-cancel-add"
                    type="button"
                    onClick={onCloseAddModal}
                    className="px-4 py-2 border border-slate-200 text-slate-700 font-semibold rounded-lg hover:bg-slate-50 cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    id="btn-submit-add-property"
                    type="submit"
                    className="px-4 py-2 bg-[#6366F1] hover:bg-[#4F46E5] text-white font-semibold rounded-lg hover:shadow-md transition-all cursor-pointer"
                  >
                    Confirmar Agenciamento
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
