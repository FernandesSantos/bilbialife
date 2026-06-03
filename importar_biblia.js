const sqlite3 = require('sqlite3').verbose();
const mysql = require('mysql2/promise');
const path = require('path');
require('dotenv').config();

const sqlitePath = path.join(__dirname, 'biblia.db');

async function recuperar() {
    let sqliteDb, mysqlConn;
    try {
        console.log('🔄 RECUPERANDO SERMÕES DO SQLITE\n');
        console.log('='.repeat(60));
        
        // Conectar SQLite
        console.log('📦 Abrindo biblia.db...');
        sqliteDb = new sqlite3.Database(sqlitePath);
        console.log('✅ SQLite aberto');
        
        // Conectar MySQL
        console.log('\n🔌 Conectando ao MySQL...');
        mysqlConn = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || '',
            database: process.env.DB_NAME || 'biblialife'
        });
        console.log('✅ MySQL conectado');
        
        // Verificar estrutura do SQLite
        console.log('\n📋 Estrutura da tabela sermoes no SQLite:');
        const colInfo = await new Promise((resolve, reject) => {
            sqliteDb.all("PRAGMA table_info(sermoes)", (err, rows) => {
                if (err) reject(err);
                else resolve(rows);
            });
        });
        colInfo.forEach(c => console.log(`   ${c.name} (${c.type})`));
        
        // Ler sermões do SQLite
        const sermoes = await new Promise((resolve, reject) => {
            sqliteDb.all('SELECT * FROM sermoes', (err, rows) => {
                if (err) reject(err);
                else resolve(rows);
            });
        });
        
        console.log(`\n📝 ${sermoes.length} sermões encontrados no SQLite`);
        
        if (sermoes.length === 0) {
            console.log('⚠️  Nenhum sermão para recuperar');
            return;
        }
        
        // Verificar estrutura do MySQL
        console.log('\n📋 Estrutura da tabela sermoes no MySQL:');
        const [colsMySQL] = await mysqlConn.execute('DESCRIBE sermoes');
        colsMySQL.forEach(c => console.log(`   ${c.Field} (${c.Type})`));
        
        // Inserir cada sermão
        let inseridos = 0;
        let erros = 0;
        
        console.log('\n📥 Inserindo sermões...');
        for (const s of sermoes) {
            try {
                const titulo = s.titulo || s.title || 'Sermão sem título';
                const conteudo = s.conteudo || s.content || '';
                const referencia = s.referencia || s.reference || '';
                const user_id = s.user_id || 1;
                const tags = s.tags || '[]';
                
                // Verificar se já existe (evitar duplicata)
                const [exists] = await mysqlConn.execute(
                    'SELECT id FROM sermoes WHERE titulo = ? AND user_id = ?',
                    [titulo, user_id]
                );
                
                if (exists.length > 0) {
                    console.log(`   ⏭️  "${titulo}" já existe no MySQL`);
                    continue;
                }
                
                await mysqlConn.execute(
                    `INSERT INTO sermoes (titulo, conteudo, referencia, user_id, tags) 
                     VALUES (?, ?, ?, ?, ?)`,
                    [titulo, conteudo, referencia, user_id, tags]
                );
                inseridos++;
                console.log(`   ✅ "${titulo}" inserido`);
            } catch(e) {
                erros++;
                console.log(`   ❌ Erro: "${s.titulo || 'desconhecido'}" - ${e.message}`);
            }
        }
        
        // Verificar resultado final
        const [total] = await mysqlConn.execute('SELECT COUNT(*) as total FROM sermoes');
        
        console.log('\n' + '='.repeat(60));
        console.log('✅ RECUPERAÇÃO CONCLUÍDA!');
        console.log(`   📝 Inseridos: ${inseridos}`);
        console.log(`   ️  Erros: ${erros}`);
        console.log(`   📊 Total no MySQL: ${total[0].total}`);
        
    } catch(e) {
        console.error('\n❌ Erro:', e.message);
        console.error(e);
    } finally {
        if (sqliteDb) sqliteDb.close();
        if (mysqlConn) await mysqlConn.end();
        console.log('\n🔌 Conexões fechadas.');
    }
}

recuperar();