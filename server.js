// Carrega variáveis de ambiente do arquivo .env
require('dotenv').config();

const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const axios = require('axios');
const session = require('express-session');
const bcrypt = require('bcrypt');

const app = express();
app.use(express.json());
const port = 3000;

// Configurar sessão
app.use(session({
    secret: 'biblialife_secret_key_2024',
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false, maxAge: 24 * 60 * 60 * 1000 } // 24 horas
}));

// ---------- CONEXÃO SQLITE ----------
const db = new sqlite3.Database('./biblia.db', (err) => {
    if (err) {
        console.error('❌ Erro ao conectar ao banco:', err.message);
        process.exit(1);
    }
    console.log('✅ Conectado ao SQLite');
    
    // Criar tabela de usuários se não existir
    db.run(`CREATE TABLE IF NOT EXISTS usuarios (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nome TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        senha TEXT NOT NULL,
        data_criacao TEXT DEFAULT CURRENT_TIMESTAMP
    )`, (err) => {
        if (err) console.error('❌ Erro ao criar tabela usuarios:', err.message);
        else console.log('✅ Tabela "usuarios" pronta');
    });
    
    // Criar tabela de sermões se não existir (COM user_id e tags)
    db.run(`CREATE TABLE IF NOT EXISTS sermoes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        titulo TEXT NOT NULL,
        referencia TEXT,
        conteudo TEXT NOT NULL,
        user_id INTEGER NOT NULL,
        tags TEXT DEFAULT '[]',
        data_criacao TEXT DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES usuarios(id)
    )`, (err) => {
        if (err) console.error('❌ Erro ao criar tabela sermoes:', err.message);
        else console.log('✅ Tabela "sermoes" pronta');
        
        // MIGRAÇÃO: Adicionar colunas se não existirem (para tabelas já criadas)
        db.run(`ALTER TABLE sermoes ADD COLUMN user_id INTEGER DEFAULT 1`, (err) => {
            if (err && !err.message.includes('duplicate column name')) {
                console.log('⚠️  Coluna user_id:', err.message);
            } else {
                console.log('✅ Coluna user_id verificada');
                // Atualizar sermões antigos sem user_id
                db.run(`UPDATE sermoes SET user_id = 1 WHERE user_id IS NULL`, (err) => {
                    if (err) console.log('⚠️  Migração user_id:', err.message);
                    else console.log('✅ Sermões antigos migrados para usuário padrão');
                });
            }
        });
        
        db.run(`ALTER TABLE sermoes ADD COLUMN tags TEXT DEFAULT '[]'`, (err) => {
            if (err && !err.message.includes('duplicate column name')) {
                console.log('⚠️  Coluna tags:', err.message);
            } else {
                console.log('✅ Coluna tags verificada');
            }
        });
    });
    
    // Criar tabelas da Bíblia de Estudo Pentecostal
    db.run(`CREATE TABLE IF NOT EXISTS notas_estudo (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        livro TEXT NOT NULL,
        capitulo INTEGER NOT NULL,
        versiculo INTEGER NOT NULL,
        titulo TEXT,
        nota TEXT NOT NULL,
        tema TEXT,
        referencias_cruzadas TEXT,
        autor TEXT DEFAULT 'Donald C. Stamps',
        data_criacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`);
    
    db.run(`CREATE TABLE IF NOT EXISTS temas_pentecostais (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nome_tema TEXT NOT NULL UNIQUE,
        icone TEXT,
        descricao TEXT,
        cor TEXT DEFAULT '#f4b942'
    )`);
    
    db.run(`CREATE TABLE IF NOT EXISTS versiculos_temas (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        livro TEXT NOT NULL,
        capitulo INTEGER NOT NULL,
        versiculo INTEGER NOT NULL,
        tema_id INTEGER,
        FOREIGN KEY (tema_id) REFERENCES temas_pentecostais(id)
    )`);
    
    // Inserir temas padrão se não existirem
    db.run(`INSERT OR IGNORE INTO temas_pentecostais (nome_tema, icone, descricao) VALUES 
        ('Batismo no Espírito Santo', '🔥', 'Experiência distinta da conversão, com evidência inicial de falar em outras línguas'),
        ('Dons Espirituais', '🎁', 'Manifestações do Espírito para edificação da igreja'),
        ('Cura Divina', '🩺', 'Cura física como parte da redenção provida por Cristo'),
        ('Santidade', '✝️', 'Vida separada para Deus, buscando pureza e integridade'),
        ('Guerra Espiritual', '⚔️', 'Luta contra principados e potestades usando as armaduras de Deus'),
        ('Missões', '🌍', 'Chamado para evangelizar todas as nações'),
        ('Segunda Vinda de Cristo', '👑', 'Esperança do arrebatamento e volta de Cristo'),
        ('Louvor e Adoração', '🎵', 'Expressão de gratidão e reverência a Deus'),
        ('Oração', '🙏', 'Comunicação com Deus, incluindo oração em línguas'),
        ('Justiça Social', '⚖️', 'Cuidar dos pobres, órfãos, viúvas e necessitados')
    `);
    
    // Inserir nota de exemplo para Marcos 12:30
    db.run(`INSERT OR IGNORE INTO notas_estudo (livro, capitulo, versiculo, titulo, nota, tema, referencias_cruzadas) VALUES 
        ('Marcos', 12, 30, 'O Mandamento do Amor', 
        'Quatro dimensões do amor total a Deus: coração (vontade/emoções), alma (vida interior), entendimento (mente/razão), forças (energia física). Esta passagem é central para a espiritualidade pentecostal, que enfatiza o envolvimento completo do ser com Deus. O amor não é apenas sentimento, mas ação e entrega total.', 
        'Santidade', 
        'Deuteronômio 6:5; Mateus 22:37; Lucas 10:27')
    `);
    
    // Inserir nota para Atos 2:4
    db.run(`INSERT OR IGNORE INTO notas_estudo (livro, capitulo, versiculo, titulo, nota, tema, referencias_cruzadas) VALUES 
        ('Atos', 2, 4, 'Batismo com o Espírito Santo', 
        'O derramamento do Espírito Santo no dia de Pentecostes marca o cumprimento da promessa de Jesus (Atos 1:8). Esta experiência é distinta da conversão e é disponível a todos os crentes. Evidência inicial: falar em outras línguas. O falar em línguas é o sinal inicial da experiência pentecostal.', 
        'Batismo no Espírito Santo', 
        'João 14:16-17; Atos 1:8; Atos 10:44-46; Atos 19:1-6')
    `);
    
    // Vincular versículo ao tema
    db.run(`INSERT OR IGNORE INTO versiculos_temas (livro, capitulo, versiculo, tema_id) 
        SELECT 'Marcos', 12, 30, id FROM temas_pentecostais WHERE nome_tema = 'Santidade'`);
    db.run(`INSERT OR IGNORE INTO versiculos_temas (livro, capitulo, versiculo, tema_id) 
        SELECT 'Atos', 2, 4, id FROM temas_pentecostais WHERE nome_tema = 'Batismo no Espírito Santo'`);
    
    console.log('✅ Tabelas da Bíblia de Estudo Pentecostal prontas');
});

// Helper para async/await
function query(sql, params = []) {
    return new Promise((resolve, reject) => {
        db.all(sql, params, (err, rows) => {
            if (err) reject(err);
            else resolve(rows);
        });
    });
}

// ========== SUPORTE A MÚLTIPLAS VERSÕES ==========
const bibliaVersions = {
    'acf': { nome: 'Almeida Corrigida Fiel (ACF)', tabela: 'verse_acf' },
    'aa': { nome: 'Almeida Atualizada (AA)', tabela: 'verse_aa' },
    'nvi': { nome: 'Nova Versão Internacional (NVI)', tabela: 'verse_nvi' },
    'kjv': { nome: 'King James Version (KJV) - English', tabela: 'verse_kjv' }
};

app.get('/versoes', (req, res) => {
    res.json(Object.keys(bibliaVersions).map(key => ({
        id: key,
        nome: bibliaVersions[key].nome
    })));
});

app.get('/livros', async (req, res) => {
    try {
        const rows = await query('SELECT id, name, testament_reference_id FROM book ORDER BY testament_reference_id, id');
        const livros = rows.map(row => ({
            id: row.id,
            name: row.name,
            testament: row.testament_reference_id === 1 ? 1 : 2
        }));
        res.json(livros);
    } catch (err) {
        res.status(500).json({ erro: err.message });
    }
});

app.get('/capitulos', async (req, res) => {
    const { livroId, versao = 'acf' } = req.query;
    if (!livroId) return res.status(400).json({ erro: 'livroId obrigatório' });
    
    const versionConfig = bibliaVersions[versao];
    if (!versionConfig) return res.status(400).json({ erro: 'Versão não suportada' });
    
    try {
        const rows = await query(`SELECT DISTINCT chapter FROM ${versionConfig.tabela} WHERE book_id = ? ORDER BY chapter`, [livroId]);
        res.json(rows.map(r => r.chapter));
    } catch (err) {
        console.error(`Erro em /capitulos: ${err.message}`);
        if (err.message.includes('no such table')) {
            res.status(500).json({ erro: `Tabela ${versionConfig.tabela} não encontrada.` });
        } else {
            res.status(500).json({ erro: err.message });
        }
    }
});

app.get('/capitulo-completo', async (req, res) => {
    const { livroId, capitulo, versao = 'acf' } = req.query;
    if (!livroId || !capitulo) return res.status(400).json({ erro: 'livroId e capitulo obrigatórios' });
    
    const versionConfig = bibliaVersions[versao];
    if (!versionConfig) return res.status(400).json({ erro: 'Versão não suportada' });
    
    try {
        const rows = await query(`SELECT verse, text FROM ${versionConfig.tabela} WHERE book_id = ? AND chapter = ? ORDER BY verse`, [livroId, capitulo]);
        res.json(rows);
    } catch (err) {
        console.error(`Erro em /capitulo-completo: ${err.message}`);
        res.status(500).json({ erro: err.message });
    }
});

// ========== ROTA DE BUSCA COM APROXIMAÇÃO ==========
app.get('/buscar', async (req, res) => {
    const { q, versao = 'acf' } = req.query;
    if (!q || q.trim() === '') return res.status(400).json({ erro: 'Termo de busca não informado' });
    
    const termoLower = q.trim().toLowerCase();
    const palavras = termoLower.split(/\s+/);
    
    const versionConfig = bibliaVersions[versao];
    if (!versionConfig) return res.status(400).json({ erro: 'Versão não suportada' });
    
    try {
        let rows = await query(
            `SELECT b.name AS livro, v.chapter AS capitulo, v.verse AS versiculo, v.text
             FROM ${versionConfig.tabela} v
             JOIN book b ON v.book_id = b.id
             WHERE LOWER(v.text) LIKE ? 
             ORDER BY b.name, v.chapter, v.verse
             LIMIT 30`,
            [`%${termoLower}%`]
        );
        
        if (rows.length === 0 && palavras.length > 0) {
            let sql = `SELECT b.name AS livro, v.chapter AS capitulo, v.verse AS versiculo, v.text
                       FROM ${versionConfig.tabela} v
                       JOIN book b ON v.book_id = b.id
                       WHERE 1=0`;
            const params = [];
            palavras.forEach(palavra => {
                if (palavra.length > 2) {
                    sql += ` OR LOWER(v.text) LIKE ?`;
                    params.push(`%${palavra}%`);
                }
            });
            sql += ` ORDER BY b.name, v.chapter, v.verse LIMIT 30`;
            rows = await query(sql, params);
        }
        
        res.json(rows);
    } catch (err) {
        console.error(`Erro em /buscar: ${err.message}`);
        res.status(500).json({ erro: err.message });
    }
});

// ========== SERMÃO RÁPIDO (GROQ) ==========
app.post('/sermao', async (req, res) => {
    const { referencia } = req.body;
    if (!referencia) return res.status(400).json({ erro: 'Referência obrigatória' });
    const match = referencia.match(/^([^0-9]+)\s+(\d+):(\d+)$/);
    if (!match) return res.status(400).json({ erro: 'Formato inválido' });
    const livroNome = match[1].trim();
    const capitulo = parseInt(match[2]);
    const versiculo = parseInt(match[3]);

    try {
        const bookRows = await query('SELECT id FROM book WHERE name = ?', [livroNome]);
        if (bookRows.length === 0) throw new Error('Livro não encontrado');
        const bookId = bookRows[0].id;

        const verseRows = await query('SELECT text FROM verse_acf WHERE book_id = ? AND chapter = ? AND verse = ?', [bookId, capitulo, versiculo]);
        if (verseRows.length === 0) throw new Error('Versículo não encontrado');
        const versiculoTexto = verseRows[0].text;

        const chapterRows = await query('SELECT verse, text FROM verse_acf WHERE book_id = ? AND chapter = ? ORDER BY verse', [bookId, capitulo]);
        const contexto = chapterRows.map(r => `${r.verse}. ${r.text}`).join(' ');

        const prompt = `Crie um esboço de sermão para ${livroNome} ${capitulo}:${versiculo} - "${versiculoTexto}". Contexto: ${contexto}. Inclua título, introdução, 3 pontos, conclusão e ilustração.`;

        const response = await axios.post('https://api.groq.com/openai/v1/chat/completions', {
            model: 'llama-3.3-70b-versatile',
            messages: [{ role: 'user', content: prompt }],
            temperature: 0.7
        }, {
            headers: {
                'Authorization': `Bearer ${process.env.GROQ_API_KEY}`,
                'Content-Type': 'application/json'
            }
        });

        res.json({ referencia, sermao: response.data.choices[0].message.content });
    } catch (error) {
        console.error(error);
        res.status(500).json({ erro: 'Erro ao gerar sermão' });
    }
});

// ========== ASSISTENTE IA ==========
app.post('/dialogo', async (req, res) => {
    const { mensagem, historico = [] } = req.body;
    try {
        const response = await axios.post('https://api.groq.com/openai/v1/chat/completions', {
            model: 'llama-3.3-70b-versatile',
            messages: [...historico, { role: 'user', content: mensagem }],
            temperature: 0.7
        }, {
            headers: {
                'Authorization': `Bearer ${process.env.GROQ_API_KEY}`,
                'Content-Type': 'application/json'
            }
        });
        res.json({ resposta: response.data.choices[0].message.content });
    } catch (error) {
        console.error(error);
        res.status(500).json({ erro: error.message });
    }
});

// ========== SUPER IA ==========
app.post('/estudo-super-ia', async (req, res) => {
    const { livro, capitulo, versiculo, pergunta } = req.body;
    
    if (!livro || !capitulo || !versiculo || !pergunta) {
        return res.status(400).json({ erro: 'Parâmetros incompletos' });
    }
    
    try {
        const bookRows = await query('SELECT id FROM book WHERE name = ?', [livro]);
        if (bookRows.length === 0) throw new Error('Livro não encontrado');
        const bookId = bookRows[0].id;

        const verseRows = await query('SELECT text FROM verse_acf WHERE book_id = ? AND chapter = ? AND verse = ?', [bookId, capitulo, versiculo]);
        if (verseRows.length === 0) throw new Error('Versículo não encontrado');
        const textoVersiculo = verseRows[0].text;

        const prompt = `Responda profundamente sobre ${livro} ${capitulo}:${versiculo} - "${textoVersiculo}". Pergunta: ${pergunta}`;

        const response = await axios.post('https://api.groq.com/openai/v1/chat/completions', {
            model: 'llama-3.3-70b-versatile',
            messages: [{ role: 'user', content: prompt }],
            temperature: 0.7
        }, {
            headers: {
                'Authorization': `Bearer ${process.env.GROQ_API_KEY}`,
                'Content-Type': 'application/json'
            }
        });

        res.json({ livro, capitulo, versiculo, texto: textoVersiculo, pergunta, resposta: response.data.choices[0].message.content });
    } catch (error) {
        console.error('❌ Erro:', error);
        res.status(500).json({ erro: error.message });
    }
});

// ========== APOLOGÉTICA RACIONAL ==========
app.post('/apologetica-racional', async (req, res) => {
    const { pergunta } = req.body;
    
    console.log('📥 Apologética - Requisição recebida:', pergunta);
    
    if (!pergunta) {
        return res.status(400).json({ erro: 'Digite sua pergunta' });
    }
    
    try {
        const prompt = `Você é um apologista cristão especializado em defender a fé com evidências históricas, arqueológicas e filosóficas.

PERGUNTA: "${pergunta}"

Responda de forma clara e objetiva, baseada em evidências históricas, arqueológicas, textuais e filosóficas. Use fontes confiáveis como Josefo, Tácito, Plínio, e descobertas arqueológicas.`;

        const response = await axios.post('https://api.groq.com/openai/v1/chat/completions', {
            model: 'llama-3.3-70b-versatile',
            messages: [
                { 
                    role: 'system', 
                    content: 'Você é um apologista cristão especializado em evidências históricas da fé cristã. Responda em português de forma clara, objetiva e baseada em fatos históricos e arqueológicos.' 
                },
                { role: 'user', content: prompt }
            ],
            temperature: 0.5,
            max_tokens: 2048
        }, {
            headers: {
                'Authorization': `Bearer ${process.env.GROQ_API_KEY}`,
                'Content-Type': 'application/json'
            }
        });
        
        const resposta = response.data.choices[0].message.content;
        
        res.json({ 
            pergunta,
            resposta,
            timestamp: new Date().toLocaleString(),
            abordagem: 'Fé Racional baseada em evidências'
        });
        
    } catch (error) {
        console.error('❌ Erro na Apologética:', error.message);
        res.status(500).json({ erro: error.message });
    }
});

// ========== BÍBLIA DE ESTUDO PENTECOSTAL ==========
// Buscar nota de estudo por versículo
app.get('/nota-estudo', async (req, res) => {
    const { livro, capitulo, versiculo } = req.query;
    
    if (!livro || !capitulo || !versiculo) {
        return res.status(400).json({ erro: 'Parâmetros incompletos' });
    }
    
    try {
        const rows = await query(
            `SELECT * FROM notas_estudo 
             WHERE LOWER(livro) = LOWER(?) 
             AND capitulo = ? 
             AND versiculo = ?`,
            [livro, capitulo, versiculo]
        );
        
        if (rows.length === 0) {
            return res.json({ encontrado: false });
        }
        
        res.json({ encontrado: true, nota: rows[0] });
    } catch (err) {
        console.error('Erro em /nota-estudo:', err);
        res.status(500).json({ erro: err.message });
    }
});

// Listar todos os temas pentecostais
app.get('/lista-temas', async (req, res) => {
    try {
        const rows = await query('SELECT * FROM temas_pentecostais ORDER BY nome_tema');
        res.json(rows);
    } catch (err) {
        console.error('Erro em /lista-temas:', err);
        res.status(500).json({ erro: err.message });
    }
});

// Buscar versículos por tema
app.get('/buscar-por-tema', async (req, res) => {
    const { tema } = req.query;
    
    if (!tema) {
        return res.status(400).json({ erro: 'Tema é obrigatório' });
    }
    
    try {
        const rows = await query(
            `SELECT vt.livro, vt.capitulo, vt.versiculo, tp.nome_tema, tp.icone
             FROM versiculos_temas vt
             JOIN temas_pentecostais tp ON vt.tema_id = tp.id
             WHERE LOWER(tp.nome_tema) LIKE LOWER(?)
             ORDER BY vt.livro, vt.capitulo, vt.versiculo`,
            [`%${tema}%`]
        );
        
        res.json(rows);
    } catch (err) {
        console.error('Erro em /buscar-por-tema:', err);
        res.status(500).json({ erro: err.message });
    }
});

// ========== CRUD DE SERMÕES (COM SEPARAÇÃO POR USUÁRIO) ==========

// Middleware para verificar autenticação nas rotas de sermões
function verificarAutenticacaoSermao(req, res, next) {
    if (!req.session.usuarioId) {
        return res.status(401).json({ erro: 'Não autorizado. Faça login primeiro.' });
    }
    next();
}

// SALVAR SERMÃO (associado ao usuário logado)
app.post('/salvar-sermao', verificarAutenticacaoSermao, async (req, res) => {
    const { titulo, referencia, conteudo, tags } = req.body;
    const userId = req.session.usuarioId;
    
    if (!titulo || !conteudo) {
        return res.status(400).json({ erro: 'Título e conteúdo são obrigatórios' });
    }
    
    try {
        await query(
            'INSERT INTO sermoes (titulo, referencia, conteudo, user_id, tags) VALUES (?, ?, ?, ?, ?)', 
            [titulo, referencia || '', conteudo, userId, JSON.stringify(tags || [])]
        );
        res.json({ sucesso: true });
    } catch (err) {
        console.error('Erro ao salvar sermão:', err);
        res.status(500).json({ erro: err.message });
    }
});

// LISTAR SERMÕES (apenas do usuário logado)
app.get('/listar-sermoes', verificarAutenticacaoSermao, async (req, res) => {
    const userId = req.session.usuarioId;
    
    try {
        const rows = await query(
            'SELECT id, titulo, referencia, data_criacao, tags FROM sermoes WHERE user_id = ? ORDER BY data_criacao DESC',
            [userId]
        );
        
        // Converter tags de JSON para objeto
        const sermoes = rows.map(row => ({
            ...row,
            tags: row.tags ? JSON.parse(row.tags) : []
        }));
        
        res.json(sermoes);
    } catch (err) {
        console.error('Erro ao listar sermões:', err);
        res.status(500).json({ erro: err.message });
    }
});

// CARREGAR SERMÃO (verificar se pertence ao usuário)
app.get('/carregar-sermao/:id', verificarAutenticacaoSermao, async (req, res) => {
    const { id } = req.params;
    const userId = req.session.usuarioId;
    
    try {
        const rows = await query(
            'SELECT * FROM sermoes WHERE id = ? AND user_id = ?', 
            [id, userId]
        );
        
        if (rows.length === 0) {
            return res.status(404).json({ erro: 'Sermão não encontrado ou não pertence a você' });
        }
        
        const sermao = rows[0];
        sermao.tags = sermao.tags ? JSON.parse(sermao.tags) : [];
        
        res.json(sermao);
    } catch (err) {
        console.error('Erro ao carregar sermão:', err);
        res.status(500).json({ erro: err.message });
    }
});

// ATUALIZAR SERMÃO (verificar se pertence ao usuário)
app.put('/atualizar-sermao/:id', verificarAutenticacaoSermao, async (req, res) => {
    const { id } = req.params;
    const { titulo, referencia, conteudo, tags } = req.body;
    const userId = req.session.usuarioId;
    
    try {
        // Verificar se o sermão pertence ao usuário
        const check = await query(
            'SELECT id FROM sermoes WHERE id = ? AND user_id = ?', 
            [id, userId]
        );
        
        if (check.length === 0) {
            return res.status(403).json({ erro: 'Você não tem permissão para editar este sermão' });
        }
        
        await query(
            'UPDATE sermoes SET titulo = ?, referencia = ?, conteudo = ?, tags = ? WHERE id = ? AND user_id = ?', 
            [titulo, referencia, conteudo, JSON.stringify(tags || []), id, userId]
        );
        
        res.json({ sucesso: true });
    } catch (err) {
        console.error('Erro ao atualizar sermão:', err);
        res.status(500).json({ erro: err.message });
    }
});

// EXCLUIR SERMÃO (verificar se pertence ao usuário)
app.delete('/excluir-sermao/:id', verificarAutenticacaoSermao, async (req, res) => {
    const { id } = req.params;
    const userId = req.session.usuarioId;
    
    try {
        // Verificar se o sermão pertence ao usuário
        const check = await query(
            'SELECT id FROM sermoes WHERE id = ? AND user_id = ?', 
            [id, userId]
        );
        
        if (check.length === 0) {
            return res.status(403).json({ erro: 'Você não tem permissão para excluir este sermão' });
        }
        
        await query('DELETE FROM sermoes WHERE id = ? AND user_id = ?', [id, userId]);
        res.json({ sucesso: true });
    } catch (err) {
        console.error('Erro ao excluir sermão:', err);
        res.status(500).json({ erro: err.message });
    }
});

// ========== EXPLICAR TEMA PENTECOSTAL COM IA ==========
app.post('/explicar-tema', async (req, res) => {
    const { tema, livro, capitulo, versiculo, texto } = req.body;
    
    console.log('📥 Explicar tema:', { tema, livro, capitulo, versiculo });
    
    if (!tema) {
        return res.status(400).json({ erro: 'Tema é obrigatório' });
    }
    
    try {
        const prompt = `Você é um especialista na Bíblia de Estudo Pentecostal (Donald C. Stamps).

TEMA PENTECOSTAL: "${tema}"

VERSÍCULO RELACIONADO:
${livro} ${capitulo}:${versiculo} - "${texto}"

Por favor, explique este tema pentecostal de forma clara e didática, incluindo:
1. O que significa este tema na teologia pentecostal
2. Como ele se aplica ao versículo mencionado
3. Uma aplicação prática para a vida do cristão hoje
4. Referências bíblicas importantes sobre este tema

Responda em português, de forma pastoral e acessível. Use parágrafos curtos.`;

        const response = await axios.post('https://api.groq.com/openai/v1/chat/completions', {
            model: 'llama-3.3-70b-versatile',
            messages: [
                { 
                    role: 'system', 
                    content: 'Você é um especialista na Bíblia de Estudo Pentecostal, baseada na obra de Donald C. Stamps. Explique temas pentecostais de forma clara, bíblica e aplicável à vida cristã.' 
                },
                { role: 'user', content: prompt }
            ],
            temperature: 0.7,
            max_tokens: 1024
        }, {
            headers: {
                'Authorization': `Bearer ${process.env.GROQ_API_KEY}`,
                'Content-Type': 'application/json'
            }
        });
        
        const explicacao = response.data.choices[0].message.content;
        
        // Referências bíblicas comuns por tema
        const referenciasPorTema = {
            'Guerra Espiritual': 'Efésios 6:10-18; 2 Coríntios 10:3-5; 1 Pedro 5:8-9',
            'Dons Espirituais': '1 Coríntios 12:1-11; Romanos 12:6-8; Efésios 4:11-13',
            'Batismo no Espírito Santo': 'Atos 1:8; Atos 2:1-4; Atos 10:44-46; Atos 19:1-6',
            'Cura Divina': 'Tiago 5:14-15; Isaías 53:4-5; 1 Pedro 2:24',
            'Santidade': '1 Pedro 1:15-16; Romanos 12:1-2; Hebreus 12:14',
            'Missões': 'Mateus 28:18-20; Atos 1:8; Romanos 10:13-15',
            'Louvor e Adoração': 'Salmos 150; João 4:23-24; Efésios 5:19-20',
            'Oração': 'Mateus 6:5-15; Filipenses 4:6-7; 1 Tessalonicenses 5:17'
        };
        
        let referencias = referenciasPorTema[tema] || 'Consulte sua Bíblia para mais referências sobre este tema.';
        
        res.json({ 
            tema, 
            explicacao,
            referencias,
            versiculo: `${livro} ${capitulo}:${versiculo}`
        });
        
    } catch (error) {
        console.error('❌ Erro ao explicar tema:', error.message);
        res.status(500).json({ erro: error.message });
    }
});

// ========== BUSCAR VERSÍCULO ESPECÍFICO ==========
app.get('/buscar-versiculo', async (req, res) => {
    const { livro, capitulo, versiculo } = req.query;
    
    if (!livro || !capitulo || !versiculo) {
        return res.status(400).json({ erro: 'Parâmetros incompletos' });
    }
    
    try {
        // Buscar o ID do livro
        const bookRows = await query('SELECT id FROM book WHERE name = ? OR name LIKE ?', [livro, `%${livro}%`]);
        if (bookRows.length === 0) throw new Error('Livro não encontrado');
        const bookId = bookRows[0].id;
        
        // Buscar o versículo
        const verseRows = await query(`SELECT verse, text FROM verse_acf WHERE book_id = ? AND chapter = ? AND verse = ?`, 
            [bookId, capitulo, versiculo]);
        
        if (verseRows.length === 0) throw new Error('Versículo não encontrado');
        
        // Buscar o nome correto do livro
        const bookNameRows = await query('SELECT name FROM book WHERE id = ?', [bookId]);
        const nomeLivro = bookNameRows[0].name;
        
        res.json({ 
            livro: nomeLivro, 
            capitulo: capitulo, 
            versiculo: versiculo, 
            texto: verseRows[0].text 
        });
    } catch (err) {
        console.error('Erro em /buscar-versiculo:', err);
        res.status(500).json({ erro: err.message });
    }
});

// ========== AUTENTICAÇÃO DE USUÁRIOS ==========

// Middleware para verificar se está logado
function verificarAutenticacao(req, res, next) {
    if (req.session.usuarioId) {
        next();
    } else {
        res.status(401).json({ erro: 'Não autorizado. Faça login primeiro.' });
    }
}

// Rota: Registrar usuário
app.post('/registrar', async (req, res) => {
    const { nome, email, senha } = req.body;
    
    if (!nome || !email || !senha) {
        return res.status(400).json({ erro: 'Preencha todos os campos' });
    }
    
    try {
        // Verificar se email já existe
        const existing = await query('SELECT id FROM usuarios WHERE email = ?', [email]);
        if (existing.length > 0) {
            return res.status(400).json({ erro: 'Email já cadastrado' });
        }
        
        // Criptografar senha
        const senhaHash = await bcrypt.hash(senha, 10);
        
        // Inserir usuário
        await query('INSERT INTO usuarios (nome, email, senha) VALUES (?, ?, ?)', 
            [nome, email, senhaHash]);
        
        res.json({ sucesso: true, mensagem: 'Usuário registrado com sucesso!' });
    } catch (err) {
        res.status(500).json({ erro: err.message });
    }
});

// Rota: Login
app.post('/login', async (req, res) => {
    const { email, senha } = req.body;
    
    if (!email || !senha) {
        return res.status(400).json({ erro: 'Preencha email e senha' });
    }
    
    try {
        const usuarios = await query('SELECT * FROM usuarios WHERE email = ?', [email]);
        
        if (usuarios.length === 0) {
            return res.status(401).json({ erro: 'Email ou senha incorretos' });
        }
        
        const usuario = usuarios[0];
        const senhaValida = await bcrypt.compare(senha, usuario.senha);
        
        if (!senhaValida) {
            return res.status(401).json({ erro: 'Email ou senha incorretos' });
        }
        
        // Salvar na sessão
        req.session.usuarioId = usuario.id;
        req.session.usuarioNome = usuario.nome;
        req.session.usuarioEmail = usuario.email;
        
        res.json({ 
            sucesso: true, 
            usuario: { id: usuario.id, nome: usuario.nome, email: usuario.email }
        });
    } catch (err) {
        res.status(500).json({ erro: err.message });
    }
});

// Rota: Logout
app.post('/logout', (req, res) => {
    console.log('📥 Logout solicitado');
    
    req.session.destroy((err) => {
        if (err) {
            console.error('❌ Erro ao destruir sessão:', err);
            return res.status(500).json({ erro: 'Erro ao fazer logout' });
        }
        
        console.log('✅ Sessão destruída');
        res.clearCookie('connect.sid');
        res.json({ sucesso: true });
    });
});

// Rota: Verificar se está logado
app.get('/sessao', (req, res) => {
    if (req.session.usuarioId) {
        res.json({ 
            logado: true, 
            usuario: { 
                id: req.session.usuarioId, 
                nome: req.session.usuarioNome, 
                email: req.session.usuarioEmail 
            } 
        });
    } else {
        res.json({ logado: false });
    }
});

// ---------- ESTÁTICOS ----------
app.use(express.static('public'));

// ---------- INICIAR SERVIDOR ----------
app.listen(port, () => {
    console.log(`🚀 Servidor rodando em http://localhost:${port}`);
});