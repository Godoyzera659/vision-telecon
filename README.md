# Vision Telecom — Infraestrutura Integrada | V2

Site estático da Vision Telecom e da PDA Soluções Técnicas. O build da Vercel valida o conteúdo e reúne em `dist/` as páginas, os scripts e as fotos que o visitante acessa. O atendimento usa o WhatsApp do Engenheiro Pedro e do Técnico Paulo.

## Rodar no VS Code / Windows

1. Abra a pasta `vision-site` no VS Code.
2. Com Node.js instalado, abra **Terminal > Novo Terminal**.
3. Execute:

```powershell
npm.cmd run dev
```

4. Abra **http://localhost:5500**. Se a porta estiver ocupada, o terminal indicará a próxima disponível.
5. Para encerrar o servidor, pressione `Ctrl+C`.

`npm.cmd` funciona no PowerShell mesmo quando a política do Windows bloqueia `npm.ps1`. Não é necessário executar `npm install`. Também é possível usar Live Server ou abrir `index.html` diretamente no navegador.

## O que mudou

- Hero com composição em profundidade, fotos reais, detalhes sobrepostos e carrossel de três destaques, com troca automática a cada 6,5 segundos, controles de reprodução e navegação por toque ou teclado. Elétrica e infraestrutura receberam fotos e enquadramentos específicos; a chamada “Conectividade em cada detalhe” foi mantida.
- Campanha de inauguração + Black Friday no topo e logo após o hero. Seu CTA identifica o interesse no formulário e na mensagem preparada para o WhatsApp; o cliente pode remover essa seleção.
- Três cartões de soluções com tratamento visual coerente, fundo escuro e fotografias do acervo.
- Edificação SVG em corte isométrico: começa em blueprint e permite combinar civil, elétrica e lógica livremente. Inclui paredes, piso, passagens, iluminação, circuitos, rack, pontos de dados e fluxo visual. Demonstração progressiva, pausa, reinício e CTA que seleciona os serviços correspondentes no orçamento.
- Entradas por scroll, transições, parallax leve no desktop, detalhes luminosos e estados de hover. As animações contínuas param fora da área visível e com a aba oculta. Há botão para pausar movimento e suporte a `prefers-reduced-motion`.
- Layouts adaptados por CSS para desktop, tablet e celular; controles por teclado, estados `aria-pressed`, descrições acessíveis e atualizações anunciadas.
- Metadados Open Graph complementados, mantendo título, descrição, canonical, sitemap e robots.

Na revisão do portfólio, as 90 miniaturas WebP passaram a carregar na grade. O conjunto ocupa 3,83 MB, contra 14,65 MB dos originais. A ampliação usa a foto original, e **Usar no orçamento** inclui o registro escolhido no formulário e na mensagem preparada. O visitante pode trocar ou remover a referência.

No celular, o desenho aparece logo acima dos três controles de camada. A demonstração pode ser retomada da etapa pausada. Ao reaplicar a seleção no formulário, os serviços vindos do modelo são atualizados e as escolhas manuais do cliente são respeitadas.

## Organização

| Arquivo | Responsabilidade |
| --- | --- |
| `index.html` | Conteúdo, campanha, formulário e ilustração SVG |
| `style.css` | Base visual e componentes originais |
| `experience.css` | Direção de arte V2, layouts, responsividade e movimento |
| `app.js` | Navegação, portfólio, filtros, lightbox, comparadores e orçamento |
| `experience.js` | Hero, camadas acumuláveis, demonstração, campanha e controle de movimento |
| `config.js` | Contatos e ativação da campanha |
| `catalog.js` | 90 registros originais: 73 PDA e 17 Vision |
| `servicos/` e `servicos.css` | Páginas indexáveis de elétrica, redes e infraestrutura civil |
| `scripts/build.cjs` e `vercel.json` | Preparação do diretório `dist/` e regras de publicação |
| `scripts/check-site.cjs` | Verificação local e de produção |
| `server.cjs` | Servidor local de desenvolvimento |
| `assets/` | Acervo WebP e marca original |

O logo original continua em `assets/vision/logo.webp`; `logo-display.webp` é o recorte original utilizado no cabeçalho. As fotos não foram substituídas por imagens de banco nem alteradas para simular obras.

## Campanha e contatos

Em `config.js`, defina `campaign.enabled` como `false` para ocultar a barra e a seção promocional. `campaign.label` identifica a campanha na mensagem de orçamento. As chamadas visuais ficam em `index.html`.

Como descontos, datas de encerramento e regras comerciais não foram informados, a campanha convida a consultar condições por projeto. Não há desconto inventado, contagem regressiva ou escassez artificial. A campanha permanece visível até ser desativada na configuração.

Ao clicar em **Enviar pelo WhatsApp**, o visitante escolhe **Engenheiro Pedro** (51) 99120-2031 ou **Técnico Paulo** (51) 98573-0473. A escolha abre a conversa com o resumo preenchido. O botão flutuante oferece os mesmos contatos para uma conversa direta. Ao mudar um número, atualize também os links e textos de fallback em `index.html`.

## Verificações realizadas

```powershell
npm.cmd run check
```

Esse comando verifica a sintaxe dos scripts, as âncoras, as referências ARIA, os arquivos locais, as URLs canônicas, o sitemap, os dados da empresa e as 90 fotos com suas miniaturas. `npm.cmd run build` repete as verificações sobre a saída pública.

Na revisão V2 foram executadas 31 verificações de interação em DOM simulado: as oito combinações do diagrama, demonstração e cancelamento, movimento reduzido, troca de fotos, filtros, paginação, lightbox, comparadores, menu, atalhos de serviços e a preparação do WhatsApp para ambos os destinatários, com e sem campanha. Nenhuma mensagem foi enviada. As ferramentas desses testes ficam em `../.qa`, fora dos arquivos do site e sem dependência de execução.

As capturas do Edge com larguras de celular, tablet e desktop permitiram conferir a abertura, o modelo, a galeria e o formulário. A validação HTTP incluiu 192 páginas e recursos locais, contando as miniaturas. O teste do WhatsApp verificou destinatário e conteúdo da mensagem localmente.


## Decisões e limites

- O formulário prepara uma mensagem no WhatsApp. Não envia automaticamente, não armazena leads nem recebe anexos. Fotos e plantas podem ser enviadas pelo próprio cliente no WhatsApp.
- O modelo é uma ilustração conceitual, não um projeto executivo de engenharia. Os fluxos são recursos visuais para explicar a integração dos serviços.
- Não foram acrescentadas certificações, clientes, métricas comerciais ou compromissos de SLA.
- O servidor Node é apenas para desenvolvimento. A publicação continua estática.

## Publicação estática

As instruções de publicação e de indexação estão em [Publicar na Vercel](PUBLICAR-NA-VERCEL.md). A raiz do projeto é a pasta que contém `vercel.json`. A Vercel executa `npm run build` e serve a pasta `dist/`.

O ZIP para a Vercel contém os arquivos-fonte e a configuração de produção. Os backups, as capturas de tela e as ferramentas externas de teste ficam fora da distribuição.
