// App.js
import React, { useState, useEffect, useCallback } from 'react';
import { StyleSheet, View, Dimensions, Text, TouchableOpacity, SafeAreaView } from 'react-native';
import { Gyroscope } from 'expo-sensors';

const { width, height } = Dimensions.get('window');
const PLAYER_SIZE = 50;
const ORB_SIZE = 30;
const GAME_DURATION = 30;
const TOP_SAFE_AREA = 100; // evita sobrepor header/instruções
const BOTTOM_SAFE_AREA = 40;

const generateRandomPosition = () => {
  const x = Math.random() * (width - ORB_SIZE);
  const y = TOP_SAFE_AREA + Math.random() * (height - TOP_SAFE_AREA - BOTTOM_SAFE_AREA - ORB_SIZE);
  return { x, y };
};

const StartScreen = ({ onStart }) => (
  <View style={styles.screenContainer}>
    <Text style={styles.title}>Jogo do Giroscópio</Text>
    <Text style={styles.instructionsText}>
      Incline seu dispositivo para mover a bola e coletar os orbes azuis!
    </Text>
    <TouchableOpacity style={styles.button} onPress={onStart}>
      <Text style={styles.buttonText}>Começar Jogo</Text>
    </TouchableOpacity>
  </View>
);

const GameOverScreen = ({ score, onRestart }) => (
  <View style={styles.screenContainer}>
    <Text style={styles.title}>Fim do Jogo!</Text>
    <Text style={styles.score}>Pontuação Final: {score}</Text>
    <TouchableOpacity style={styles.button} onPress={onRestart}>
      <Text style={styles.buttonText}>Jogar Novamente</Text>
    </TouchableOpacity>
  </View>
);

const GameScreen = ({ score, timeLeft, onScoreUpdate, onGameEnd }) => {
  const [data, setData] = useState({ x: 0, y: 0, z: 0 });
  const [playerPosition, setPlayerPosition] = useState({ x: width / 2 - PLAYER_SIZE / 2, y: height / 2 - PLAYER_SIZE / 2 });
  const [orbPosition, setOrbPosition] = useState(generateRandomPosition());

  // Inscreve no giroscópio (com checagem de disponibilidade)
  useEffect(() => {
    let mounted = true;
    let subscription = null;

    const subscribe = async () => {
      try {
        if (Gyroscope && Gyroscope.isAvailableAsync) {
          const available = await Gyroscope.isAvailableAsync();
          if (!available) {
            console.warn('Gyroscope não disponível neste dispositivo.');
            return;
          }
        }
      } catch (err) {
        // Some SDK versions may not support isAvailableAsync — ignore errors here
      }

      Gyroscope.setUpdateInterval(16);
      subscription = Gyroscope.addListener((gyroData) => {
        if (mounted) setData(gyroData);
      });
    };

    subscribe();

    return () => {
      mounted = false;
      if (subscription && typeof subscription.remove === 'function') {
        subscription.remove();
      }
    };
  }, []);

  // Atualiza posição do player usando update funcional (evita stale closures)
  useEffect(() => {
    setPlayerPosition(prev => {
      let newX = prev.x - (data.y || 0) * 10;
      let newY = prev.y - (data.x || 0) * 10;

      newX = Math.max(0, Math.min(newX, width - PLAYER_SIZE));
      newY = Math.max(0, Math.min(newY, height - PLAYER_SIZE));

      return { x: newX, y: newY };
    });
  }, [data]);

  // Verifica colisão entre player e orbe
  useEffect(() => {
    const playerCenterX = playerPosition.x + PLAYER_SIZE / 2;
    const playerCenterY = playerPosition.y + PLAYER_SIZE / 2;
    const orbCenterX = orbPosition.x + ORB_SIZE / 2;
    const orbCenterY = orbPosition.y + ORB_SIZE / 2;

    const dx = playerCenterX - orbCenterX;
    const dy = playerCenterY - orbCenterY;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance < (PLAYER_SIZE / 2) + (ORB_SIZE / 2)) {
      // move orbe para nova posição longe do player para evitar recolhas múltiplas instantâneas
      let next = generateRandomPosition();
      // garante que não gere uma posição muito próxima
      const minDist = 80;
      let tries = 0;
      while (tries < 10) {
        const ddx = (next.x + ORB_SIZE/2) - playerCenterX;
        const ddy = (next.y + ORB_SIZE/2) - playerCenterY;
        if (Math.sqrt(ddx*ddx + ddy*ddy) > minDist) break;
        next = generateRandomPosition();
        tries++;
      }

      setOrbPosition(next);
      if (onScoreUpdate) onScoreUpdate();
    }
  }, [playerPosition, orbPosition, onScoreUpdate]);

  // Fecha o jogo se o tempo acabar (fallback)
  useEffect(() => {
    if (timeLeft <= 0 && onGameEnd) onGameEnd();
  }, [timeLeft, onGameEnd]);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.scoreText}>Pontos: {score}</Text>
        <Text style={styles.timerText}>Tempo: {timeLeft}s</Text>
      </View>

      <Text style={styles.instructions}>Colete o orbe azul!</Text>

      <View
        style={[
          styles.orb,
          {
            left: orbPosition.x,
            top: orbPosition.y,
          },
        ]}
      />

      <View
        style={[
          styles.player,
          {
            left: playerPosition.x,
            top: playerPosition.y,
          },
        ]}
      />
    </SafeAreaView>
  );
};

export default function App() {
  const [gameState, setGameState] = useState('start');
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION);

  const startGame = useCallback(() => {
    setScore(0);
    setTimeLeft(GAME_DURATION);
    setGameState('playing');
  }, []);

  const restartGame = useCallback(() => {
    startGame();
  }, [startGame]);

  const endGame = useCallback(() => {
    setGameState('gameOver');
  }, []);

  const updateScore = useCallback(() => {
    setScore(prev => prev + 1);
  }, []);

  // Timer: usa setTimeout para evitar recriações de interval descontroladas
  useEffect(() => {
    if (gameState !== 'playing') return;
    if (timeLeft <= 0) {
      endGame();
      return;
    }
    const t = setTimeout(() => setTimeLeft(t => t - 1), 1000);
    return () => clearTimeout(t);
  }, [gameState, timeLeft, endGame]);

  const renderScreen = () => {
    switch (gameState) {
      case 'start':
        return <StartScreen onStart={startGame} />;
      case 'playing':
        return (
          <GameScreen
            score={score}
            timeLeft={timeLeft}
            onScoreUpdate={updateScore}
            onGameEnd={endGame}
          />
        );
      case 'gameOver':
        return <GameOverScreen score={score} onRestart={restartGame} />;
      default:
        return <StartScreen onStart={startGame} />;
    }
  };

  return <View style={styles.appContainer}>{renderScreen()}</View>;
}

const styles = StyleSheet.create({
  appContainer: {
    flex: 1,
    backgroundColor: '#2c3e50',
  },
  screenContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#2c3e50',
    padding: 20,
  },
  container: {
    flex: 1,
    backgroundColor: '#2c3e50',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 20,
  },
  instructionsText: {
    fontSize: 18,
    color: '#fff',
    textAlign: 'center',
    marginTop: 10,
  },
  instructions: {
    position: 'absolute',
    top: TOP_SAFE_AREA - 40,
    left: 0,
    right: 0,
    textAlign: 'center',
    fontSize: 18,
    color: '#fff',
    marginTop: 20,
    zIndex: 1,
  },
  score: {
    fontSize: 24,
    color: '#fff',
    textAlign: 'center',
    marginBottom: 30,
  },
  button: {
    backgroundColor: '#3498db',
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 25,
    marginTop: 20,
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  header: {
    position: 'absolute',
    top: 40,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    zIndex: 2,
  },
  scoreText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
  },
  timerText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
  },
  player: {
    position: 'absolute',
    width: PLAYER_SIZE,
    height: PLAYER_SIZE,
    borderRadius: PLAYER_SIZE / 2,
    backgroundColor: 'coral',
    borderWidth: 2,
    borderColor: '#fff',
  },
  orb: {
    position: 'absolute',
    width: ORB_SIZE,
    height: ORB_SIZE,
    borderRadius: ORB_SIZE / 2,
    backgroundColor: '#3498db',
    borderWidth: 2,
    borderColor: '#fff',
  },
});
