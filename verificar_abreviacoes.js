const fs = require('fs');
const path = require('path');

const versoes = ['acf', 'aa', 'nvi'];

console.log(' VERIFICANDO ABREVIAÇÕES NOS ARQUIVOS JSON\n');

versoes.forEach(versao => {
    const jsonPath = path.join(__dirname, 'json', `${versao}.json`);
    
    if (!fs.existsSync(jsonPath)) {
        console.log(`❌ ${versao}.json não encontrado`);
        return;
    }

    console.log(`\n📖 ${versao.toUpperCase()}.json:`);
    
    let jsonContent = fs.readFileSync(jsonPath, 'utf8');
    jsonContent = jsonContent.replace(/^\uFEFF/, '').trim();
    
    const data = JSON.parse(jsonContent);
    
    const abreviacoes = data.map(livro => livro.abbrev);
    
    console.log(`   Total de livros: ${abreviacoes.length}`);
    console.log(`   Abreviações:`, abreviacoes.join(', '));
});

console.log('\n✅ Verificação concluída!');