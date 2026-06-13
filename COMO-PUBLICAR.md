# 🚀 Como colocar o Bet Tracker online — Passo a Passo

## O que você vai precisar
- Um computador (notebook ou PC)
- Conta no GitHub (gratuita)
- Conta no Vercel (gratuita)

---

## ETAPA 1 — Criar conta no GitHub
> GitHub é onde você vai guardar os arquivos do site

1. Acessa **github.com**
2. Clica em **"Sign up"**
3. Coloca seu e-mail, cria uma senha e um nome de usuário
4. Confirma o e-mail que chegar na sua caixa

---

## ETAPA 2 — Subir os arquivos no GitHub

1. Depois de logar, clica no **"+"** no canto superior direito
2. Clica em **"New repository"**
3. No campo **"Repository name"** coloca: `bet-tracker`
4. Deixa marcado como **Public**
5. Clica em **"Create repository"**
6. Na próxima tela clica em **"uploading an existing file"**
7. **Arrasta TODOS os arquivos da pasta `bet-tracker-site`** para a área de upload
   - ⚠️ Arrasta as PASTAS também (src e public), não só os arquivos soltos
8. Clica em **"Commit changes"** (botão verde lá embaixo)

---

## ETAPA 3 — Criar conta no Vercel
> Vercel é quem vai colocar o site no ar, de graça

1. Acessa **vercel.com**
2. Clica em **"Sign Up"**
3. Clica em **"Continue with GitHub"** — entra com a mesma conta do GitHub
4. Autoriza o Vercel acessar seu GitHub

---

## ETAPA 4 — Publicar o site

1. No Vercel, clica em **"Add New Project"**
2. Vai aparecer seu repositório `bet-tracker` — clica em **"Import"**
3. Na tela seguinte:
   - **Framework Preset:** seleciona `Create React App`
   - O resto deixa como está
4. Clica em **"Deploy"**
5. Aguarda ~2 minutos (vai aparecer uma animação)
6. ✅ Pronto! Vai aparecer um link tipo: `bet-tracker-seunome.vercel.app`

---

## ✅ Resultado

Você vai ter um link assim:
```
https://bet-tracker-seuusuario.vercel.app
```

Esse link funciona no celular e no computador.
Qualquer pessoa que tiver o link consegue acessar.

---

## ❓ Deu algum erro?

Os erros mais comuns:

| Erro | Solução |
|---|---|
| "Build failed" | Abre um chamado aqui e me manda o erro |
| Arquivos não aparecem | Certifique que subiu as pastas `src` e `public` |
| Site em branco | Confirma que o `package.json` foi enviado |

---

## 📱 Dica extra

Depois que o site estiver no ar, você pode abrir no celular e adicionar à tela inicial — vai funcionar como se fosse um app!

- **iPhone:** Safari → compartilhar → "Adicionar à Tela de Início"
- **Android:** Chrome → três pontinhos → "Adicionar à tela inicial"
