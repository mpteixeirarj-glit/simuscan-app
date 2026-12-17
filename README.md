# SimuScan

Simulador educacional de Tomografia Computadorizada (TC) para estudantes e técnicos de radiologia.
Interfaces, pacientes e protocolos são fictícios e servem só para treinamento.

**Versão atual: v0.31.0** (01/12/2026) — histórico completo em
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
- Formato `vGRANDE.MÉDIA.PEQUENA` (ex.: v1.1.2): correção/ajuste sobe a pequena; recurso ou tela
  nova sobe a média; console/sistema novo ou mudança de estrutura sobe a grande.
- Cada item tem um tipo: **Simulação**, **Conteúdo**, **Novo**, **Correção** ou **Visual**.
- `npm run build` **falha** se `APP_VERSION` não for a primeira entrada de `NOVIDADES`.
- O histórico até a v0.10.0 (antiga v.0.0.1.0.0) foi reconstruído do `git log` em 01/12/2026 e convertido para o formato novo.

## Direitos autorais
Copyright (c) 2026 Marcos Paulo Rumbelsperger Teixeira.
Todos os direitos reservados.
Uso, cópia e distribuição só com autorização por escrito: veja [LICENSE](LICENSE).
