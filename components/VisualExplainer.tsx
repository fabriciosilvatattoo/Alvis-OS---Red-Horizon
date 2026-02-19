
import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI, Modality } from "@google/genai";
import { Play, Image as ImageIcon, Loader2, Volume2, Database, Box, Globe, AlertCircle, Cpu, Layers, Activity, Network, Pause } from 'lucide-react';

// Tipos para os tópicos de explicação
type Topic = {
  id: string;
  title: string;
  icon: React.ReactNode;
  shortDesc: string;
  fullPrompt: string; // Prompt para gerar a imagem explicativa
  audioScript: string; // Texto para o TTS ler
};

const TOPICS: Topic[] = [
  {
    id: 'db-os',
    title: 'O Banco de Dados é o Sistema',
    icon: <Database className="w-6 h-6 text-blue-600" />,
    shortDesc: 'O fim dos arquivos. O código vive em tabelas.',
    fullPrompt: 'A conceptual illustration of a transparent glass database server. Inside it, instead of hard drives, there are miniature 3D landscapes, floating code snippets, and interface buttons. A light beam projects from the server to create a hologram of a website. White background, clean architectural lines, photorealistic product design style, soft blue lighting.',
    audioScript: 'Esqueça pastas e arquivos. No Alvis, o banco de dados é o sistema operacional. O código do jogo, a cor do céu e a lógica do robô estão salvos como texto em tabelas. O navegador não baixa arquivos, ele consulta o banco e desenha o que está lá. Isso significa que podemos mudar o mundo inteiro editando uma única linha no banco de dados, em tempo real.'
  },
  {
    id: 'n8n-backbone',
    title: 'A Espinha Dorsal (N8N)',
    icon: <Network className="w-6 h-6 text-indigo-600" />,
    shortDesc: 'Gateways SQL e Automação Real.',
    fullPrompt: 'A minimalist, high-tech diagram of a workflow automation graph. Colorful nodes connecting a "Database" icon to a "WhatsApp" icon and a "Search" icon. Clean white background, thin connecting lines, infographic style. Represents logic flow and connectivity.',
    audioScript: 'Analisei seus workflows do Plano 1. Eles são a espinha dorsal do sistema. Temos Gateways SQL que permitem ao aplicativo ler dados de clientes com segurança, e disparadores K2 que conectam o banco diretamente ao WhatsApp via Evolution API. É isso que torna o sistema vivo: ele não apenas mostra dados, ele age sobre eles, enviando mensagens e buscando informações na web autonomamente.'
  },
  {
    id: 'modular-ecs',
    title: 'Arquitetura Modular (Lego)',
    icon: <Box className="w-6 h-6 text-orange-600" />,
    shortDesc: 'Adeus Monólitos. Olá Componentes.',
    fullPrompt: 'A clean instructional diagram showing a "Monolith" object (a solid, heavy stone block) transforming into a "Modular" structure (perfectly fitting geometric white blocks assembling themselves). Labels float in 3D space: "Physics", "Mesh", "Logic". High-tech minimalist aesthetic, white studio background, isometric view.',
    audioScript: 'Antigamente, para criar uma cena, precisávamos copiar e colar 3 mil linhas de código. Se um erro acontecesse, quebrava tudo. A solução do Claude foi o sistema Gênesis. Quebramos o mundo em átomos. Temos uma peça de "Gravidade", uma peça de "Chão", uma peça de "Luz". Para criar um deserto, o sistema apenas monta essas peças na hora. É como trocar argila por Lego.'
  },
  {
    id: 'spatial-browser',
    title: 'Navegador Espacial',
    icon: <Globe className="w-6 h-6 text-emerald-600" />,
    shortDesc: 'A Internet onde você anda, não clica.',
    fullPrompt: 'A first-person view of a pristine white hallway. On the walls, instead of paintings, there are "portals" or glowing doorways. Through one door, you see a spreadsheet interface. Through another, a video game world. Through a third, a chat interface. A user is walking towards the game door. Dreamy, futuristic, clean design.',
    audioScript: 'Hoje, a internet é plana e chata. O Alvis é um Navegador Espacial. Imagine que seus favoritos não são uma lista, mas um corredor. Para acessar seu e-mail, você entra numa sala. Para jogar, você atravessa um portal. O cérebro humano foi feito para lembrar de lugares, não de URLs. Criamos uma internet que usa sua memória espacial.'
  },
  {
    id: 'npc-ai',
    title: 'NPCs com Vida (Spatial AI)',
    icon: <Cpu className="w-6 h-6 text-purple-600" />,
    shortDesc: 'Interfaces que falam e agem por você.',
    fullPrompt: 'A close-up of a friendly robotic avatar in a clean, white virtual environment. The robot is holding a holographic speech bubble that contains a real WhatsApp message icon and an email icon. The robot acts as a bridge between the 3D world and real-world apps. Soft focus, macro photography style, high detail.',
    audioScript: 'Aqui está a mágica que o Claude identificou: Nossos robôs não são apenas enfeites. Eles estão conectados ao N8N. Isso significa que um NPC no jogo pode mandar um WhatsApp real para você. Você pode ter um robô "Secretária" que organiza sua agenda, ou um robô "Suporte" que reinicia seu servidor. É uma interface de Inteligência Artificial que vive dentro do espaço com você.'
  },
  {
    id: 'observability',
    title: 'Dados Físicos (Visão 2025)',
    icon: <Activity className="w-6 h-6 text-red-600" />,
    shortDesc: 'Visualizar infraestrutura como cidades.',
    fullPrompt: 'An isometric view of a digital city where each building represents a computer server. Tall buildings show high CPU usage. Red buildings show errors. Green buildings show healthy status. A user avatar flies over the city inspecting the data. Data visualization meets urban planning. Clean, white and infographic colors.',
    audioScript: 'E se parássemos de gerar dados aleatórios? A Visão 2025 é conectar isso a dados reais. Imagine ver seus servidores da AWS como prédios. Se um prédio fica vermelho e solta fumaça, você sabe que aquele servidor está com erro. Você voa até ele e conserta. É transformar planilhas chatas em uma cidade viva de informação.'
  }
];

export const VisualExplainer: React.FC = () => {
  const [activeTopic, setActiveTopic] = useState<Topic>(TOPICS[0]);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isGeneratingImg, setIsGeneratingImg] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [isAudioReady, setIsAudioReady] = useState(false);
  const [loadingAudio, setLoadingAudio] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  
  // Referência para o áudio atual
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Inicializa o AI Client
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  // 1. Gerar Imagem (Gemini Flash Image)
  const generateVisual = async (topic: Topic) => {
    setIsGeneratingImg(true);
    setGeneratedImage(null);
    setErrorMsg(null);
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
          parts: [
            { text: topic.fullPrompt }
          ],
        },
        config: {
            imageConfig: {
                aspectRatio: "16:9",
            }
        }
      });

      if (response.candidates && response.candidates[0].content.parts) {
         for (const part of response.candidates[0].content.parts) {
            if (part.inlineData) {
               const base64 = part.inlineData.data;
               setGeneratedImage(`data:image/png;base64,${base64}`);
               break;
            }
         }
      }
    } catch (e: any) {
      console.error("Erro ao gerar imagem:", e);
      // Fallback silencioso ou msg discreta
    } finally {
      setIsGeneratingImg(false);
    }
  };

  // 2. Pré-carregar Áudio (Evita bloqueio de autoplay)
  const prepareAudio = async (topic: Topic) => {
    setLoadingAudio(true);
    setErrorMsg(null);
    setIsAudioReady(false);
    
    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash-preview-tts",
            contents: [{ parts: [{ text: topic.audioScript }] }],
            config: {
                responseModalities: [Modality.AUDIO],
                speechConfig: {
                    voiceConfig: {
                        prebuiltVoiceConfig: { voiceName: 'Kore' },
                    },
                },
            },
        });

        const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
        
        if (base64Audio) {
            const audioSrc = `data:audio/mp3;base64,${base64Audio}`;
            if (audioRef.current) {
                audioRef.current.src = audioSrc;
                setIsAudioReady(true); // Áudio pronto para o usuário clicar
            }
        }
    } catch (e: any) {
        console.error("Erro no TTS:", e);
        setErrorMsg("Erro ao sintetizar voz.");
    } finally {
        setLoadingAudio(false);
    }
  };

  const handlePlayClick = () => {
      if (audioRef.current) {
          if (isPlayingAudio) {
              audioRef.current.pause();
              setIsPlayingAudio(false);
          } else {
              const playPromise = audioRef.current.play();
              if (playPromise !== undefined) {
                  playPromise
                    .then(() => setIsPlayingAudio(true))
                    .catch(e => {
                        console.error("Autoplay prevent:", e);
                        setErrorMsg("Clique novamente para ativar o som.");
                    });
              }
              
              audioRef.current.onended = () => setIsPlayingAudio(false);
          }
      }
  };

  // Ciclo de Vida
  useEffect(() => {
    // Ao mudar de tópico:
    // 1. Gera imagem
    generateVisual(activeTopic);
    // 2. Reseta audio
    if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
    }
    setIsPlayingAudio(false);
    setIsAudioReady(false);
    // 3. Começa a preparar o áudio em background
    prepareAudio(activeTopic);
  }, [activeTopic]);

  return (
    <div className="flex h-full w-full font-sans text-slate-800">
      <audio ref={audioRef} className="hidden" />

      {/* SIDEBAR */}
      <div className="w-80 bg-white border-r border-slate-200 flex flex-col p-5 shadow-[4px_0_24px_rgba(0,0,0,0.02)] z-20">
        <div className="mb-8 pl-2">
            <h1 className="text-xl font-bold tracking-tight text-slate-900">Projeto <span className="text-blue-600">Alvis</span></h1>
            <p className="text-xs font-medium text-slate-400 uppercase tracking-widest mt-1">Conceitos Arquiteturais</p>
        </div>
        
        <div className="space-y-2 overflow-y-auto pr-2 custom-scrollbar flex-1">
           {TOPICS.map((topic) => (
             <button
                key={topic.id}
                onClick={() => setActiveTopic(topic)}
                className={`w-full text-left p-3 rounded-lg transition-all border group relative overflow-hidden
                  ${activeTopic.id === topic.id 
                    ? 'bg-blue-600 text-white border-blue-600 shadow-md transform scale-[1.02]' 
                    : 'bg-white border-slate-100 hover:border-blue-200 hover:bg-slate-50 text-slate-600'
                  }`}
             >
                <div className="flex items-start gap-3 relative z-10">
                    <div className={`mt-0.5 ${activeTopic.id === topic.id ? 'text-blue-200' : 'text-slate-400 group-hover:text-blue-500'}`}>
                        {topic.icon}
                    </div>
                    <div>
                        <h3 className={`font-semibold text-sm ${activeTopic.id === topic.id ? 'text-white' : 'text-slate-700'}`}>
                            {topic.title}
                        </h3>
                        <p className={`text-[10px] mt-1 leading-relaxed ${activeTopic.id === topic.id ? 'text-blue-100' : 'text-slate-400'}`}>
                            {topic.shortDesc}
                        </p>
                    </div>
                </div>
             </button>
           ))}
        </div>
      </div>

      {/* MAIN CONTENT */}
      <div className="flex-1 bg-[#F8FAFC] flex flex-col relative overflow-y-auto">
         <div className="max-w-5xl mx-auto w-full p-8 pb-20">
            
            {/* Header do Tópico */}
            <div className="mb-8 flex items-start justify-between">
                <div className="space-y-2">
                    <div className="flex items-center gap-2 text-blue-600 text-xs font-bold uppercase tracking-wider">
                        {activeTopic.icon}
                        <span>Conceito Fundamental</span>
                    </div>
                    <h2 className="text-4xl font-bold text-slate-900 tracking-tight">{activeTopic.title}</h2>
                </div>

                {/* Player de Áudio */}
                <div className="flex flex-col items-end">
                    <button 
                        onClick={handlePlayClick}
                        disabled={!isAudioReady && !loadingAudio}
                        className={`flex items-center gap-3 px-6 py-3 rounded-full font-semibold transition-all shadow-sm
                            ${isPlayingAudio 
                                ? 'bg-white border-2 border-blue-100 text-blue-600 shadow-inner' 
                                : 'bg-blue-600 text-white hover:bg-blue-700 hover:shadow-lg hover:-translate-y-0.5'
                            } disabled:opacity-50 disabled:cursor-not-allowed`}
                    >
                        {loadingAudio ? (
                            <>
                                <Loader2 className="w-5 h-5 animate-spin"/>
                                <span className="text-sm">Gerando Voz...</span>
                            </>
                        ) : isPlayingAudio ? (
                            <>
                                <span className="relative flex h-3 w-3">
                                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                                  <span className="relative inline-flex rounded-full h-3 w-3 bg-blue-500"></span>
                                </span>
                                <Pause className="w-4 h-4 fill-current ml-1" />
                                <span className="text-sm">Pausar</span>
                            </>
                        ) : (
                            <>
                                <Play className="w-5 h-5 fill-current"/>
                                <span className="text-sm">{isAudioReady ? "Ouvir Explicação" : "Preparando..."}</span>
                            </>
                        )}
                    </button>
                    {errorMsg && <p className="text-xs text-red-500 mt-2 font-mono bg-red-50 px-2 py-1 rounded border border-red-100">{errorMsg}</p>}
                </div>
            </div>

            {/* Visual Generativo */}
            <div className="w-full aspect-[16/9] bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden relative group">
                {isGeneratingImg ? (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/80 backdrop-blur-sm z-10">
                        <div className="w-16 h-16 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin mb-4"></div>
                        <p className="text-slate-600 font-medium animate-pulse">A IA está desenhando o diagrama...</p>
                        <p className="text-xs text-slate-400 mt-2 font-mono max-w-md text-center opacity-70 px-4 line-clamp-2">
                            "{activeTopic.fullPrompt}"
                        </p>
                    </div>
                ) : generatedImage ? (
                    <img 
                      src={generatedImage} 
                      alt="Diagrama gerado por IA" 
                      className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
                    />
                ) : (
                    <div className="absolute inset-0 flex items-center justify-center bg-slate-50">
                        <ImageIcon className="w-16 h-16 text-slate-200" />
                    </div>
                )}
                
                {/* Legenda/Prompt Overlay */}
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-6 pt-12 translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
                    <p className="text-white/80 text-xs font-mono mb-1 uppercase tracking-widest">Prompt de Geração</p>
                    <p className="text-white text-sm leading-snug shadow-sm">
                        {activeTopic.fullPrompt}
                    </p>
                </div>
            </div>

            {/* Texto Descritivo (Transcrição) */}
            <div className="mt-8 grid grid-cols-1 md:grid-cols-[1fr_300px] gap-8">
                <div className="prose prose-lg prose-slate max-w-none">
                    <h3 className="flex items-center gap-2 text-slate-900 font-bold mb-4">
                        <Volume2 className="w-5 h-5 text-blue-500" />
                        Transcrição
                    </h3>
                    <p className="text-slate-600 leading-relaxed text-lg bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                        {activeTopic.audioScript}
                    </p>
                </div>

                {/* Info Card Lateral */}
                <div className="bg-blue-50 rounded-xl p-6 border border-blue-100 h-fit">
                    <h4 className="text-blue-900 font-bold text-sm mb-3 uppercase tracking-wider">Metadados</h4>
                    <ul className="space-y-3 text-sm text-slate-600">
                        <li className="flex justify-between border-b border-blue-100 pb-2">
                            <span>Modelo Visual</span>
                            <span className="font-mono text-blue-600">Gemini Flash</span>
                        </li>
                        <li className="flex justify-between border-b border-blue-100 pb-2">
                            <span>Modelo Áudio</span>
                            <span className="font-mono text-blue-600">Flash TTS</span>
                        </li>
                        <li className="flex justify-between pt-1">
                            <span>Status</span>
                            <span className="flex items-center gap-1 text-emerald-600 font-bold text-xs">
                                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                                ONLINE
                            </span>
                        </li>
                    </ul>
                </div>
            </div>

         </div>
      </div>
    </div>
  );
};
