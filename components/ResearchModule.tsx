import React, { useState } from 'react';
import { Search, ArrowRight, ExternalLink, Zap, AlertCircle, BookOpen, Link as LinkIcon } from 'lucide-react';

interface SearchResult {
  titulo: string;
  resumo: string;
  url: string;
}

interface SearchResponse {
  chave_usada: string;
  pergunta: string;
  resposta: string;
  resultados: SearchResult[];
}

export const ResearchModule: React.FC = () => {
  // Webhook atualizado pelo Maestro KIRO (MK)
  const WEBHOOK_URL = "https://n8n.insn.online/webhook/maestro-busca-web";

  const [query, setQuery] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [data, setData] = useState<SearchResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setIsLoading(true);
    setError(null);
    setData(null);

    try {
      // INJEÇÃO DE CONTEXTO: Forçar resposta em PT-BR
      const enhancedQuery = `${query} (Responda em Português do Brasil de forma completa e didática)`;

      const response = await fetch(WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chatInput: enhancedQuery }),
      });

      if (!response.ok) throw new Error(`Erro de Conexão: ${response.status}`);

      const text = await response.text();
      if(!text || text.trim() === "") throw new Error("Resposta vazia do servidor AI");

      let json;
      try {
        json = JSON.parse(text);
      } catch (e) {
        throw new Error("Erro ao processar resposta da IA");
      }
      
      // Tratamento robusto da resposta do n8n
      const item = Array.isArray(json) ? json[0] : json;
      
      if (!item) throw new Error("Formato de resposta inválido.");

      setData(item);

    } catch (err: any) {
      setError(err.message || "Falha desconhecida na pesquisa.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full gap-6 animate-in fade-in duration-500 pb-10">
      
      {/* Cabeçalho Didático */}
      <div className="bg-white/5 border border-slate-700/50 rounded-xl p-4 flex items-center gap-4 shadow-sm">
        <div className="p-2 bg-blue-600/20 border border-blue-500/30 rounded-lg shrink-0">
          <BookOpen className="w-5 h-5 text-blue-400" />
        </div>
        <div className="space-y-0.5">
          <h3 className="text-sm font-medium text-slate-100">Módulo de Pesquisa (Tavily AI)</h3>
          <p className="text-xs text-slate-400 max-w-2xl">
            Busca semântica em tempo real com síntese de respostas em Português.
          </p>
        </div>
      </div>

      {/* Área de Input (Hero) */}
      <div className="w-full">
        <form onSubmit={handleSearch} className="relative group">
          <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
            <Search className={`w-5 h-5 ${isLoading ? 'text-blue-400 animate-pulse' : 'text-slate-500'}`} />
          </div>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="O que você deseja descobrir hoje?"
            className="w-full bg-slate-900 border border-slate-700 text-slate-100 text-base rounded-xl py-4 pl-12 pr-14 shadow-lg focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all placeholder:text-slate-600"
            disabled={isLoading}
          />
          <button 
            type="submit"
            disabled={isLoading || !query.trim()}
            className="absolute right-2 top-2 bottom-2 px-3 bg-blue-600 hover:bg-blue-500 text-white rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center shadow-md"
          >
            {isLoading ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"/> : <ArrowRight className="w-5 h-5" />}
          </button>
        </form>
      </div>

      {/* Área de Resultados */}
      <div className="flex-1 space-y-8">
        {error && (
          <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-lg flex items-center gap-3 text-red-400 text-sm">
            <AlertCircle className="w-5 h-5" />
            <span>{error}</span>
          </div>
        )}

        {data && (
          <>
            {/* Resposta da IA (Full Width - Destaque) */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-blue-400">
                <Zap className="w-4 h-4" />
                <h4 className="text-xs font-bold uppercase tracking-wider">Síntese Inteligente</h4>
              </div>
              
              <div className="bg-slate-800/40 border border-slate-700 rounded-xl p-6 shadow-sm">
                <div className="prose prose-invert prose-base max-w-none text-slate-200 leading-relaxed">
                  <p>{data.resposta}</p>
                </div>
                <div className="mt-6 pt-4 border-t border-slate-700/50 flex justify-end text-[10px] text-slate-600 font-mono">
                  <span>Token: {data.chave_usada ? '********' + data.chave_usada.slice(-4) : 'N/A'}</span>
                </div>
              </div>
            </div>

            {/* Fontes (Discretas - Grid Inferior) */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-slate-500">
                <LinkIcon className="w-4 h-4" />
                <h4 className="text-xs font-bold uppercase tracking-wider">Referências Consultadas</h4>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {data.resultados.map((res, idx) => (
                  <a 
                    key={idx} 
                    href={res.url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex flex-col justify-between bg-slate-900/50 border border-slate-800 hover:border-slate-600 hover:bg-slate-800 p-3 rounded-lg transition-all group h-28"
                  >
                    <div>
                      <h5 className="text-xs font-medium text-slate-300 mb-1 group-hover:text-blue-400 line-clamp-2 leading-snug">
                        {res.titulo}
                      </h5>
                      <p className="text-[10px] text-slate-500 line-clamp-2 leading-relaxed">
                        {res.resumo}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 text-[9px] text-slate-600 group-hover:text-blue-500 font-mono mt-2">
                      <ExternalLink className="w-2.5 h-2.5" />
                      <span className="truncate">{new URL(res.url).hostname}</span>
                    </div>
                  </a>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};