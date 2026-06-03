const fs = require('fs');
const path = require('path');

// Mapeamento abreviação KJV → abreviação padrão
const kjvMap = {
    'Gen': 'gn', 'Exod': 'ex', 'Lev': 'lv', 'Num': 'nm', 'Deut': 'dt',
    'Josh': 'js', 'Judg': 'jz', 'Ruth': 'rt', '1Sam': '1sm', '2Sam': '2sm',
    '1Kgs': '1rs', '2Kgs': '2rs', '1Chr': '1cr', '2Chr': '2cr', 'Ezra': 'ed',
    'Neh': 'ne', 'Esth': 'et', 'Job': 'jó', 'Ps': 'sl', 'Prov': 'pv',
    'Eccl': 'ec', 'Song': 'ct', 'Isa': 'is', 'Jer': 'jr', 'Lam': 'lm',
    'Ezek': 'ez', 'Dan': 'dn', 'Hos': 'os', 'Joel': 'jl', 'Amos': 'am',
    'Obad': 'ob', 'Jonah': 'jn', 'Mic': 'mq', 'Nah': 'na', 'Hab': 'hc',
    'Zeph': 'sf', 'Hag': 'ag', 'Zech': 'zc', 'Mal': 'ml',
    'Matt': 'mt', 'Mark': 'mc', 'Luke': 'lc', 'John': 'jo', 'Acts': 'atos',
    'Rom': 'rm', '1Cor': '1co', '2Cor': '2co', 'Gal': 'gl', 'Eph': 'ef',
    'Phil': 'fp', 'Col': 'cl', '1Thess': '1ts', '2Thess': '2ts',
    '1Tim': '1tm', '2Tim': '2tm', 'Titus': 'tt', 'Phlm': 'fm', 'Heb': 'hb',
    'Jas': 'tg', '1Pet': '1pe', '2Pet': '2pe', '1John': '1jo', '2John': '2jo',
    '3John': '3jo', 'Jude': 'jd', 'Rev': 'ap'
};

// Ordem correta dos livros
const ordemLivros = [
    'Gen','Exod','Lev','Num','Deut','Josh','Judg','Ruth','1Sam','2Sam',
    '1Kgs','2Kgs','1Chr','2Chr','Ezra','Neh','Esth','Job','Ps','Prov',
    'Eccl','Song','Isa','Jer','Lam','Ezek','Dan','Hos','Joel','Amos',
    'Obad','Jonah','Mic','Nah','Hab','Zeph','Hag','Zech','Mal',
    'Matt','Mark','Luke','John','Acts','Rom','1Cor','2Cor','Gal','Eph',
    'Phil','Col','1Thess','2Thess','1Tim','2Tim','Titus','Phlm','Heb',
    'Jas','1Pet','2Pet','1John','2John','3John','Jude','Rev'
];

async function converterKJV() {
    console.log(' Convertendo KJV XML para JSON...\n');
    
    const xmlDir = path.join(__dirname, 'xml', 'kjv');
    const outputJson = path.join(__dirname, 'json', 'kjv.json');
    
    if (!fs.existsSync(xmlDir)) {
        console.error('❌ Pasta xml/kjv/ não encontrada!');
        console.log('   Procure em:', xmlDir);
        return;
    }
    
    const livros = [];
    
    for (const kjvName of ordemLivros) {
        const fileName = `kjv-${kjvName.toLowerCase()}.xml`;
        const filePath = path.join(xmlDir, fileName);
        
        if (!fs.existsSync(filePath)) {
            console.log(`⚠️  Arquivo não encontrado: ${fileName}`);
            continue;
        }
        
        const xmlContent = fs.readFileSync(filePath, 'utf8');
        
        // Extrair capítulos e versículos do XML
        const capitulos = [];
        const capRegex = /<cnum>(\d+)<\/cnum>([\s\S]*?)(?=<cnum>|<\/book>)/gi;
        let capMatch;
        
        while ((capMatch = capRegex.exec(xmlContent)) !== null) {
            const capituloTexto = capMatch[2];
            const versiculos = [];
            
            // Extrair versículos
            const verseRegex = /<vnum>\d+<\/vnum>\s*(.*?)(?=<vnum>|$)/g;
            let verseMatch;
            while ((verseMatch = verseRegex.exec(capituloTexto)) !== null) {
                const texto = verseMatch[1]
                    .replace(/<[^>]+>/g, '')  // Remove tags XML
                    .replace(/\s+/g, ' ')      // Normaliza espaços
                    .trim();
                if (texto) versiculos.push(texto);
            }
            
            if (versiculos.length > 0) {
                capitulos.push(versiculos);
            }
        }
        
        if (capitulos.length > 0) {
            livros.push({
                abbrev: kjvMap[kjvName] || kjvName.toLowerCase(),
                chapters: capitulos
            });
            console.log(`✅ ${kjvName} (${kjvMap[kjvName]}): ${capitulos.length} capítulos, ${capitulos.reduce((a, c) => a + c.length, 0)} versículos`);
        }
    }
    
    fs.writeFileSync(outputJson, JSON.stringify(livros, null, 2));
    
    const totalVersiculos = livros.reduce((total, livro) => {
        return total + livro.chapters.reduce((a, c) => a + c.length, 0);
    }, 0);
    
    console.log(`\n✅ KJV convertido! Total: ${totalVersiculos} versículos`);
    console.log(`📁 Arquivo salvo em: ${outputJson}`);
}

converterKJV();