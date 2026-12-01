# SimuScan

Simulador educacional de Tomografia Computadorizada (TC) para estudantes e técnicos de radiologia.
Interfaces, pacientes e protocolos são fictícios e servem só para treinamento.

**Versão atual: v.0.0.2.0.0** (01/12/2026) — histórico completo em
[Novidades e versões](https://mpteixeirarj-glit.github.io/simuscan-app/#/novidades).

## Tecnologia
- Vue 3 + Vite + Pinia + Vue Router (hash), login com Firebase Auth.
- Publicado no GitHub Pages pelo workflow `.github/workflows/` a cada push na `main`.
- Configuração do Firebase por variáveis `VITE_FIREBASE_*` (secrets do repositório; modelo em `.env.example`).

## Desenvolvimento
```bash
npm ci
npm run dev            # servidor local
npm run checar-versao  # confere versão × histórico
npm run build          # roda a checagem antes e gera dist/
```

## Versões e histórico
- Fonte única: `src/version.js` → `APP_VERSION` e o array `NOVIDADES` (mais nova primeiro).
- Formato `v.Milhar.Centena.Dezena.Unidade.Décimos`: recurso/tela nova sobe a **Unidade**;
  correção ou ajuste sobe os **Décimos**.
- Cada item tem um tipo: **Simulação**, **Conteúdo**, **Novo**, **Correção** ou **Visual**.
- `npm run build` **falha** se `APP_VERSION` não for a primeira entrada de `NOVIDADES`.
- O histórico até a v.0.0.1.0.0 foi reconstruído do `git log` em 01/12/2026.
