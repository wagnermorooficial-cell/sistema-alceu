/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  Bell, Mail, Send, Eye, RefreshCw, CheckCircle, 
  Trash2, FileText, Settings, Sparkles, User, X
} from 'lucide-react';
import { EmailNotification, Client } from '../types';

interface NotificationCenterProps {
  notifications: EmailNotification[];
  clients: Client[];
  onSendNotification: (notification: EmailNotification) => void;
  onClearHistory: () => void;
}

export const NotificationCenter: React.FC<NotificationCenterProps> = ({
  notifications,
  clients,
  onSendNotification,
  onClearHistory
}) => {
  const [selectedTemplate, setSelectedTemplate] = useState<'Alerta de Contas' | 'Confirmação de Visita' | 'Envio de Proposta' | 'Boas-vindas'>('Alerta de Contas');
  const [targetClientId, setTargetClientId] = useState('');
  const [overrideName, setOverrideName] = useState('');
  const [overrideEmail, setOverrideEmail] = useState('');
  const [customDetail, setCustomDetail] = useState('');
  const [previewNotification, setPreviewNotification] = useState<EmailNotification | null>(null);

  // Templates pré-definidos para agilidade de simulação do corretor
  const templates = {
    'Alerta de Contas': {
      subject: 'Lembrete de Vencimento de Aluguel / Repasse de Mensalidade',
      body: (name: string, detail: string) => `Olá ${name},\n\nGostataríamos de lembrá-lo do vencimento referente ao seu título imobiliário com a ImobiGest previsto para os próximos dias.\n\nDetalhes de Lançamento: ${detail || 'Comissão ou taxa de repasse de agenciamento mensal'}.\n\nPara efetuar o pagamento via PIX, utilize nossa chave cadastrada no Asaas ou solicite o boleto por este canal. Evite multas de atraso.\n\nAtenciosamente,\nImobiGest Financeira S/A`
    },
    'Confirmação de Visita': {
      subject: 'Agenda Confirmada - Visita ao Imóvel Agenciado',
      body: (name: string, detail: string) => `Prezado(a) ${name},\n\nTudo bem?\nConfirmamos em nossa agenda comercial a sua visita técnica ao imóvel agenciado.\n\nDetalhes da Agenda: ${detail || 'Segunda-feira às 14:00 - Acompanhado pelo corretor de plantão'}.\n\nRecomendamos chegar com 10 minutos de antecedência. Caso necessite re-agendar, favor responder a este e-mail ou via WhatsApp direto.\n\nÓtimos negócios,\nEquipe ImobiGest PRO`
    },
    'Envio de Proposta': {
      subject: 'Proposta de Compra / Locação Recebida e em Análise',
      body: (name: string, detail: string) => `Olá ${name},\n\nRecebemos com entusiasmo a sua proposta comercial para o imóvel.\n\nDetalhes da Proposta: ${detail || 'R$ 820.000,00 à vista com sinal de 10%'}.\n\nOs proprietários e nossa assessoria jurídica já estão analisando as condições. Em até 24 horas úteis retornaremos com o parecer ou contraproposta formal.\n\nSucesso,\nGestão de Transações ImobiGest`
    },
    'Boas-vindas': {
      subject: 'Bem-vindo ao Ecossistema ImobiGest - Cadastro Ativo',
      body: (name: string, detail: string) => `Seja muito bem-vindo(a), ${name}!\n\nSeu cadastro foi devidamente homologado em nosso CRM de clientes imobiliários.\n\nA partir de agora, você conta com nossa assessoria personalizada para a compra, venda, aluguel e regularização de imóveis nas melhores regiões.\n\nNossos pilares de agenciamento: ${detail || 'Atendimento ágil, livro caixa digital, total transparência com repasses garantidos'}.\n\nAbraços,\nDiretoria de Relacionamento`
    }
  };

  // Determinar o destinatário final (seja de cliente cadastrado ou digitado manualmente)
  const recipient = useMemo(() => {
    const matched = clients.find(c => c.id === targetClientId);
    if (matched) {
      return {
        name: matched.name,
        email: matched.email
      };
    }
    return {
      name: overrideName || 'Cliente Manual',
      email: overrideEmail || 'suporte@imobigest.com.br'
    };
  }, [clients, targetClientId, overrideName, overrideEmail]);

  // Visualizador automático de corpo no painel ao vivo
  const dynamicBody = useMemo(() => {
    const templateFn = templates[selectedTemplate].body;
    return templateFn(recipient.name, customDetail);
  }, [selectedTemplate, recipient, customDetail]);

  const dynamicSubject = useMemo(() => {
    return templates[selectedTemplate].subject;
  }, [selectedTemplate]);

  // Disparar simulação oficial de e-mail por API (logada no painel)
  const handleTriggerEmail = (e: React.FormEvent) => {
    e.preventDefault();
    if (!recipient.email.includes('@')) {
      alert('Defina um e-mail válido para disparar a notificação.');
      return;
    }

    const payload: EmailNotification = {
      id: `not-${Date.now()}`,
      recipientName: recipient.name,
      recipientEmail: recipient.email,
      type: selectedTemplate,
      subject: dynamicSubject,
      body: dynamicBody,
      sentAt: new Date().toISOString(),
      status: 'Enviado'
    };

    onSendNotification(payload);
    alert(`E-mail com template "${selectedTemplate}" simulado e enviado com sucesso para ${recipient.name} (${recipient.email})!`);
    
    // Reset inputs
    setCustomDetail('');
    setTargetClientId('');
    setOverrideName('');
    setOverrideEmail('');
  };

  return (
    <div className="space-y-6 animate-fade-in font-sans">
      {/* Cabeçalho */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-gray-100 pb-5">
        <div>
          <h1 id="notifications-title" className="text-2xl font-bold text-gray-900 tracking-tight">
            Notificações por E-mail
          </h1>
          <p className="text-xs text-gray-500 mt-1">
            Plataforma de avisos informativos. Monitore alertas automáticos de vencimento, envie propostas e confirme visitas técnicas automaticamente.
          </p>
        </div>

        <button
          id="btn-clear-not-history"
          onClick={() => {
            if (confirm('Deseja limpar todo o log de e-mails enviados anteriormente para resetar a tela?')) {
              onClearHistory();
            }
          }}
          className="text-xs font-semibold px-3 py-1.5 border border-slate-200 text-slate-600 hover:bg-slate-50 rounded-lg cursor-pointer"
        >
          Limpar Log de Envios
        </button>
      </div>

      {/* Grid Layout Principal */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Painel de Disparo à esquerda */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-gray-150 p-5 space-y-4 shadow-xs">
          <h3 className="text-xs font-bold text-slate-800 uppercase tracking-widest flex items-center gap-1">
            <Sparkles className="text-emerald-500 w-4 h-4" /> Despacho de Alerta Manual
          </h3>

          <form onSubmit={handleTriggerEmail} className="space-y-3.5 text-xs">
            {/* Template */}
            <div>
              <label className="block text-gray-500 font-semibold mb-1">Selecione o Modelo de E-mail</label>
              <select
                id="select-not-template"
                className="w-full text-xs p-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500 bg-white text-slate-800"
                value={selectedTemplate}
                onChange={(e) => setSelectedTemplate(e.target.value as any)}
              >
                <option value="Alerta de Contas">Modelo 1: Alerta de Contas a Vencer</option>
                <option value="Confirmação de Visita">Modelo 2: Confirmação de Visita</option>
                <option value="Envio de Proposta">Modelo 3: Envio de Proposta Comercial</option>
                <option value="Boas-vindas">Modelo 4: Boas-vindas ao Empreendimento</option>
              </select>
            </div>

            {/* Target Client */}
            <div>
              <label className="block text-gray-500 font-semibold mb-1">Escolher Destinatário no CRM</label>
              <select
                id="select-not-client"
                className="w-full text-xs p-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500 bg-white text-slate-850"
                value={targetClientId}
                onChange={(e) => setTargetClientId(e.target.value)}
              >
                <option value="">-- Inserir novo contato manual abaixo --</option>
                {clients.map(c => (
                  <option key={c.id} value={c.id}>{c.name} ({c.email})</option>
                ))}
              </select>
            </div>

            {/* Input Manual se não selecionado */}
            {!targetClientId && (
              <div className="grid grid-cols-2 gap-2 bg-gray-50 p-3 rounded-lg border border-gray-100/50 animate-fade-in">
                <div>
                  <label className="block text-slate-700 font-bold mb-1">Nome Completo</label>
                  <input
                    id="input-not-manualname"
                    type="text"
                    placeholder="Ex: Carlos Silva"
                    className="w-full p-2 border border-gray-200 bg-white rounded focus:outline-none"
                    value={overrideName}
                    onChange={(e) => setOverrideName(e.target.value)}
                    required={!targetClientId}
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-bold mb-1">E-mail de envio</label>
                  <input
                    id="input-not-manualemail"
                    type="email"
                    placeholder="Ex: carlos@exemplo.com"
                    className="w-full p-2 border border-gray-200 bg-white rounded focus:outline-none"
                    value={overrideEmail}
                    onChange={(e) => setOverrideEmail(e.target.value)}
                    required={!targetClientId}
                  />
                </div>
              </div>
            )}

            {/* Detalhes de Contexto dinâmico */}
            <div>
              <label className="block text-gray-500 font-semibold mb-1">Ressalvas ou Detalhes Personalizados (Injetado no corpo)</label>
              <textarea
                id="textarea-not-detail"
                rows={3}
                placeholder="Ex: Vencimento em 05/06 valor de R$ 1.250,00 no boleto Caixa..."
                className="w-full p-2.5 border border-gray-200 rounded-lg focus:outline-none"
                value={customDetail}
                onChange={(e) => setCustomDetail(e.target.value)}
              />
            </div>

            <button
              id="btn-submit-send-not"
              type="submit"
              className="w-full py-2.5 bg-slate-900 border border-slate-950 text-white font-semibold text-xs rounded-lg hover:bg-slate-850 cursor-pointer flex items-center justify-center gap-1 shadow-sm"
            >
              <Send className="w-3.5 h-3.5" /> Disparar E-mail por API
            </button>
          </form>
        </div>

        {/* Simulador / Preview visual do e-mail do cliente à direita */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-gray-150 shadow-xs divide-y divide-gray-100 overflow-hidden">
          {/* Header Layout do E-mail */}
          <div className="p-4 bg-gray-50 flex items-center gap-1.5">
            <Mail className="w-4.5 h-4.5 text-gray-400" />
            <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider font-mono">Visualizador de E-mail de Destino</span>
          </div>

          <div id="email-preview-frame" className="p-5 space-y-4 font-sans bg-white">
            <div className="text-xs space-y-2 border-b border-gray-100 pb-3">
              <p><span className="text-gray-400 font-bold font-mono">ASSUNTO:</span> <span className="font-semibold text-slate-800">{dynamicSubject}</span></p>
              <p><span className="text-gray-400 font-bold font-mono">DE:</span> <span className="text-slate-600 font-medium">ImobiGest PRO &lt;notificacoes@imobigest.com.br&gt;</span></p>
              <p><span className="text-gray-400 font-bold font-mono">PARA:</span> <span className="text-slate-600 font-medium">{recipient.name} &lt;{recipient.email}&gt;</span></p>
            </div>

            <div className="text-xs text-slate-600 p-4 bg-gray-50/50 border border-gray-100 rounded-lg max-h-56 overflow-y-auto whitespace-pre-line leading-relaxed font-mono">
              {dynamicBody}
            </div>
          </div>
        </div>
      </div>

      {/* Histórico Recente de Disparos de E-mail */}
      <div className="bg-white rounded-2xl border border-gray-150 p-5 space-y-4 shadow-xs">
        <h3 className="font-sans font-bold text-gray-900 text-sm flex items-center gap-2 border-b border-gray-50 pb-2">
          <Bell className="w-4.5 h-4.5 text-emerald-600" /> Log Histórico de Disparos de Notificações
        </h3>

        {notifications.length === 0 ? (
          <p className="text-xs text-gray-400 text-center py-10 italic">Nenhum e-mail disparado pelo servidor nesta sessão.</p>
        ) : (
          <div className="space-y-3.5">
            {notifications.slice().sort((a,b) => b.sentAt.localeCompare(a.sentAt)).map(not => (
              <div 
                key={not.id}
                id={`notification-log-item-${not.id}`}
                className="flex items-start justify-between p-3.5 bg-slate-50 rounded-xl border border-slate-100 hover:bg-slate-100/50 transition-colors cursor-pointer"
                onClick={() => setPreviewNotification(not)}
              >
                <div className="space-y-1 pr-4 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold text-slate-600 bg-slate-200 px-1.5 rounded uppercase">
                      {not.type}
                    </span>
                    <p className="text-xs font-bold text-slate-900 truncate">{not.subject}</p>
                  </div>
                  <p className="text-[10px] text-gray-400 truncate">
                    Para: <span className="font-semibold text-gray-700">{not.recipientName}</span> ({not.recipientEmail})
                  </p>
                </div>
                <div className="text-right flex-shrink-0">
                  <span className="text-[9px] font-bold font-mono text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                    ENVIADO POR API
                  </span>
                  <p className="text-[9px] text-gray-400 font-mono mt-1">
                    {new Date(not.sentAt).toLocaleTimeString('pt-BR')} do dia {new Date(not.sentAt).toLocaleDateString('pt-BR')}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal para ver e-mail enviado anteriormente */}
      {previewNotification && (
        <div id="view-sent-email-modal" className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-gray-100 w-full max-w-md shadow-2xl animate-scale-up font-sans">
            <div className="p-6">
              <div className="flex items-center justify-between border-b border-gray-100 pb-4 mb-4">
                <h2 className="text-sm font-bold text-gray-900 uppercase tracking-wider">Histórico de Alerta Enviado</h2>
                <button 
                  id="close-preview-not"
                  onClick={() => setPreviewNotification(null)}
                  className="p-1 hover:bg-gray-100 rounded-full transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5 text-gray-400" />
                </button>
              </div>

              <div className="space-y-3.5 text-xs">
                <div className="space-y-1.5 bg-gray-50 p-3 rounded">
                  <p><span className="text-gray-400 font-bold">ASSUNTO:</span> <span className="font-bold text-slate-800">{previewNotification.subject}</span></p>
                  <p><span className="text-gray-400 font-bold">DESTINATÁRIO:</span> <span className="font-semibold text-slate-800">{previewNotification.recipientName}</span> ({previewNotification.recipientEmail})</p>
                  <p><span className="text-gray-400 font-bold">ENVIADO EM:</span> <span className="font-mono text-slate-600">{new Date(previewNotification.sentAt).toLocaleString('pt-BR')}</span></p>
                </div>

                <div className="p-3 bg-slate-100/50 rounded-lg border border-slate-200/40 text-slate-600 max-h-48 overflow-y-auto whitespace-pre-line leading-relaxed font-mono">
                  {previewNotification.body}
                </div>
              </div>

              <div className="flex justify-end border-t border-gray-100 pt-3.5 mt-4">
                <button
                  id="btn-close-not-preview"
                  onClick={() => setPreviewNotification(null)}
                  className="px-4 py-1.5 bg-slate-900 text-white font-semibold rounded-lg hover:bg-slate-850 cursor-pointer"
                >
                  Ok, Feirar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
