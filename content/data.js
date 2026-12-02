/* =====================================================================
   AMARAV — CONTEÚDO DO SITE
   ---------------------------------------------------------------------
   Edite SÓ este arquivo para atualizar documentos, diretoria, avisos,
   FAQ, guia e contatos. O layout lê tudo daqui.

   Regras:
   • Valores no formato "[[CAMPO]]" são pendências: o site mostra um
     estado "em breve" elegante no lugar e nunca exibe o texto cru.
   • Datas sempre no formato AAAA-MM-DD (ex.: "2026-03-15").
   • Ao publicar de verdade, troque config.modoRevisao para false
     (esconde as etiquetas "revisar" e as simulações de formulário).
   ===================================================================== */

window.AMARAV = {
  config: {
    // true = mostra etiquetas "revisar"/pendências na página (fase de validação)
    modoRevisao: true,
  },

  /* ---------- Dados institucionais (confirmados) ---------- */
  org: {
    nome: "AMARAV – Associação de Moradores e Amigos do Residencial Atlântica Ville",
    sigla: "AMARAV",
    cnpj: "51.076.186/0001-01",
    fundacao: "2023-06-16",
    situacao: "Ativa",
    sede: "Vitória (ES)",

    /* ---------- Pendentes ---------- */
    endereco: "[[ENDERECO_COMPLETO]]",
    bairro: "[[BAIRRO]]",
    cep: "[[CEP]]",
    whatsapp: "[[WHATSAPP]]",          // só números com DDI+DDD, ex.: "5527999999999"
    email: "[[EMAIL]]",
    instagram: "[[INSTAGRAM]]",        // URL completa do perfil
    horario: "[[HORARIO_ATENDIMENTO]]",
    linkAssociacao: "[[LINK_FORMULARIO_ASSOCIACAO]]",
    endpointFormulario: "[[ENDPOINT_FORM]]", // ex.: https://formspree.io/f/xxxx
    mensagemWhatsapp: "Olá, AMARAV! Sou morador(a) do Residencial Atlântica Ville e gostaria de falar com a associação.",
  },

  /* ---------- Central de documentos ---------- */
  documentos: [
    {
      icone: "file-text",
      titulo: "Estatuto social",
      descricao: "As regras da associação: objetivos, direitos e deveres dos associados, como funcionam as assembleias e a diretoria.",
      acao: "Baixar estatuto",
      url: "[[LINK_ESTATUTO]]",
      formato: "PDF",
      tamanho: "[[TAMANHO_ESTATUTO]]",
      atualizado: "[[DATA_ATUALIZACAO_ESTATUTO]]",
    },
    {
      icone: "clipboard-list",
      titulo: "Atas das assembleias",
      descricao: "O registro oficial do que foi discutido e decidido em cada assembleia.",
      acao: "Ver atas",
      url: "[[LINK_ATAS]]",
      formato: "PDF",
      tamanho: "[[TAMANHO_ATAS]]",
      atualizado: "[[DATA_ATUALIZACAO_ATAS]]",
    },
    {
      icone: "receipt",
      titulo: "Prestação de contas",
      descricao: "Quanto entrou, quanto saiu e onde o dinheiro foi aplicado, período a período.",
      acao: "Ver prestação de contas",
      url: "[[LINK_PRESTACAO_CONTAS]]",
      formato: "PDF",
      tamanho: "[[TAMANHO_PRESTACAO_CONTAS]]",
      atualizado: "[[DATA_ATUALIZACAO_PRESTACAO_CONTAS]]",
    },
    {
      icone: "calendar",
      titulo: "Calendário de assembleias",
      descricao: "Datas previstas das próximas assembleias ordinárias e extraordinárias.",
      acao: "Ver calendário",
      url: "#agenda",               // link interno: aponta para a seção Agenda
      formato: "Nesta página",
      tamanho: "",
      atualizado: "[[DATA_ATUALIZACAO_CALENDARIO]]",
    },
    {
      icone: "id-card",
      titulo: "Dados cadastrais (CNPJ)",
      descricao: "Comprovante de inscrição e situação cadastral, emitido no site oficial da Receita Federal.",
      acao: "Consultar na Receita Federal",
      url: "https://solucoes.receita.fazenda.gov.br/servicos/cnpjreva/cnpjreva_solicitacao.asp",
      formato: "Site oficial",
      tamanho: "",
      atualizado: "",               // consulta em tempo real, não tem data
    },
  ],

  /* ---------- Diretoria ----------
     Exemplo de membro (só publique com autorização da pessoa):
     { nome: "Nome Sobrenome", cargo: "Presidente", foto: "assets/img/diretoria/nome.webp" }
  */
  diretoria: {
    mandato: "[[MANDATO_DIRETORIA]]",   // ex.: "2025–2027"
    membros: [],
  },

  /* ---------- Próxima assembleia ----------
     Deixe null se não houver assembleia marcada.
     Exemplo:
     { data: "2027-02-20", horario: "19h", local: "Salão de festas",
       tipo: "Assembleia ordinária", pauta: ["Prestação de contas 2026", "Eleição da diretoria"],
       edital: "https://..." }
  */
  proximaAssembleia: null,

  /* ---------- Avisos e comunicados ----------
     Mais recentes primeiro. Exemplo:
     { data: "2026-11-30", titulo: "Manutenção da iluminação", texto: "…", categoria: "Zeladoria" }
  */
  avisos: [],

  /* ---------- Guia do morador ---------- */
  guia: [
    {
      pergunta: "O que é uma associação de moradores?",
      resposta: [
        "É uma organização sem fins lucrativos formada por pessoas que vivem (ou têm ligação) em um mesmo lugar e querem cuidar dele juntas.",
        "Ela tem CNPJ, segue um <strong>estatuto</strong> (o “regulamento” da associação) e toma as decisões importantes em <strong>assembleia</strong>, com a participação dos associados.",
        "Participar é uma escolha: ninguém é obrigado a se associar.",
      ],
    },
    {
      pergunta: "Associação × condomínio: qual a diferença?",
      resposta: [
        "<strong>Condomínio</strong> administra as áreas que pertencem a todos os proprietários, segue a convenção do condomínio e tem um síndico. A taxa condominial é obrigatória para os condôminos.",
        "<strong>Associação</strong> reúne quem quiser participar para representar os interesses da comunidade, propor melhorias e dialogar com o poder público. A adesão é voluntária.",
        "Uma não substitui a outra: elas podem existir lado a lado e trabalhar em parceria.",
      ],
    },
    {
      pergunta: "Como funciona uma assembleia?",
      resposta: [
        "É a reunião em que os associados discutem e votam as decisões importantes.",
        "Ela é <strong>convocada</strong> com antecedência por um <strong>edital</strong>, que informa data, local e <strong>pauta</strong> (os assuntos que serão tratados).",
        "Para valer, precisa de um número mínimo de presentes, chamado <strong>quórum</strong>, definido no estatuto. Tudo o que é decidido fica registrado em uma <strong>ata</strong>.",
      ],
    },
    {
      pergunta: "Como propor um assunto para a pauta?",
      resposta: [
        "Envie sua proposta por escrito à diretoria (pelo formulário de contato ou WhatsApp), explicando o tema e o motivo.",
        "Faça isso com antecedência, para que o assunto entre no edital da próxima assembleia.",
        "Pela lei, um quinto (1/5) dos associados também pode pedir a convocação de uma assembleia. Os detalhes estão no estatuto.",
      ],
    },
    {
      pergunta: "Como acompanhar as contas da associação?",
      resposta: [
        "A <strong>prestação de contas</strong> mostra tudo o que entrou e saiu do caixa, com comprovantes. Ela é apresentada aos associados e publicada na seção Transparência.",
        "Se o estatuto prever um <strong>conselho fiscal</strong>, é ele quem confere as contas antes da aprovação.",
        "Ficou com dúvida? Você pode pedir esclarecimentos à diretoria a qualquer momento.",
      ],
    },
    {
      pergunta: "Pequeno glossário",
      resposta: [
        "<strong>Ata:</strong> documento que registra o que aconteceu e o que foi decidido em uma reunião.",
        "<strong>Edital de convocação:</strong> aviso oficial que chama os associados para a assembleia.",
        "<strong>Quórum:</strong> número mínimo de pessoas para a reunião ou votação valer.",
        "<strong>Mandato:</strong> período em que a diretoria eleita fica no cargo.",
      ],
    },
  ],

  /* ---------- Perguntas frequentes (também geram o JSON-LD FAQPage) ---------- */
  faq: [
    {
      pergunta: "Sou obrigado(a) a me associar?",
      resposta: "Não. A associação é voluntária. Você pode participar quando quiser e se desligar quando quiser, seguindo o que diz o estatuto.",
    },
    {
      pergunta: "Como faço para me associar?",
      resposta: "Preencha o formulário de associação (botão “Associe-se” no topo da página). A diretoria confirma seu cadastro pelo contato que você informar.",
    },
    {
      pergunta: "Existe contribuição mensal?",
      resposta: "O valor e a forma de contribuição são definidos em assembleia. Valor atual: [[VALOR_CONTRIBUICAO]].",
      revisar: true,
    },
    {
      pergunta: "A AMARAV é a mesma coisa que o condomínio ou a síndica(o)?",
      resposta: "Não. O condomínio administra as áreas comuns e cobra a taxa condominial. A AMARAV é uma associação independente, de adesão voluntária, que representa os moradores e propõe melhorias.",
    },
    {
      pergunta: "Quem pode participar das assembleias?",
      resposta: "Os associados participam e votam conforme o estatuto. Moradores não associados podem se informar sobre as decisões pelas atas publicadas aqui.",
      revisar: true,
    },
    {
      pergunta: "Onde encontro as decisões já tomadas?",
      resposta: "Nas atas das assembleias, disponíveis na seção Transparência desta página.",
    },
    {
      pergunta: "Como sei que a AMARAV é uma associação legítima?",
      resposta: "Você pode consultar o CNPJ 51.076.186/0001-01 no site oficial da Receita Federal e conferir nome, data de abertura e situação cadastral.",
    },
    {
      pergunta: "Como envio uma sugestão, pedido ou reclamação?",
      resposta: "Use o formulário da seção Contato ou o WhatsApp da associação. Informe seu bloco e apartamento para facilitar o retorno.",
    },
    {
      pergunta: "Meus dados ficam protegidos?",
      resposta: "Sim. Coletamos apenas o necessário para responder você, não compartilhamos com terceiros para fins comerciais e seguimos a Lei Geral de Proteção de Dados (LGPD). Veja a Política de Privacidade.",
    },
    {
      pergunta: "Posso me desligar da associação?",
      resposta: "Sim, a qualquer momento. Basta comunicar a diretoria; o procedimento está descrito no estatuto.",
    },
  ],
};
