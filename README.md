# Jogo do Giroscópio 🧭

Este é um jogo de celular simples, desenvolvido com **React Native** e **Expo**, onde o jogador usa o giroscópio do dispositivo para controlar uma bola e coletar orbes azuis.

## 🎥 Demonstração da Aplicação  
<p align="center">
  <img src="assets/Game_Orbe.gif" alt="Demonstração do App" width="300"/>
</p>

-----

## 🚀 Funcionalidades

  * **Controles por Giroscópio:** Incline seu dispositivo para mover a bola do jogador.
  * **Objetivo:** Colete o máximo de orbes azuis que puder dentro de um tempo limite de 30 segundos.
  * **Pontuação:** Sua pontuação aumenta cada vez que você coleta um orbe.
  * **Estados do Jogo:** O jogo inclui uma tela de início, a tela principal de jogo e uma tela de fim de jogo que exibe sua pontuação final.
  * **Design Responsivo:** O jogo se ajusta automaticamente a diferentes tamanhos de tela.

-----

## 🎮 Como Jogar

1.  Abra o aplicativo em um dispositivo móvel.
2.  Na tela de início, toque em **"Começar Jogo"**.
3.  Incline o seu dispositivo para mover a bola laranja pela tela.
4.  Seu objetivo é colidir com os orbes azuis para coletá-los.
5.  O jogo dura 30 segundos. Tente obter a maior pontuação possível.
6.  Quando o tempo acabar, a tela de fim de jogo mostrará sua pontuação final.
7.  Toque em **"Jogar Novamente"** para começar um novo jogo.

-----

## ⚙️ Como Baixar o Jogo

Este jogo é um projeto de desenvolvimento e não pode ser instalado diretamente de uma loja de aplicativos. Para executá-lo, você precisará configurar um ambiente de desenvolvimento em seu computador.

### Requisitos

Para rodar este jogo, você precisa ter:

1.  **Node.js e npm** (ou yarn) instalados na sua máquina.
2.  **Expo CLI** instalado globalmente (`npm install -g expo-cli`).
3.  O aplicativo **Expo Go** instalado no seu celular (disponível na Google Play Store e na App Store).

### Passo a Passo

1.  **Salve o Código:** Salve o código-fonte fornecido em um arquivo chamado `App.js` ou `NewGame.tsx` em uma pasta no seu computador.
2.  **Inicie o Projeto:** Abra o terminal na pasta onde você salvou o arquivo e execute o comando para iniciar o servidor de desenvolvimento do Expo:
    ```bash
    expo start
    ```
3.  **Conecte seu Celular:** O Expo exibirá um código QR no terminal e no navegador.
      * Abra o aplicativo **Expo Go** no seu celular.
      * Na tela inicial do Expo Go, use a câmera do seu celular para escanear o código QR exibido no terminal ou no navegador.
4.  **Execute o Jogo:** O Expo Go fará o download do código JavaScript do jogo e o executará no seu dispositivo. Você verá a tela inicial do jogo, **"Jogo do Giroscópio"**, e poderá começar a jogar.