require('dotenv').config();
const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'biblialife',
    port: process.env.DB_PORT || 3306
};

async function diagnosticar() {
    let connection;
    try {
        console.log('🔍 DIAGNÓSTICO COMPLETO\n');
        console.log('='.repeat(60));
        
        connection = await mysql.createConnection(dbConfig);
        
        // 1. Verificar o que tem no banco
        console.log('\n📊 1. ABREVIAÇÕES NO BANCO DE DADOS (tabela book):');
        console.log('-'.repeat(60));
        const [books] = await connection.execute('SELECT id, name, abbrev FROM book ORDER BY id');
        
        if (books.length === 0) {
            console.log('❌ Tabela book está VAZIA!');
        } else {
            console.log(`Total: ${books.length} livros\n`);
            books.forEach(b => {
                console.log(`  ID ${b.id.toString().padStart(2)}: "${b.abbrev}" → ${b.name}`);
            });
        }
        
        // 2. Verificar o que tem nos JSONs
        console.log('\n\n📚 2. ABREVIAÇÕES NOS ARQUIVOS JSON:');
        console.log('-'.repeat(60));
        
        const versoes = ['acf', 'aa', 'nvi'];
        const abreviacoesJSON = new Set();
        
        for (const versao of versoes) {
            const jsonPath = path.join(__dirname, 'json', `${versao}.json`);
            if (!fs.existsSync(jsonPath)) {
                console.log(`⚠️  ${versao}.json não encontrado`);
                continue;
            }
            
            let content = fs.readFileSync(jsonPath, 'utf8');
            if (content.charCodeAt(0) === 0xFEFF) content = content.slice(1);
            content = content.replace(/^\uFEFF/, '').trim();
            
            const data = JSON.parse(content);
            console.log(`\n${versao.toUpperCase()}.json (${data.length} livros):`);
            
            data.forEach(livro => {
                const abbrev = livro.abbrev;
                abreviacoesJSON.add(abbrev);
                const codes = abbrev.split('').map(c => c.charCodeAt(0).toString(16)).join(' ');
                console.log(`  "${abbrev}" (códigos: ${codes})`);
            });
        }
        
        // 3. Comparar
        console.log('\n\n🔎 3. COMPARAÇÃO BANCO vs JSON:');
        console.log('-'.repeat(60));
        
        const abreviacoesBanco = new Set(books.map(b => b.abbrev));
        
        console.log('\n✅ Estão no banco mas NÃO nos JSONs:');
        abreviacoesBanco.forEach(ab => {
            if (!abreviacoesJSON.has(ab)) {
                console.log(`  - "${ab}"`);
            }
        });
        
        console.log('\n❌ Estão nos JSONs mas NÃO no banco:');
        abreviacoesJSON.forEach(ab => {
            if (!abreviacoesBanco.has(ab)) {
                const codes = ab.split('').map(c => c.charCodeAt(0).toString(16)).join(' ');
                console.log(`  - "${ab}" (códigos: ${codes})`);
            }
        });
        
        console.log('\n\n📋 4. BUSCA ESPECÍFICA POR "ATOS":');
        console.log('-'.repeat(60));
        
        // Buscar no banco
        const [atosBanco] = await connection.execute("SELECT * FROM book WHERE name LIKE '%Atos%' OR abbrev LIKE '%ato%'");
        console.log('No banco:');
        if (atosBanco.length === 0) {
            console.log('  ❌ NÃO ENCONTRADO!');
        } else {
            atosBanco.forEach(b => {
                const codes = b.abbrev.split('').map(c => c.charCodeAt(0).toString(16)).join(' ');
                console.log(`  ✅ ID ${b.id}: "${b.abbrev}" (códigos: ${codes}) → ${b.name}`);
            });
        }
        
        // Buscar nos JSONs
        console.log('\nNos JSONs:');
        for (const versao of versoes) {
            const jsonPath = path.join(__dirname, 'json', `${versao}.json`);
            if (!fs.existsSync(jsonPath)) continue;
            
            let content = fs.readFileSync(jsonPath, 'utf8');
            if (content.charCodeAt(0) === 0xFEFF) content = content.slice(1);
            content = content.replace(/^\uFEFF/, '').trim();
            
            const data = JSON.parse(content);
            const atos = data.find(l => l.abbrev.includes('ato') || l.abbrev === 'at' || l.abbrev === 'atos');
            
            if (atos) {
                const codes = atos.abbrev.split('').map(c => c.charCodeAt(0).toString(16)).join(' ');
                console.log(`  ${versao.toUpperCase()}: "${atos.abbrev}" (códigos: ${codes})`);
            } else {
                console.log(`  ${versao.toUpperCase()}: ❌ NÃO ENCONTRADO`);
            }
        }
        
        console.log('\n' + '='.repeat(60));
        console.log('🏁 DIAGNÓSTICO CONCLUÍDO');
        
    } catch (error) {
        console.error('❌ Erro:', error.message);
    } finally {
        if (connection) await connection.end();
    }
}

diagnosticar();