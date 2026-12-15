# Ajustes — réplicas para iPhone e Mac

Duas PWAs estáticas em modo escuro, com dados fixos e funcionamento offline após o primeiro carregamento.

| Versão | URL local | Conteúdo |
| --- | --- | --- |
| iPhone | `/iphone/` | Ajustes → Bateria → Saúde da Bateria |
| Mac | `/mac/` | Ajustes do Sistema → Geral → Sobre e AppleCare e Garantia → lista → detalhe; Bateria visual |

A página inicial (`/`) apenas permite escolher entre as duas versões.

## Estrutura

```
index.html                 escolha entre iPhone e Mac
iphone/
  index.html               telas do iPhone
  styles.css
  app.js                   navegação, gráficos e interruptores visuais
  manifest.webmanifest
  sw.js                    cache offline do iPhone
  icons/
mac/
  index.html               janela do Ajustes do macOS
  styles.css
  app.js                   navegação entre Geral, Sobre, AppleCare e Bateria
  manifest.webmanifest
  sw.js                    cache offline do Mac
  icons/
vercel.json                cabeçalhos de cache dos service workers
.vercelignore              exclui referências e ferramentas do deploy
tools/                     servidor local e previews (não vão para produção)
referencias/               imagens de referência (não vão para produção)
```

## Pré-visualizar no computador

Requer Node.js instalado.

```powershell
node tools/server.js
```

Abra `http://127.0.0.1:4173/`.

- iPhone em tamanho real: `http://127.0.0.1:4173/tools/preview-iphone.html`
- Mac em 1180 × 760: `http://127.0.0.1:4173/tools/preview-mac.html`

## Publicar na Vercel (recomendado: GitHub + Vercel)

O projeto não tem build: são arquivos estáticos. A Vercel publica a pasta diretamente.

### 1. Criar o repositório no GitHub

Crie um repositório vazio (por exemplo `ajustes-iphone-mac`) e, na pasta do projeto, execute:

```powershell
git init
git add .
git commit -m "Ajustes iPhone e Mac em modo escuro"
git branch -M main
git remote add origin https://github.com/SEU-USUARIO/ajustes-iphone-mac.git
git push -u origin main
```

Se preferir, use o GitHub Desktop: **Add local repository** → selecione esta pasta → **Publish repository**.

### 2. Importar na Vercel

1. Acesse [vercel.com/new](https://vercel.com/new) e conecte a conta do GitHub.
2. Importe o repositório criado.
3. Em **Framework Preset**, escolha **Other**.
4. Deixe **Build Command** e **Output Directory** vazios.
5. Clique em **Deploy**.

A Vercel gera uma URL HTTPS, por exemplo `https://ajustes-iphone-mac.vercel.app`.

Teste:
- `https://SEU-PROJETO.vercel.app/iphone/`
- `https://SEU-PROJETO.vercel.app/mac/`

### 3. Instalar no iPhone

1. Abra a URL **do iPhone** (`/iphone/`) no **Safari**.
2. Toque em **Compartilhar** → **Adicionar à Tela de Início**.
3. Confirme o nome **Ajustes** e toque em **Adicionar**.
4. Abra o app uma vez com internet para o service worker guardar os arquivos.
5. Ative o modo avião e abra novamente: deve funcionar sem rede.

> A instalação precisa ser feita pela URL pública. Não é possível instalar uma PWA a partir de um pendrive no iPhone.

### 4. Instalar no Mac

1. Abra a URL **do Mac** (`/mac/`) no **Safari**.
2. No menu **Arquivo**, escolha **Adicionar ao Dock** (macOS Sonoma ou mais recente). Em versões anteriores, use **Compartilhar** → **Adicionar ao Dock**.
3. Confirme o nome **Ajustes**.
4. Abra o app uma vez com internet e depois teste sem rede.

### 5. Atualizações

Alterou algum arquivo? Faça commit e envie para o GitHub:

```powershell
git add .
git commit -m "Ajuste visual"
git push
```

A Vercel publica a nova versão automaticamente. O `sw.js` usa rede primeiro para navegação, então a próxima abertura já busca o HTML novo; os demais arquivos vêm do cache e são atualizados em segundo plano.

Sempre que alterar `styles.css`, `app.js` ou as telas, aumente o número em `CACHE_NAME` nos dois `sw.js` (por exemplo `v5`) para forçar a renovação do cache nos aparelhos já instalados.

## Dados fixos

- iPhone: capacidade 99%, 25 ciclos, fabricação em 29/09/2026, primeiro uso em 15/11/2026, otimização do carregamento com limite de 100%, última carga até 80% há 12 horas, tela ligada 4h 43min e desligada 1h 48min. Apps: WhatsApp 22%, Instagram 16%, Safari 12%, Spotify 9%, YouTube 7%.
- Mac: MacBook Air de Padreca, 13,6", Apple M5, 16 GB, 512 GB, série `**********`, macOS Tahoe 26.3.2, garantia até 17/12/2026, bateria 80% (5h 12min restantes), baixa energia ativada, capacidade 96%, 58 ciclos, condição Normal.

## Observações

- Não há marca d'água de simulação, barra de status falsa nem editor de dados.
- No iPhone, apenas **Bateria** e **Saúde da Bateria** abrem. No Mac, apenas **Geral → Sobre**, **AppleCare e Garantia** (lista e detalhe) e **Bateria** abrem; os demais itens são visuais.
- No Mac instalado, a barra de título nativa do macOS substitui os botões desenhados; no navegador, os três botões coloridos são apenas visuais.
