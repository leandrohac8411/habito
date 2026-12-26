// Adiciona um lote de notas de estudo ao study.json, sem sobrescrever chaves existentes.
// Uso: node scripts/lote-estudo.mjs
import {readFileSync, writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {join, dirname} from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'public');
const studyPath = join(root, 'study', 'v1', 'study.json');
const study = JSON.parse(readFileSync(studyPath, 'utf8'));

const lote = {
  'GEN:22': {
    intro: 'Este capítulo mostra uma fé posta à prova. Deus pede a Abraão que ofereça Isaque, o filho da promessa, e o texto acompanha cada passo da caminhada até o monte.\n\nO que mais chama a atenção é o silêncio de Abraão: ele responde com obediência e confiança, sem explicar o que vai acontecer.',
    notes: [
      {verse: 8, title: 'Deus proverá', text: 'Isaque pergunta onde está o cordeiro. Abraão responde que Deus proverá. A frase vira um dos nomes mais conhecidos de Deus na história de Israel.'},
      {verse: 12, title: 'Agora sei', text: 'O anjo diz que agora Deus sabe que Abraão o teme. A prova não era para Deus descobrir algo, mas para revelar até onde a fé de Abraão tinha chegado.'},
      {verse: 14, title: 'O Senhor proverá', text: 'Abraão dá ao lugar o nome de “O Senhor proverá”. O texto registra a memória do momento, para que a provisão de Deus não seja esquecida.'}
    ],
    curiosity: {title: 'Um carneiro preso', text: 'O carneiro aparece preso pelos chifres em um arbusto. A provisão chega exatamente no ponto em que a obediência já estava completa.'}
  },
  'EXO:14': {
    intro: 'O povo está entre o mar e o exército do Faraó. Não há saída pelos meios humanos, e o capítulo mostra Deus abrindo caminho onde parecia não haver nenhum.',
    notes: [
      {verse: 13, title: 'Não temais', text: 'Moisés pede que o povo fique firme e veja o livramento do Senhor. Antes de qualquer milagre, vem a ordem de não ter medo.'},
      {verse: 14, title: 'O Senhor pelejará', text: 'A frase ensina que a batalha não é do povo. Ele precisa apenas se manter em silêncio e confiar.'},
      {verse: 21, title: 'Vento forte', text: 'Um vento forte sopra a noite toda e abre o mar. A natureza aparece como instrumento nas mãos de Deus.'}
    ],
    curiosity: {title: 'Do medo à canção', text: 'Logo depois da travessia, Miriã toma um pandeiro e canta. O texto mostra como o livramento transforma o medo em louvor.'}
  },
  'JOS:1': {
    intro: 'Moisés morreu, e Josué assume a liderança de um povo que precisa atravessar o Jordão. O capítulo fala de coragem, mas coragem que nasce da Palavra e não da própria força.',
    notes: [
      {verse: 5, title: 'Não te deixarei', text: 'Deus promete estar com Josué como esteve com Moisés. A promessa é pessoal e também é para o povo inteiro.'},
      {verse: 9, title: 'Esforça-te e tem bom ânimo', text: 'A ordem se repete como um chamado. A coragem é pedida em meio a um desafio real, não em uma situação fácil.'}
    ],
    curiosity: {title: 'A Lei na boca', text: 'O texto manda que o livro da Lei não se aparte da boca de Josué. Meditar, ali, significa repetir e pensar até que a palavra molde as decisões.'}
  },
  'PSA:27': {
    intro: 'Um salmo de confiança que começa com perguntas fortes e termina com uma ordem simples: esperar no Senhor. A oração passa do medo para a segurança sem fingir que o perigo não existe.',
    notes: [
      {verse: 1, title: 'Luz e salvação', text: 'O salmista declara que o Senhor é sua luz e sua salvação. Ele começa afirmando quem é Deus, antes de falar do que enfrenta.'},
      {verse: 4, title: 'Uma coisa peço', text: 'O desejo central não é uma vitória específica, mas habitar na presença de Deus. A intimidade aparece como a maior necessidade da alma.'},
      {verse: 14, title: 'Espera no Senhor', text: 'O salmo termina com uma instrução repetida: espere, tenha coragem e espere no Senhor. A espera aparece como parte da fé, não como falta de ação.'}
    ],
    curiosity: {title: 'Uma oração que muda de tom', text: 'O salmo começa com perguntas de medo e termina com confiança. O movimento mostra que a oração pode levar a alma de um lugar ao outro.'}
  },
  'ISA:40': {
    intro: 'O livro muda de tom e começa a falar de consolo. O capítulo anuncia que o sofrimento do povo tem fim e que o Deus eterno não se cansa.',
    notes: [
      {verse: 1, title: 'Consolai', text: 'A primeira palavra é um pedido de consolo. Depois de tempos difíceis, a mensagem começa com ternura.'},
      {verse: 8, title: 'Permanece para sempre', text: 'Tudo o que é humano murcha, mas a palavra de Deus permanece. O contraste dá estabilidade a quem está cansado.'},
      {verse: 31, title: 'Renovar as forças', text: 'Quem espera no Senhor recebe novas forças. A imagem das asas de águia mostra uma renovação que eleva, sem tirar o cansaço da vida real.'}
    ],
    curiosity: {title: 'Voz no deserto', text: 'O capítulo abre com uma voz que pede preparar o caminho no deserto. A passagem foi lida no Novo Testamento como anúncio da chegada de João Batista.'}
  },
  'MAT:5': {
    intro: 'Aqui começa o Sermão do Monte. Jesus reúne uma multidão e descreve o tipo de vida que pertence ao Reino, começando pelas bem-aventuranças.',
    notes: [
      {verse: 3, title: 'Pobres de espírito', text: 'A primeira bem-aventurança fala de quem reconhece a própria necessidade. Ela abre o sermão com humildade, não com força.'},
      {verse: 14, title: 'Vós sois a luz', text: 'Jesus diz aos seus discípulos que são a luz do mundo. A identidade vem antes da missão: primeiro o que você é, depois o que você faz.'},
      {verse: 16, title: 'Que brilhe a vossa luz', text: 'A luz deve aparecer nas boas obras, e não para chamar atenção para si. O alvo é que o Pai seja glorificado.'}
    ],
    curiosity: {title: 'Uma cidade no monte', text: 'Jesus compara seus seguidores a uma cidade sobre um monte. Em Israel, uma cidade assim era visível de longe, e isso dava sentido à imagem.'}
  },
  'JHN:1': {
    intro: 'O evangelho começa antes de Gênesis. João apresenta Jesus como a Palavra que estava com Deus desde o princípio e que se tornou carne para habitar entre as pessoas.',
    notes: [
      {verse: 1, title: 'No princípio', text: 'João usa a mesma abertura da Bíblia para dizer que Jesus não começou na manjedoura. Ele já existia com Deus antes de todas as coisas.'},
      {verse: 12, title: 'Filhos de Deus', text: 'Receber a Jesus dá o direito de ser filho de Deus. A filiação aparece como presente, e não como mérito.'},
      {verse: 14, title: 'Habitou entre nós', text: 'O verbo grego sugere uma tenda armada no meio do povo. Deus não fica distante: arma sua morada no meio da vida humana.'}
    ],
    curiosity: {title: 'A Palavra', text: 'O termo “Verbo” traduz “Logos”, que nos ambientes gregos e judaicos tinha o sentido de razão e expressão de Deus. João usa essa palavra para apresentar Jesus.'}
  },
  'ROM:8': {
    intro: 'Romanos 8 é um dos capítulos mais conhecidos sobre segurança em Deus. Paulo fala da vida no Espírito, da esperança da criação e do amor que nada consegue separar.',
    notes: [
      {verse: 28, title: 'Todas as coisas cooperam', text: 'Paulo afirma que Deus age nas coisas para o bem de quem o ama. A promessa não diz que tudo é bom, mas que nada fica sem propósito.'},
      {verse: 31, title: 'Se Deus é por nós', text: 'A pergunta é retórica: se Deus está do nosso lado, quem pode vencer? O texto transforma a dúvida em certeza.'},
      {verse: 38, title: 'Nada nos separará', text: 'Paulo lista morte, vida, anjos, poderes e o presente e o futuro. Nenhuma dessas forças pode separar o crente do amor de Deus em Cristo.'}
    ],
    curiosity: {title: 'Gemidos da criação', text: 'Paulo diz que a criação geme como em dores de parto. A imagem mostra que o sofrimento atual aponta para uma renovação que ainda vai acontecer.'}
  },
  '1CO:13': {
    intro: 'O capítulo do amor vem no meio de uma carta sobre dons espirituais. Paulo mostra que o dom sem amor perde o valor.',
    notes: [
      {verse: 4, title: 'O amor é paciente', text: 'Paulo descreve o amor por ações: paciência, bondade, humildade. A lista ajuda a reconhecer o amor no dia a dia, e não apenas nos sentimentos.'},
      {verse: 7, title: 'Tudo suporta', text: 'O amor suporta, crê, espera e tolera. Essas palavras mostram um amor que não desiste das pessoas quando elas falham.'},
      {verse: 13, title: 'Permanecem fé, esperança e amor', text: 'Paulo conclui que, entre as três, o amor é o maior. Ele é a única virtude que continua quando a fé vira visão e a esperança se cumpre.'}
    ],
    curiosity: {title: 'Espelho imperfeito', text: 'Paulo diz que vemos num espelho, de forma imperfeita. Os espelhos da época eram de metal polido e davam imagens pouco nítidas.'}
  },
  'PHP:4': {
    intro: 'Paulo escreve da prisão, mas o tom da carta é de alegria. O capítulo final reúne orientações práticas e uma das frases mais citadas sobre força e contentamento.',
    notes: [
      {verse: 6, title: 'Não andeis ansiosos', text: 'Em vez de viver preocupado, Paulo ensina a levar cada pedido a Deus com oração e gratidão. A ansiedade perde espaço quando a oração ganha lugar.'},
      {verse: 7, title: 'Paz que excede', text: 'A paz de Deus é descrita como algo que guarda o coração e a mente. Ela não depende de a situação mudar.'},
      {verse: 13, title: 'Tudo posso', text: 'A frase não fala de ter tudo o que se quer, mas de suportar qualquer circunstância com a força de Cristo. Paulo fala de contentamento vindo de dentro.'}
    ],
    curiosity: {title: 'Contentamento aprendido', text: 'Paulo diz que aprendeu a viver contente em toda situação. O verbo sugere aprendizado, como quem treina algo com o tempo.'}
  }
};

const problemas = [];
for (const key of Object.keys(lote)) {
  const [book, ch] = key.split(':');
  const rows = JSON.parse(readFileSync(join(root, 'bible', 'v1', 'BL', `${book}.json`), 'utf8'));
  const max = Math.max(...rows.filter(r => r.chapter === Number(ch)).map(r => r.verse_end));
  if (!Number.isFinite(max)) problemas.push(`${key}: capítulo não encontrado`);
  for (const n of lote[key].notes) if (n.verse > max) problemas.push(`${key}: versículo ${n.verse} não existe (máx ${max})`);
}
if (problemas.length) {
  console.error(problemas.join('\n'));
  process.exit(1);
}

const adicionadas = [];
const ignoradas = [];
for (const [key, valor] of Object.entries(lote)) {
  if (study[key]) {
    // Já havia só a introdução do livro: acrescenta notas e curiosidade, mantém a introdução.
    if (study[key].notes || study[key].curiosity) {
      ignoradas.push(key);
      continue;
    }
    study[key] = {intro: study[key].intro, ...valor, intro: study[key].intro};
    adicionadas.push(key + ' (notas acrescentadas)');
    continue;
  }
  study[key] = valor;
  adicionadas.push(key);
}
writeFileSync(studyPath, JSON.stringify(study, null, 2) + '\n');
console.log('adicionadas:', adicionadas.join(' '));
if (ignoradas.length) console.log('já existiam (não alteradas):', ignoradas.join(' '));
console.log('total de chaves:', Object.keys(study).length);
