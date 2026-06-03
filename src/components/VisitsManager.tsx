/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Calendar, Clock, Plus, Trash2, Check, X, 
  MapPin, User, FileText, AlertCircle
} from 'lucide-react';
import { Visit, Property, Client } from '../types';

interface VisitsManagerProps {
  visits: Visit[];
  properties: Property[];
  clients: Client[];
  onAddVisit: (visit: Visit) => void;
  onUpdateVisit: (id: string, updated: Partial<Visit>) => void;
  onDeleteVisit: (id: string) => void;
  isAddModalOpen: boolean;
  onCloseAddModal: () => void;
  onOpenAddModal: () => void;
}

export const VisitsManager: React.FC<VisitsManagerProps> = ({
  visits,
  properties,
  clients,
  onAddVisit,
  onUpdateVisit,
  onDeleteVisit,
  isAddModalOpen,
  onCloseAddModal,
  onOpenAddModal,
}) => {
  const [newVisit, setNewVisit] = useState({
    propertyId: '',
    clientId: '',
    date: new Date().toISOString().split('T')[0],
    time: '14:00',
    notes: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newVisit.propertyId || !newVisit.clientId) {
      alert('Favor selecionar o imóvel e o cliente de destino.');
      return;
    }

    const matchedProp = properties.find(p => p.id === newVisit.propertyId);
    const matchedClient = clients.find(c => c.id === newVisit.clientId);

    if (!matchedProp || !matchedClient) return;

    const created: Visit = {
      id: `visit-${Date.now()}`,
      propertyId: matchedProp.id,
      propertyCode: matchedProp.code,
      clientId: matchedClient.id,
      clientName: matchedClient.name,
      date: newVisit.date,
      time: newVisit.time,
      notes: newVisit.notes,
      status: 'Agendada'
    };

    onAddVisit(created);
    onCloseAddModal();
    setNewVisit({
      propertyId: '',
      clientId: '',
      date: new Date().toISOString().split('T')[0],
      time: '14:00',
      notes: ''
    });
  };

  return (
    <div className="space-y-6 animate-fade-in font-sans">
      {/* Cabeçalho */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-gray-100 pb-5">
        <div>
          <h1 id="visits-title" className="text-2xl font-bold text-gray-900 tracking-tight">
            Agenda de Visitas
          </h1>
          <p className="text-xs text-gray-500 mt-1">
            Controle de compromissos com compradores. Planeje visitas físicas com segurança e colete feedbacks qualificados para o proprietário.
          </p>
        </div>

        <button
          id="btn-add-visit-top"
          onClick={onOpenAddModal}
          className="flex items-center justify-center gap-1.5 px-4 py-2.5 bg-[#6366F1] hover:bg-[#4F46E5] text-white font-semibold text-xs rounded-lg hover:shadow-md transition-all active:scale-95 cursor-pointer shadow-sm"
        >
          <Plus className="w-4 h-4" /> Agendar Nova Visita
        </button>
      </div>

      {/* Listagem de Visitas */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {visits.length === 0 ? (
          <div className="lg:col-span-3 text-center py-16 bg-gray-50 border border-dashed rounded-2xl border-gray-200">
            <Calendar className="w-8 h-8 text-gray-300 mx-auto mb-2" />
            <p className="text-sm font-semibold text-gray-500">Nenhuma visita agendada na base de dados</p>
            <p className="text-xs text-gray-400">Clique na ação acima para marcar uma visita de comprador.</p>
          </div>
        ) : (
          visits.map((visit) => {
            const propDetails = properties.find(p => p.id === visit.propertyId);
            return (
              <div 
                key={visit.id}
                id={`visit-card-${visit.id}`}
                className="bg-white rounded-2xl border border-gray-150 p-5 shadow-xs flex flex-col justify-between hover:shadow-sm hover:border-emerald-500/50 transition-all duration-300 space-y-4"
              >
                <div className="space-y-3">
                  {/* Status, Data & Hora */}
                  <div className="flex items-center justify-between border-b border-gray-50 pb-2.5">
                    <div className="flex items-center gap-1 text-slate-800 font-mono text-[10.5px]">
                      <Calendar className="w-3.5 h-3.5 text-emerald-600" />
                      <span className="font-bold">{visit.date.split('-').reverse().join('/')}</span>
                      <span className="text-gray-350 mx-1">|</span>
                      <Clock className="w-3.5 h-3.5 text-emerald-600" />
                      <span className="font-bold">{visit.time}</span>
                    </div>

                    <span className={`text-[8.5px] font-bold px-2 py-0.5 rounded uppercase ${
                      visit.status === 'Agendada' ? 'bg-amber-50 text-amber-800 animate-pulse' :
                      visit.status === 'Realizada' ? 'bg-emerald-50 text-emerald-800' :
                      'bg-slate-100 text-slate-600'
                    }`}>
                      {visit.status}
                    </span>
                  </div>

                  {/* Informações de Imóvel e Comprador */}
                  <div className="space-y-2 text-xs">
                    <p className="text-slate-800 font-bold flex items-center gap-1">
                      <User className="w-3.5 h-3.5 text-gray-400" /> Lead: {visit.clientName}
                    </p>

                    {propDetails && (
                      <div className="p-2.5 bg-gray-50 rounded border border-gray-100 space-y-1">
                        <p className="font-bold text-[11px] text-slate-700 truncate">{propDetails.title}</p>
                        <p className="text-[10px] text-gray-400 flex items-center gap-0.5 truncate">
                          <MapPin className="w-3 h-3 text-slate-400" /> {propDetails.neighborhood}, {propDetails.city} • <span className="font-mono text-emerald-700">{visit.propertyCode}</span>
                        </p>
                      </div>
                    )}

                    {visit.notes && (
                      <p className="text-[11px] text-gray-400 italic bg-gray-50/50 p-2 rounded">
                        <strong>Obs:</strong> "{visit.notes}"
                      </p>
                    )}
                  </div>
                </div>

                {/* Footer de Controles */}
                <div className="border-t border-gray-100 pt-3 flex items-center justify-between">
                  <div className="flex gap-1">
                    {visit.status === 'Agendada' && (
                      <>
                        <button
                          id={`visit-done-${visit.id}`}
                          onClick={() => onUpdateVisit(visit.id, { status: 'Realizada' })}
                          className="flex items-center gap-0.5 px-2 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-[10px] font-bold rounded"
                        >
                          <Check className="w-3 h-3" /> Realizada
                        </button>
                        <button
                          id={`visit-cancel-${visit.id}`}
                          onClick={() => onUpdateVisit(visit.id, { status: 'Cancelada' })}
                          className="flex items-center gap-0.5 px-2 py-1 bg-slate-50 hover:bg-slate-100 text-slate-600 text-[10px] font-bold rounded"
                        >
                          <X className="w-3 h-3" /> Cancelar
                        </button>
                      </>
                    )}
                  </div>

                  <button
                    id={`visit-delete-${visit.id}`}
                    onClick={() => {
                      if (confirm('Tem certeza que deseja apagar permanente o agendamento?')) {
                        onDeleteVisit(visit.id);
                      }
                    }}
                    className="p-1 text-gray-300 hover:text-rose-600 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Modal Agendar Visita */}
      {isAddModalOpen && (
        <div id="add-visit-modal" className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-gray-100 w-full max-w-sm shadow-2xl animate-scale-up">
            <div className="p-6">
              <div className="flex items-center justify-between border-b border-gray-100 pb-4 mb-5">
                <h2 className="text-base font-bold text-gray-900">Novo Agendamento de Visita</h2>
                <button 
                  id="close-add-visit"
                  onClick={onCloseAddModal}
                  className="p-1 hover:bg-gray-100 rounded-full transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5 text-gray-400" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4 text-xs">
                <div>
                  <label className="block text-gray-600 font-bold mb-1">Selecione o Imóvel Agenciado *</label>
                  <select
                    id="select-visit-property"
                    className="w-full text-xs p-2.5 border border-gray-200 rounded-lg bg-white focus:outline-none"
                    value={newVisit.propertyId}
                    onChange={(e) => setNewVisit({ ...newVisit, propertyId: e.target.value })}
                    required
                  >
                    <option value="">Selecione o imóvel</option>
                    {properties.map(p => (
                      <option key={p.id} value={p.id}>[{p.code}] - {p.title}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-gray-600 font-bold mb-1">Selecione o Comprador interessado *</label>
                  <select
                    id="select-visit-client"
                    className="w-full text-xs p-2.5 border border-gray-200 rounded-lg bg-white focus:outline-none"
                    value={newVisit.clientId}
                    onChange={(e) => setNewVisit({ ...newVisit, clientId: e.target.value })}
                    required
                  >
                    <option value="">Selecione o cliente</option>
                    {clients.map(c => (
                      <option key={c.id} value={c.id}>{c.name} ({c.role})</option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-gray-600 font-bold mb-1">Data da Visita *</label>
                    <input
                      id="input-visit-date"
                      type="date"
                      className="w-full text-xs p-2.5 border border-gray-200 rounded-lg focus:outline-none"
                      value={newVisit.date}
                      onChange={(e) => setNewVisit({ ...newVisit, date: e.target.value })}
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-gray-600 font-bold mb-1">Horário *</label>
                    <input
                      id="input-visit-time"
                      type="time"
                      className="w-full text-xs p-2.5 border border-gray-200 rounded-lg focus:outline-none"
                      value={newVisit.time}
                      onChange={(e) => setNewVisit({ ...newVisit, time: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-gray-600 font-bold mb-1">Observações Internas (Chaves, Portão, etc.)</label>
                  <textarea
                    id="textarea-visit-notes"
                    rows={2.5}
                    placeholder="Chaves estão autorizadas com o zelador Sr. Francisco..."
                    className="w-full text-xs p-2.5 border border-gray-200 rounded-lg focus:outline-none"
                    value={newVisit.notes}
                    onChange={(e) => setNewVisit({ ...newVisit, notes: e.target.value })}
                  />
                </div>

                <div className="flex justify-end gap-2 border-t border-gray-100 pt-4">
                  <button
                    id="btn-cancel-visit"
                    type="button"
                    onClick={onCloseAddModal}
                    className="px-4 py-2 border border-slate-200 text-slate-700 font-semibold rounded-lg hover:bg-slate-50 cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    id="btn-submit-visit"
                    type="submit"
                    className="px-4 py-2 bg-[#6366F1] hover:bg-[#4F46E5] text-white font-semibold rounded-lg hover:shadow-md transition-all cursor-pointer shadow-sm"
                  >
                    Marcar na Agenda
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
