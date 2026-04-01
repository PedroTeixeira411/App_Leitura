import type { Word } from '../types';

interface FinlandCity {
  name: string;
  wikiTitle?: string;
  description: string;
}

const FINLAND_CITIES: FinlandCity[] = [
  { name: 'Helsinki', description: 'Helsinki é a capital da Finlândia e combina arquitetura moderna, design nórdico e zonas costeiras muito ativas junto ao Mar Báltico.' },
  { name: 'Espoo', description: 'Espoo faz parte da grande área de Helsinki e destaca-se por centros de tecnologia, universidades e vastas áreas verdes.' },
  { name: 'Tampere', description: 'Tampere cresceu com a indústria entre dois lagos e hoje é uma cidade cultural, com museus e ambiente jovem.' },
  { name: 'Vantaa', description: 'Vantaa é essencial para as ligações internacionais da Finlândia, por acolher o principal aeroporto do país.' },
  { name: 'Oulu', description: 'Oulu, no norte, é conhecida pela inovação tecnológica, investigação universitária e forte vida comunitária no inverno.' },
  { name: 'Turku', description: 'Turku foi a antiga capital finlandesa e preserva um património histórico marcante, incluindo o seu castelo medieval.' },
  { name: 'Jyväskylä', wikiTitle: 'Jyväskylä', description: 'Jyväskylä é um polo universitário importante e tem forte ligação ao legado arquitetónico de Alvar Aalto.' },
  { name: 'Kuopio', description: 'Kuopio é famosa pelas paisagens de lagos, pela natureza envolvente e por tradições gastronómicas regionais.' },
  { name: 'Lahti', description: 'Lahti é referência nacional em desportos de inverno e investe bastante em sustentabilidade urbana.' },
  { name: 'Pori', description: 'Pori recebe um reconhecido festival internacional de jazz e combina cultura urbana com costa e praia no verão.' },
  { name: 'Kouvola', description: 'Kouvola é um nó ferroviário estratégico no sudeste da Finlândia e tem boa ligação para várias regiões.' },
  { name: 'Joensuu', description: 'Joensuu é uma cidade universitária da Carélia do Norte, conhecida pelo ambiente estudantil e pela proximidade com a natureza.' },
  { name: 'Lappeenranta', description: 'Lappeenranta situa-se junto ao lago Saimaa e é muito procurada para turismo de natureza e atividades na água.' },
  { name: 'Hämeenlinna', wikiTitle: 'Hämeenlinna', description: 'Hämeenlinna é conhecida pelo castelo medieval e por estar associada ao compositor Jean Sibelius.' },
  { name: 'Vaasa', description: 'Vaasa tem forte herança bilingue finlandês-sueco e acesso ao arquipélago de Kvarken, uma área natural única.' },
  { name: 'Seinäjoki', wikiTitle: 'Seinäjoki', description: 'Seinäjoki destaca-se pela arquitetura contemporânea e por eventos musicais de grande escala.' },
  { name: 'Rovaniemi', description: 'Rovaniemi, na Lapónia, é a principal porta de entrada para o norte e é famosa pelo turismo de inverno.' },
  { name: 'Mikkeli', description: 'Mikkeli, na região dos lagos, tem relevância histórico-militar e um estilo de vida muito ligado à natureza.' },
  { name: 'Porvoo', description: 'Porvoo encanta pelo centro histórico, com casas coloridas junto ao rio e ruas antigas muito bem preservadas.' },
  { name: 'Salo', description: 'Salo ficou conhecida pela indústria de telecomunicações e hoje procura diversificar a sua economia local.' },
  { name: 'Kotka', description: 'Kotka é uma cidade costeira com forte identidade marítima, parques e museus ligados ao mar.' },
  { name: 'Kokkola', description: 'Kokkola preserva um centro antigo em madeira e mantém viva uma longa tradição comercial marítima.' },
  { name: 'Hyvinkää', wikiTitle: 'Hyvinkää', description: 'Hyvinkää é uma cidade em crescimento na região de Uusimaa, com boa infraestrutura e qualidade de vida.' },
  { name: 'Järvenpää', wikiTitle: 'Järvenpää', description: 'Järvenpää é reconhecida pela sua ligação histórica a artistas e compositores finlandeses, com forte vida cultural.' },
  { name: 'Lohja', description: 'Lohja é conhecida pelas grutas de calcário, lagos e paisagens naturais muito apreciadas na região.' },
  { name: 'Rauma', description: 'Rauma tem um centro histórico em madeira classificado como património mundial e um forte sentido de tradição.' },
  { name: 'Kajaani', description: 'Kajaani é um centro regional importante no centro-norte do país, com foco em serviços e educação.' },
  { name: 'Savonlinna', description: 'Savonlinna é famosa pelo castelo Olavinlinna e pelo festival de ópera, que atrai visitantes de várias partes do mundo.' },
  { name: 'Nokia', description: 'Nokia deu nome a uma das marcas finlandesas mais conhecidas e continua ligada à história tecnológica do país.' },
  { name: 'Kemi', description: 'Kemi é conhecida pelo castelo de neve e por experiências de inverno no litoral do norte da Finlândia.' },
  { name: 'Tornio', description: 'Tornio localiza-se na fronteira com a Suécia e tem um perfil internacional e comercial muito marcado.' },
  { name: 'Iisalmi', description: 'Iisalmi destaca-se pela indústria de bebidas, zonas rurais e belas paisagens lacustres.' },
  { name: 'Imatra', description: 'Imatra é conhecida pelas rápidas de Imatrankoski e pela importância da energia hídrica na sua história.' },
  { name: 'Raahe', description: 'Raahe combina tradição marítima, indústria e um centro urbano histórico junto à costa.' },
  { name: 'Sastamala', description: 'Sastamala é valorizada pela tradição literária, pelo ambiente tranquilo e pela vida comunitária local.' },
  { name: 'Ylivieska', description: 'Ylivieska funciona como centro comercial e de serviços para várias localidades do oeste finlandês.' },
  { name: 'Varkaus', description: 'Varkaus tem uma história industrial ligada ao papel e à metalurgia, mantendo ainda esse perfil económico.' },
  { name: 'Riihimäki', wikiTitle: 'Riihimäki', description: 'Riihimäki é um importante nó de transportes no sul da Finlândia, com boas ligações ferroviárias.' },
  { name: 'Raisio', description: 'Raisio, perto de Turku, é conhecida pela indústria alimentar e por ser uma cidade residencial ativa.' },
  { name: 'Kemijärvi', wikiTitle: 'Kemijärvi', description: 'Kemijärvi, na Lapónia, é rodeada de florestas e lagos e oferece um forte contacto com a natureza.' },
  { name: 'Naantali', description: 'Naantali é um destino costeiro muito popular no verão, com porto, turismo e ambiente histórico.' },
  { name: 'Mariehamn', description: 'Mariehamn é a capital das Ilhas Aland e destaca-se pela identidade marítima e cultura escandinava.' },
  { name: 'Hanko', description: 'Hanko é a cidade mais a sul da Finlândia, conhecida pelas praias, porto e clima relativamente ameno.' },
  { name: 'Rovaniemi', description: 'Rovaniemi é um centro estratégico da Lapónia para turismo, natureza ártica e auroras boreais.' },
  { name: 'Kuusamo', description: 'Kuusamo é muito procurada para desportos de neve, trilhos naturais e turismo de aventura.' },
  { name: 'Kaarina', description: 'Kaarina, na área de Turku, combina zonas residenciais modernas com boas condições para famílias.' },
  { name: 'Kerava', description: 'Kerava integra a área metropolitana e combina indústria leve, serviços e habitação.' },
  { name: 'Pirkkala', description: 'Pirkkala, junto a Tampere, beneficia de boa mobilidade e desenvolvimento urbano equilibrado.' },
  { name: 'Sipoo', description: 'Sipoo cresce rapidamente no sul da Finlândia, mantendo ao mesmo tempo grandes zonas verdes.' },
  { name: 'Nurmijärvi', wikiTitle: 'Nurmijärvi', description: 'Nurmijärvi é valorizada pela tranquilidade, natureza e proximidade com Helsinki.' },
  { name: 'Kangasala', description: 'Kangasala é conhecida por miradouros e paisagens de lagos muito apreciadas na região de Pirkanmaa.' },
  { name: 'Ylöjärvi', wikiTitle: 'Ylöjärvi', description: 'Ylöjärvi, perto de Tampere, oferece equilíbrio entre vida urbana e natureza abundante.' },
  { name: 'Lempäälä', wikiTitle: 'Lempäälä', description: 'Lempäälä é uma localidade em crescimento, com boa qualidade de vida e forte ligação à região de Tampere.' },
  { name: 'Pietarsaari', wikiTitle: 'Jakobstad', description: 'Pietarsaari, também conhecida como Jakobstad, tem tradição bilingue e herança marítima relevante.' },
  { name: 'Raseborg', description: 'Raseborg é conhecida pelo património medieval, zonas costeiras e forte identidade histórica.' },
  { name: 'Sodankylä', wikiTitle: 'Sodankylä', description: 'Sodankylä, na Lapónia, é famosa pelo festival de cinema e pelo ambiente ártico.' },
  { name: 'Inari', description: 'Inari é um centro cultural importante do povo Sami e referência para a cultura indígena no norte finlandês.' },
  { name: 'Kittilä', wikiTitle: 'Kittilä', description: 'Kittilä destaca-se pela estação de esqui de Levi e pelo turismo de inverno na Lapónia.' },
];

const DESCRIPTION_CONTEXT = [
  ' No dia a dia, esta cidade mostra bem como a Finlândia consegue equilibrar desenvolvimento urbano, natureza e bem-estar social.',
  ' Para quem visita pela primeira vez, o ambiente local costuma impressionar pela organização, segurança e qualidade dos serviços públicos.',
  ' Ao explorar a cidade com calma, percebe-se uma identidade própria, com bairros distintos e forte valorização da comunidade local.',
  ' Esta cidade representa muito bem o estilo de vida finlandês, em que funcionalidade, respeito pelo espaço público e qualidade de vida andam juntos.',
  ' A experiência de conhecer esta cidade vai além dos pontos turísticos, porque a rotina local também revela bastante da cultura do país.',
  ' Em qualquer estação do ano, a cidade oferece uma combinação interessante entre vida cultural, atividades ao ar livre e paisagens marcantes.',
];

const DESCRIPTION_DETAILS = [
  ' Além disso, é comum encontrar eventos locais, mercados sazonais e atividades culturais que ajudam a compreender melhor a região.',
  ' O contraste entre verão e inverno também muda bastante o ritmo da cidade, criando experiências muito diferentes ao longo do ano.',
  ' Para estudantes e viajantes, é um lugar excelente para observar como inovação, educação e tradição convivem no contexto nórdico.',
  ' Outro ponto interessante é a relação próxima com lagos, florestas ou costa, que influencia a alimentação, o lazer e o estilo de vida.',
  ' Isso torna a cidade especialmente cativante para quem quer conhecer a Finlândia de forma mais autêntica e menos superficial.',
  ' Mesmo em visitas curtas, é fácil perceber porque esta localidade é frequentemente lembrada como um bom exemplo da vida urbana finlandesa.',
];

function getRichDescription(city: FinlandCity): string {
  const hash = city.name
    .split('')
    .reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const context = DESCRIPTION_CONTEXT[hash % DESCRIPTION_CONTEXT.length];
  const detail = DESCRIPTION_DETAILS[(hash * 3) % DESCRIPTION_DETAILS.length];
  return `${city.description}${context}${detail}`;
}

export function getRandomFinnishCityWords(count = 40): Word[] {
  const unique = [...new Map(FINLAND_CITIES.map((city) => [city.name, city])).values()];
  const shuffled = [...unique].sort(() => Math.random() - 0.5).slice(0, Math.min(count, unique.length));

  return shuffled.map((city, index) => ({
    id: String(index + 1),
    text: city.name,
    cityInfo: {
      description: getRichDescription(city),
      wikiTitle: city.wikiTitle || city.name,
    },
  }));
}
