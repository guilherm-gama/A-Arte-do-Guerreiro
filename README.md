# A Arte do Guerreiro

Jogo de reflexos e artes marciais em pixel art. Defenda os dois lados da arena, acerte o momento de cada golpe e sobreviva a ondas cada vez mais rápidas. Escolha entre seis heróis personalizáveis e três cenários animados.

[**Baixar v1.0.0 para Windows x64**](https://github.com/guilherm-gama/A-Arte-do-Guerreiro/releases/download/v1.0.0/A-Arte-do-Guerreiro-v1.0.0-Windows-x64.zip) · [Notas da versão](https://github.com/guilherm-gama/A-Arte-do-Guerreiro/releases/tag/v1.0.0)

## Como jogar no Windows

1. Baixe o ZIP e extraia todo o conteúdo.
2. Abra `Jogar.cmd` na pasta extraída. O jogo abre no navegador padrão.
3. Mantenha a janela de comando aberta enquanto joga. Feche-a quando terminar.

O pacote inclui o servidor Node.js, o Phaser e um banco SQLite inicial. Se o navegador não abrir automaticamente, use o endereço exibido na janela de comando.

| Ação | Controle |
| --- | --- |
| Atacar à esquerda | **A** ou **←** |
| Atacar à direita | **D** ou **→** |
| Pausar | **P**, **Esc** ou clique na pontuação |

Ataque quando o inimigo entrar no alcance. Acertos no momento certo rendem pontos extras. Acertos consecutivos aumentam o multiplicador, e as pontuações das partidas aparecem no ranking local.

## Dados salvos no SQLite

A release guarda lutadores, personalizações e resultados no arquivo `%LOCALAPPDATA%\A-Arte-do-Guerreiro\dojo.sqlite`. Na primeira execução, o jogo copia o banco inicial para esse local. As execuções seguintes reutilizam o mesmo banco.

Para demonstrar a persistência, crie um lutador, personalize o visual e termine uma partida. Feche o jogo e abra `Jogar.cmd` de novo. O lutador e o resultado continuam disponíveis em **Lutadores** e **Ranking**. O menu **Lutadores** também permite editar e excluir perfis.

## Executar pelo código-fonte

Requer Node.js 22.13 ou superior e npm. Na raiz do repositório, execute os comandos abaixo.

```sh
npm ci
npm start
```

Abra [http://127.0.0.1:3000](http://127.0.0.1:3000). Para encerrar o servidor, pressione **Ctrl+C**. Use `PORT` para alterar a porta e `DOJO_DATA` para definir a pasta do banco.

A interface usa HTML, CSS, JavaScript e Phaser. O servidor Node.js oferece a API de lutadores, partidas e ranking e persiste os dados em SQLite. A suíte de testes roda com `npm test`.

## Créditos

Desenvolvido por **Guilherme Gama**.

Sprites de personagens e criaturas disponibilizados por Luiz Melo. [Perfil no itch.io](https://luizmelo.itch.io/)

O Phaser é distribuído sob licença MIT. A mecânica de combate lateral tem como referência One Finger Death Punch.
