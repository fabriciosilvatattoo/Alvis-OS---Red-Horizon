import React, { useEffect, useRef, useState } from 'react';

// Configurações da Geração
// MODO TESTE: Chunk muito pequeno para disparar logo
const CHUNK_SIZE = 50; // Tamanho de 50 metros
const GENERATION_THRESHOLD = 45; // GERAÇÃO SUPER AGRESSIVA: Quase o tamanho inteiro do chunk
const WEBHOOK_GENERATE = "https://n8n.insn.online/webhook/generate-chunk"; 

interface Position {
    x: number;
    z: number;
}

interface ProceduralEngineProps {
    playerPosition?: Position; // Posição atual do jogador (vinda do 3D)
    onChunkGenerated?: (data: any) => void;
}

export const ProceduralEngine: React.FC<ProceduralEngineProps> = ({ playerPosition, onChunkGenerated }) => {
    const [generatedChunks, setGeneratedChunks] = useState<Set<string>>(new Set());
    const [isGenerating, setIsGenerating] = useState(false);
    const lastCheckPos = useRef<Position>({ x: 0, z: 0 });

    // Log de inicialização
    useEffect(() => {
        console.log("[GENESIS] 🟢 Motor Procedural Iniciado. Monitorando coordenadas...");
    }, []);

    // Função que chama o N8N para criar o mundo
    const requestChunkGeneration = async (chunkX: number, chunkZ: number) => {
        const chunkKey = `${chunkX},${chunkZ}`;
        
        // Se já geramos este chunk ou estamos ocupados, aborta
        if (generatedChunks.has(chunkKey)) return;
        
        // Bloqueio temporário simples para não spammar
        if (isGenerating) return;

        setIsGenerating(true);
        console.log(`[GENESIS] 📡 Solicitando Criação do Setor: ${chunkKey} ao Agente...`);

        if (onChunkGenerated) onChunkGenerated({ status: 'started' });

        try {
            const response = await fetch(WEBHOOK_GENERATE, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                    x: chunkX, 
                    z: chunkZ,
                    timestamp: Date.now() // Evita cache
                })
            });
            
            if (!response.ok) {
                console.warn(`[GENESIS] ⚠️ N8N Retornou erro: ${response.status}`);
            } else {
                const data = await response.text();
                console.log(`[GENESIS] ✅ Chunk ${chunkKey} materializado.`);
                setGeneratedChunks(prev => new Set(prev).add(chunkKey));
                
                if(onChunkGenerated) {
                    onChunkGenerated({ x: chunkX, z: chunkZ, status: 'created', data });
                }
            }

        } catch (error) {
            console.error("[GENESIS] ❌ Falha na conexão com o Agente:", error);
        } finally {
            setIsGenerating(false);
        }
    };

    // Loop de verificação de posição
    useEffect(() => {
        if (!playerPosition) return;

        const dist = Math.sqrt(
            Math.pow(playerPosition.x - lastCheckPos.current.x, 2) + 
            Math.pow(playerPosition.z - lastCheckPos.current.z, 2)
        );
        
        if (dist < 1) return;
        lastCheckPos.current = playerPosition;

        const chunkX = Math.floor(playerPosition.x / CHUNK_SIZE);
        const chunkZ = Math.floor(playerPosition.z / CHUNK_SIZE);
        
        // Geração Central
        requestChunkGeneration(chunkX, chunkZ);

        // Geração de Vizinhos (Radar)
        const currentChunkEndX = (chunkX + 1) * CHUNK_SIZE;
        const currentChunkStartX = chunkX * CHUNK_SIZE;
        const currentChunkEndZ = (chunkZ + 1) * CHUNK_SIZE;
        const currentChunkStartZ = chunkZ * CHUNK_SIZE;

        const distRight = currentChunkEndX - playerPosition.x;
        const distLeft = playerPosition.x - currentChunkStartX;
        const distTop = currentChunkEndZ - playerPosition.z;
        const distBottom = playerPosition.z - currentChunkStartZ;

        // RADAR SUPER SENSÍVEL: Pede o próximo assim que entra na metade do atual
        if (distRight < GENERATION_THRESHOLD) requestChunkGeneration(chunkX + 1, chunkZ);
        if (distLeft < GENERATION_THRESHOLD) requestChunkGeneration(chunkX - 1, chunkZ);
        if (distTop < GENERATION_THRESHOLD) requestChunkGeneration(chunkX, chunkZ + 1);
        if (distBottom < GENERATION_THRESHOLD) requestChunkGeneration(chunkX, chunkZ - 1);

    }, [playerPosition]);

    return null;
};