# Mesa de Som — Sonoplastia

Painel web para controlar os oito efeitos sonoros da apresentação.

## Como executar

1. Extraia a pasta `mesa-de-som`.
2. Abra `index.html` no navegador ou use a extensão Live Server no VS Code.
3. Mantenha a pasta `src` junto do `index.html`; não mova os arquivos de áudio isoladamente.

## Estrutura

```text
mesa-de-som/
├── index.html
├── README.md
└── src/
    ├── audio/   # efeitos MP3
    ├── css/     # estilos e variáveis
    └── js/      # lógica da mesa de som
```

## Controles

- **Começar:** inicia ou reinicia a faixa.
- **Pausar:** pausa com o fade configurado para cada efeito.
- **Loop:** ativa ou desativa a repetição.
- **Volume geral:** controla o volume de todas as faixas.
- **Parar tudo:** interrompe e volta todas as faixas ao início.
- **Esc:** atalho de teclado para parar tudo.

Para editar nomes, cores, volumes, loops e dicas, altere a lista `EFEITOS` em `src/js/app.js`.
