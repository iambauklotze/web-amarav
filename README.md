# Site da AMARAV

Landing page institucional da **AMARAV – Associação de Moradores e Amigos do Residencial Atlântica Ville**.

- CNPJ 51.076.186/0001-01
- Fundada em 16/06/2023
- Sede em Vitória (ES)

É um site estático feito com HTML, CSS e JavaScript puros. Não tem build nem dependências e roda no GitHub Pages sem nenhuma configuração.

---

## 1. Ver o site no computador

Dá para abrir o `index.html` direto no navegador, com um clique duplo. Se preferir usar um servidor local:

```bash
python3 -m http.server 8080
```

Depois, acesse http://localhost:8080.

## 2. Estrutura

```
index.html            página principal (13 blocos, na ordem do briefing)
privacidade.html      Política de Privacidade (LGPD)
content/data.js       TODO o conteúdo que muda: documentos, diretoria, agenda, avisos, guia, FAQ, contatos
assets/css/main.css   estilos (tokens de cor/fonte no começo do arquivo)
assets/js/main.js     comportamento (menu, índice, A−/A+, acordeões, formulário, mapa)
assets/fonts/         Archivo (títulos) e Public Sans (texto), hospedadas no próprio site
assets/img/           favicon/logo provisório
robots.txt, sitemap.xml
```

## 3. Como atualizar o conteúdo

Quase tudo se edita em **`content/data.js`**. O próprio arquivo traz exemplos comentados.

| O quê | Onde, em `content/data.js` |
|---|---|
| Endereço, WhatsApp, e-mail, Instagram, horário | `org` |
| Estatuto, atas, prestação de contas (links, datas, tamanhos) | `documentos` |
| Membros da diretoria e mandato | `diretoria` (só publique nomes e fotos **com autorização** de cada pessoa) |
| Próxima assembleia | `proximaAssembleia` (`null` = "nenhuma assembleia marcada") |
| Avisos e comunicados | `avisos` (do mais recente para o mais antigo) |
| Guia do morador e perguntas frequentes | `guia` e `faq` (o JSON-LD de FAQ é gerado sozinho) |

Regras do arquivo de dados:

- Use datas no formato `AAAA-MM-DD`.
- Valores no formato `[[CAMPO]]` são **pendências**. O site mostra "em breve" no lugar e nunca exibe o texto cru para o visitante.
- Os textos fixos (abertura, Quem somos, frentes de atuação, passos para participar) ficam em `index.html`.

### Modo revisão

Com `config.modoRevisao: true`, a página mostra uma faixa no topo e as etiquetas **revisar** e **pendente** ao lado de cada item que precisa de confirmação. Nesse modo, o formulário apenas simula o envio.

**Antes de divulgar o site, troque para `false`.**

## 4. Publicar no GitHub Pages

1. Crie um repositório no GitHub e envie estes arquivos para a branch `main`.
2. No repositório, vá em **Settings → Pages**.
3. Em **Source**, escolha `Deploy from a branch`, depois a branch `main` e a pasta `/ (root)`.
4. Em alguns minutos, o site fica no ar em `https://<usuario>.github.io/<repositorio>/`.

### Domínio próprio (opcional)

1. Em **Settings → Pages → Custom domain**, informe o domínio (ex.: `amarav.org.br`) e marque **Enforce HTTPS**.
2. No provedor do domínio, crie os registros DNS que o GitHub indicar (CNAME para `<usuario>.github.io` ou registros A).
3. Troque `[[DOMINIO]]` pelo domínio final nestes arquivos:
   - `index.html` (canonical, Open Graph e JSON-LD);
   - `privacidade.html`;
   - `robots.txt`;
   - `sitemap.xml`.

## 5. Formulário de contato

Um site estático não envia e-mails sozinho. Por isso, o formulário escolhe o caminho nesta ordem:

1. Se `org.endpointFormulario` tiver uma URL (ex.: [Formspree](https://formspree.io), plano gratuito), a mensagem vai para lá.
2. Se só houver `org.email`, o formulário abre o aplicativo de e-mail do visitante com a mensagem já preenchida.
3. Se não houver nenhum dos dois, aparece um aviso pedindo outro canal.

Há também um campo oculto anti-spam (`_gotcha`). Depois de escolher o serviço, ponha o nome dele na Política de Privacidade, no lugar de `[[ENDPOINT_FORM]]`.

## 6. Trocar cores e fontes

As cores ficam no começo de `assets/css/main.css` (camada `tokens`):

| Token | Valor | Uso |
|---|---|---|
| `--c-primary` | `#1F4A36` verde-mata | cabeçalho, rodapé, botões principais |
| `--c-primary-dark` | `#143326` | textos sobre amarelo, hover |
| `--c-accent` | `#F4C430` amarelo-ipê | **só fundo** (botões "Associe-se", números das seções) |
| `--c-accent-strong` | `#7A5A00` | amarelo escuro para **texto** (contraste AA) |
| `--c-text` / `--c-muted` | `#15201A` / `#4B5750` | textos |

O amarelo-ipê não tem contraste suficiente como cor de texto sobre fundo branco. Use-o só como fundo, com texto verde-escuro por cima.

As fontes ficam em `assets/fonts/`: Archivo nos títulos e Public Sans no texto. Para trocar, substitua os arquivos `.woff2` e ajuste as regras `@font-face` no CSS.

## 7. Acessibilidade, privacidade e SEO

**Acessibilidade (WCAG 2.2 AA)**

- Link "Pular para o conteúdo" e foco visível em todos os elementos.
- Controles A−/A+ para o tamanho do texto. O navegador lembra a escolha.
- Menu do celular mantém o foco dentro dele enquanto está aberto e fecha com Esc.
- Formulário com mensagens de erro ligadas a cada campo.
- Animações desligadas quando o sistema pede "reduzir movimento".

**Privacidade (LGPD)**

- Sem cookies, sem rastreadores e sem fontes ou scripts de terceiros.
- O mapa só carrega quando o visitante clica nele.

**SEO**

- HTML semântico, `meta description` e Open Graph.
- JSON-LD `NGO` e `FAQPage`.
- `sitemap.xml` e `robots.txt`.

## 8. Checklist de pendências

Itens que a diretoria precisa fornecer ou confirmar. Para achar cada um, procure por `[[` no projeto.

**Contato**
- [ ] `ENDERECO_COMPLETO`, `BAIRRO`, `CEP`
- [ ] `WHATSAPP` (DDI + DDD + número, só dígitos)
- [ ] `EMAIL`
- [ ] `INSTAGRAM` (URL do perfil)
- [ ] `HORARIO_ATENDIMENTO`

**Transparência**
- [ ] `LINK_ESTATUTO`, `TAMANHO_ESTATUTO`, `DATA_ATUALIZACAO_ESTATUTO`
- [ ] `LINK_ATAS`, `TAMANHO_ATAS`, `DATA_ATUALIZACAO_ATAS`
- [ ] `LINK_PRESTACAO_CONTAS`, `TAMANHO_PRESTACAO_CONTAS`, `DATA_ATUALIZACAO_PRESTACAO_CONTAS`
- [ ] `DATA_ATUALIZACAO_CALENDARIO`

**Pessoas e agenda**
- [ ] `DIRETORIA` (nomes, cargos e, se autorizado, fotos)
- [ ] `MANDATO_DIRETORIA`
- [ ] `PROXIMA_ASSEMBLEIA`
- [ ] `COMUNICADOS`

**Participação**
- [ ] `LINK_FORMULARIO_ASSOCIACAO`
- [ ] `VALOR_CONTRIBUICAO` (ou confirmar que não há contribuição)
- [ ] Direitos e deveres conferidos com o estatuto (etiqueta "revisar")

**Textos institucionais**
- [ ] `HISTORIA` (como a associação surgiu)
- [ ] Missão, visão e valores (etiqueta "revisar")
- [ ] Frentes de atuação e respostas do FAQ marcadas com "revisar"

**Identidade visual**
- [ ] `LOGO` (o atual é provisório: telhado amarelo sobre um "A" em bloco verde)
- [ ] `OG_IMAGEM` (imagem 1200×630 para compartilhamento no WhatsApp e nas redes)

**Técnico e LGPD**
- [ ] `DOMINIO`
- [ ] `ENDPOINT_FORM` (serviço de formulário)
- [ ] `ENCARREGADO_LGPD`
- [ ] `PRAZO_RETENCAO`
- [ ] `DATA_POLITICA`

**Antes de divulgar**
- [ ] Trocar `config.modoRevisao` para `false`
- [ ] Testar o formulário de ponta a ponta
- [ ] Conferir o site no celular e rodar o Lighthouse (Chrome → DevTools → Lighthouse)
