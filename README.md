# A Arte do Guerreiro

Jogo de reflexos e artes marciais em pixel art. Defenda os dois lados da arena, acerte o momento dos golpes e sobreviva às ondas de inimigos.

## O jogo

- Seis heróis com cores personalizáveis.
- Três mapas animados.
- Sete inimigos apresentados gradualmente.
- Combos, acertos perfeitos e ranking de partidas.
- Teclado, toque e modo de tela cheia.

## Jogar localmente

Requer Node.js 22.13 ou superior e npm. Na pasta do projeto, execute:

```sh
npm install
npm start
```

Abra http://127.0.0.1:3000. Para encerrar, use Ctrl+C.

| Ação | Controle |
| --- | --- |
| Atacar à esquerda | A ou seta esquerda |
| Atacar à direita | D ou seta direita |
| Pausar | P, Esc ou toque na pontuação |
| Jogar pelo toque | Toque na metade correspondente da arena |

Espere o inimigo entrar no alcance. Acertos no momento certo rendem bônus. Sequências aumentam o multiplicador.

## Versão portátil

Depois de instalar as dependências, execute:

```sh
npm run build:portable
```

Abra `dist/A-Arte-do-Guerreiro.html`. A versão portátil salva os dados no navegador. O servidor usa SQLite.

## Desenvolvimento

| Pasta ou arquivo | Conteúdo |
| --- | --- |
| `frontend/` | Interface, combate, pixel art, sprites e mapas |
| `backend/` | API HTTP e persistência SQLite |
| `tests/` | Testes da API e do combate |
| `assets/source-packs/` | Pacotes originais dos sprites |
| `portable.js` | Gerador do HTML portátil |

Tecnologias usadas: JavaScript, HTML, CSS, Phaser 3.90.0, Node.js e SQLite. Use `PORT` para escolher a porta e `DOJO_DATA` para escolher onde guardar o banco. Dependências, dados locais e builds são ignorados pelo Git.

Para executar os testes:

```sh
npm test
```

## Créditos

Desenvolvido por Guilherme Gama.

Sprites de personagens e criaturas disponibilizados gratuitamente por [Luiz Melo no itch.io](https://luizmelo.itch.io/). As licenças fornecidas foram preservadas. Consulte os termos dos pacotes para redistribuição.

O Phaser é distribuído sob licença MIT. A mecânica de combate lateral tem como referência One Finger Death Punch.

Os créditos e termos de redistribuição dos mapas ainda precisam ser identificados.
