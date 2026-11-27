# Publicar a Vision Telecom na Vercel

O domínio principal é `https://visiontelecomrs.com.br/`. Ele já atende pela Vercel. Use o projeto que aparece associado a esse domínio em **Settings → Domains**.

## 1. Preparar a pasta

Extraia `Vision-Telecom-Vercel.zip`. A pasta correta contém `package.json`, `vercel.json` e `index.html` lado a lado. No projeto do VS Code, essa pasta se chama `vision-site`.

Para conferir o resultado local no Windows, abra o terminal nessa pasta e execute os dois comandos.

```powershell
npm.cmd run build
npm.cmd run preview
```

Abra o endereço indicado no terminal. O build usa o Node.js, confere os links, o catálogo e os dados de busca, e monta o site público em `dist/`. O site funciona sem banco de dados, variáveis de ambiente ou chaves. Para editar a página durante o desenvolvimento, use `npm.cmd run dev`.

## 2. Atualizar o projeto existente

**Se a Vercel já está conectada ao Git**, coloque o conteúdo da pasta no diretório do site no repositório conectado. Envie uma branch para obter a prévia. Em **Settings → Build and Deployment**, confirme que **Root Directory** aponta para a pasta de `vercel.json`. Use `.` quando os arquivos estão na raiz do repositório ou `vision-site` quando estão nessa subpasta. O arquivo fornece o preset **Other**, o comando `npm run build` e a saída `dist`. Depois de conferir a prévia, faça o merge na branch de produção. [Configuração da Vercel](https://vercel.com/docs/project-configuration/vercel-json)

**Se você tem o ZIP e vai publicar pelo terminal**, extraia-o e abra a pasta dos arquivos. Use os comandos abaixo para entrar na conta Vercel responsável pelo domínio, vincular a pasta ao projeto existente e gerar uma prévia.

```powershell
npx.cmd vercel login
npx.cmd vercel link
npx.cmd vercel deploy
```

Em `vercel link`, selecione a equipe proprietária e o projeto da Vision Telecom. Abra a URL de prévia que o comando mostrar. Confira o carrossel no celular, os três serviços e as duas opções do WhatsApp. Quando decidir colocar a versão no ar, execute `npx.cmd vercel deploy --prod` na mesma pasta. [Publicação pela CLI da Vercel](https://vercel.com/docs/projects/deploy-from-cli)

## 3. Conferir o domínio depois da publicação

| Endereço | Resultado esperado |
| --- | --- |
| `https://visiontelecomrs.com.br/` | Início da versão nova, com os três links **Ver serviço** |
| `https://www.visiontelecomrs.com.br/` | Redirecionamento permanente para o domínio sem www |
| `https://visiontelecomrs.com.br/#servicos` | Seção de serviços, inclusive em links antigos |
| `https://visiontelecomrs.com.br/servicos/instalacoes-eletricas.html` | Página de elétrica com foto, escopo e link de orçamento |
| `https://visiontelecomrs.com.br/robots.txt` | Indicação do sitemap do domínio |
| `https://visiontelecomrs.com.br/sitemap.xml` | Início e três páginas de serviço |
| `https://visiontelecomrs.com.br/pagina-inexistente` | Página de erro da Vision com status HTTP 404 |

Os dois nomes de domínio já respondiam na preparação deste pacote. Mantenha ambos no mesmo projeto, com o domínio sem www como destino final. Se o painel apontar um problema de DNS, consulte os registros específicos exibidos em **Domains**. [Domínios na Vercel](https://vercel.com/docs/domains/working-with-domains/add-a-domain)

## 4. Enviar ao Google

1. No **Google Search Console**, abra a propriedade de domínio `visiontelecomrs.com.br`. Se for o primeiro acesso, adicione uma propriedade do tipo **Domínio**, copie o registro TXT fornecido pelo Google e acrescente-o no provedor de DNS. Volte ao Search Console, clique em **Verificar** e mantenha o TXT para futuras verificações. [Verificação de propriedade](https://support.google.com/webmasters/answer/9008080?hl=pt-BR)
2. Com a nova versão no ar, abra **Sitemaps** e envie `https://visiontelecomrs.com.br/sitemap.xml`. O arquivo lista as quatro páginas de busca e fotos reais dos serviços. [Como enviar um sitemap](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap?hl=pt-br)
3. Em **Inspeção de URL**, teste o endereço publicado da página inicial e das páginas de serviço. Use **Solicitar indexação** para comunicar a atualização. Acompanhe o relatório **Indexação de páginas** e, depois, as impressões e consultas em **Desempenho**. O Google decide quando rastrear e exibir cada página. [Inspeção de URL](https://support.google.com/webmasters/answer/9012289?hl=pt-BR)
4. Para a busca local e o Maps, revise o **Perfil da Empresa no Google** da Vision Telecom. Inclua o endereço do site, o telefone de atendimento e as cidades realmente atendidas. Se a equipe só visita clientes, configure o perfil como empresa de serviço local com área de cobertura. [Área de cobertura no Google](https://support.google.com/business/answer/9157481?hl=pt-BR)

## Manutenção

Quando a campanha terminar, altere `campaign.enabled` para `false` em `config.js` e publique uma nova versão. Se mudar um telefone, atualize também os links visíveis e os dados estruturados em `index.html`. Execute `npm.cmd run build` antes da próxima publicação.
