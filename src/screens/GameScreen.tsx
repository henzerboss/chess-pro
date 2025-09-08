import { FontAwesome5 } from '@expo/vector-icons';
import { RouteProp, useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { Asset } from 'expo-asset';
import * as FileSystem from 'expo-file-system';
import cloneDeep from 'lodash/cloneDeep';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import WebView, { WebViewMessageEvent } from 'react-native-webview';

import ActionButton from 'src/components/game/ActionButton';
import GameBoard from 'src/components/game/GameBoard';
import GameOverModal from 'src/components/game/GameOverModal';
import GamePiece from 'src/components/game/GamePiece';
import Header from 'src/components/Header';
import { AI } from 'src/core/AI';
import type { Difficulty } from 'src/core/difficulty';
import { Game } from 'src/core/Game';
import { Move, PieceType, Position } from 'src/core/types';
import { useThemeColors } from 'src/hooks/useThemeColors';
import { StatsManager } from 'src/services/StatsManager';
import { RootStackParamList } from '../../App';

type GameScreenRouteProp = RouteProp<RootStackParamList, 'Game'>;
type NavigationProps = StackNavigationProp<RootStackParamList>;
type Props = { route: GameScreenRouteProp };

const order: Difficulty[] = ['beginner', 'casual', 'club', 'expert', 'grandmaster'];
const bumpDifficulty = (d?: Difficulty): Difficulty => {
  const idx = d ? order.indexOf(d) : -1;
  return order[Math.min(order.length - 1, Math.max(0, idx) + 1)];
};

const DISPLAY_ORDER: PieceType[] = ['queen', 'rook', 'bishop', 'knight', 'pawn'];
const INITIAL_COUNTS: Record<PieceType, number> = {
  pawn: 8, knight: 2, bishop: 2, rook: 2, queen: 1, king: 1,
};

// начальные лимиты в секундах (null = без таймера)
const VARIANT_TIME: Record<string, number | null> = {
  classic: 60 * 60,
  rapid: 15 * 60,
  blitz: 5 * 60,
  '50move': null,
};

export default function GameScreen({ route }: Props) {
  const { variant, mode, difficulty } = route.params;
  const effectiveDifficulty = (difficulty as Difficulty) ?? 'club';
  const colors = useThemeColors();
  const { t } = useTranslation();
  const navigation = useNavigation<NavigationProps>();

  const [game, setGame] = useState(() => new Game(variant));
  const [isAiThinking, setIsAiThinking] = useState(false);
  const [selectedPiecePos, setSelectedPiecePos] = useState<Position | null>(null);
  const [gameOverState, setGameOverState] = useState<'player1' | 'player2' | 'draw' | null>(null);
  const [gameOverVisible, setGameOverVisible] = useState(false);

  // стартовое время партии для рекорда
  const startTimeRef = useRef<number | null>(Date.now());

  // подсказка
  const [hintMove, setHintMove] = useState<Move | null>(null);
  const [hintLoading, setHintLoading] = useState(false);

  // таймеры
  const [timeLeft, setTimeLeft] = useState(() => ({
    player1: VARIANT_TIME[variant] ?? null,
    player2: VARIANT_TIME[variant] ?? null,
  }));

  // тик таймера + фикс поражения по времени
  useEffect(() => {
    const usingClocks = timeLeft.player1 !== null || timeLeft.player2 !== null;
    if (!usingClocks) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (gameOverState) return prev;
        const side = game.currentPlayer;
        const cur = prev[side];
        if (cur === null) return prev;
        const nextVal = Math.max(0, cur - 1);
        const next = { ...prev, [side]: nextVal };

        // время вышло — победа другого цвета
        if (nextVal === 0 && !gameOverState) {
          const winner = side === 'player1' ? 'player2' : 'player1';
          setGameOverState(winner);
          setGameOverVisible(true);

          // запись в статистику при игре против ИИ
          if (mode === 'ai') {
            const elapsedSec = startTimeRef.current ? Math.floor((Date.now() - startTimeRef.current) / 1000) : undefined;
            const result = winner === 'player1' ? 'win' : 'loss';
            StatsManager.recordGame(variant, effectiveDifficulty, result as any, result === 'win' ? elapsedSec : undefined);
          }
        }
        return next;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [game.currentPlayer, timeLeft.player1, timeLeft.player2, mode, variant, effectiveDifficulty, gameOverState]);

  const formatTime = (sec: number | null) => {
    if (sec === null) return '∞';
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  // --- WebView + Stockfish ---
  const webViewRef = useRef<WebView>(null);
  const [engineHtml, setEngineHtml] = useState<string | null>(null);

  useEffect(() => {
    const loadAssetsAndBuildHtml = async () => {
      try {
        const html = Asset.fromModule(require('../../assets/stockfish/stockfish-loader.html'));
        const js   = Asset.fromModule(require('../../assets/stockfish/stockfish.browser.js.txt'));
        const wasm = Asset.fromModule(require('../../assets/stockfish/stockfish.wasm'));

        await Promise.all([html.downloadAsync(), js.downloadAsync(), wasm.downloadAsync()]);

        const htmlUri = html.localUri ?? html.uri;
        const jsUri   = js.localUri   ?? js.uri;
        const wasmUri = wasm.localUri ?? wasm.uri;

        const readText = async (uri: string) =>
          uri.startsWith('file://') ? FileSystem.readAsStringAsync(uri) : (await fetch(uri)).text();

        let htmlText = await readText(htmlUri);
        const jsText = await readText(jsUri);

        let wasmBase64: string;
        if ((wasm.localUri ?? '').startsWith('file://')) {
          wasmBase64 = await FileSystem.readAsStringAsync(wasm.localUri!, { encoding: FileSystem.EncodingType.Base64 });
        } else {
          const buf = await (await fetch(wasmUri)).arrayBuffer();
          const bytes = new Uint8Array(buf);
          let bin = '';
          for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
          // @ts-ignore
          wasmBase64 = typeof btoa === 'function' ? btoa(bin) : Buffer.from(bin, 'binary').toString('base64');
        }

        const bootstrap = `
<script>
  window.STOCKFISH_WASM_BASE64 = ${JSON.stringify(wasmBase64)};
  window.STOCKFISH_JS_CODE = ${JSON.stringify(jsText)};
</script>`.trim();

        if (htmlText.includes('<body>')) {
          htmlText = htmlText.replace('<body>', `<body>\n${bootstrap}\n`);
        } else if (htmlText.includes('<head>')) {
          htmlText = htmlText.replace('<head>', `<head>\n${bootstrap}\n`);
        } else {
          htmlText = `${bootstrap}\n${htmlText}`;
        }

        setEngineHtml(htmlText);
      } catch (e) {
        console.error('Failed to load stockfish assets', e);
      }
    };
    loadAssetsAndBuildHtml();
  }, []);

  const sendCommandToWebView = useCallback((command: string) => {
    if (webViewRef.current) webViewRef.current.postMessage(command);
  }, []);

  const aiRef = useRef<AI | null>(null);
  if (!aiRef.current) aiRef.current = new AI(sendCommandToWebView);
  const ai = aiRef.current;

  const handleWebViewMessage = (event: WebViewMessageEvent) => {
    const messageFromWebView = String(event.nativeEvent.data ?? '');
    ai.onMessage(messageFromWebView);
  };

  // AI ход
  useEffect(() => {
    if (mode === 'ai' && game.currentPlayer === 'player2' && !gameOverState) {
      let cancelled = false;
      const getAiMove = async () => {
        setIsAiThinking(true);
        const bestMove = await ai.findBestMove(game, effectiveDifficulty);
        if (!cancelled && bestMove) handleMove(bestMove);
        setIsAiThinking(false);
      };
      const timer = setTimeout(getAiMove, 250);
      return () => { cancelled = true; clearTimeout(timer); };
    }
  }, [game, mode, gameOverState, effectiveDifficulty, ai]);

  // конец игры по правилам (мат/пат/правила ничьи) + статистика
  useEffect(() => {
    const w = game.checkGameOver();
    if (w) {
      if (mode === 'ai') {
        const result = w === 'player1' ? 'win' : w === 'player2' ? 'loss' : 'draw';
        const elapsedSec = startTimeRef.current ? Math.floor((Date.now() - startTimeRef.current) / 1000) : undefined;
        // рекорд сохраняем только для побед
        StatsManager.recordGame(variant, effectiveDifficulty, result as any, result === 'win' ? elapsedSec : undefined);
      }
      const timer = setTimeout(() => { setGameOverState(w); setGameOverVisible(true); }, 400);
      return () => clearTimeout(timer);
    }
  }, [game, mode, variant, effectiveDifficulty]);

  // подсчёт сбитых фигур
  const captured = useMemo(() => {
    const countAlive = (player: 'player1' | 'player2') => {
      const map: Record<PieceType, number> = { pawn:0, knight:0, bishop:0, rook:0, queen:0, king:0 };
      for (const p of game.board.getAllPieces(player)) {
        map[p.type] = (map[p.type] ?? 0) + 1;
      }
      return map;
    };
    const aliveP1 = countAlive('player1');
    const aliveP2 = countAlive('player2');
    const capP1: Record<PieceType, number> = { pawn:0, knight:0, bishop:0, rook:0, queen:0, king:0 };
    const capP2: Record<PieceType, number> = { pawn:0, knight:0, bishop:0, rook:0, queen:0, king:0 };
    (Object.keys(INITIAL_COUNTS) as PieceType[]).forEach((type) => {
      capP1[type] = Math.max(0, (INITIAL_COUNTS[type] ?? 0) - (aliveP1[type] ?? 0));
      capP2[type] = Math.max(0, (INITIAL_COUNTS[type] ?? 0) - (aliveP2[type] ?? 0));
    });
    return { player1: capP1, player2: capP2 };
  }, [game]);

  const renderCapturedRow = (who: 'player1' | 'player2') => {
    const counts = captured[who];
    const items = DISPLAY_ORDER
      .map((type) => ({ type, count: counts[type] ?? 0 }))
      .filter((it) => it.count > 0);
    return (
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.capturedRow}
        style={styles.capturedScroll}
      >
        {items.map(({ type, count }) => (
          <View key={`${who}-${type}`} style={styles.capturedItem}>
            <GamePiece player={who} type={type} size={22} />
            {count > 1 && <Text style={styles.capturedCount}>×{count}</Text>}
          </View>
        ))}
      </ScrollView>
    );
  };

  const highlightedSquares = useMemo(() => {
    if (!selectedPiecePos || gameOverState) return [];
    return game
      .getAllPossibleMovesForCurrentPlayer()
      .filter((m) => m.from.row === selectedPiecePos.row && m.from.col === selectedPiecePos.col)
      .map((m) => m.to);
  }, [game, selectedPiecePos, gameOverState]);

  const handleMove = (move: Move) => {
    setHintMove(null);
    const newGame = cloneDeep(game);
    newGame.makeMove(move);
    setGame(newGame);
    setSelectedPiecePos(null);
  };

  const handleSquarePress = (position: Position) => {
    if (gameOverState || isAiThinking || (mode === 'ai' && game.currentPlayer === 'player2')) return;
    const pieceAtTap = game.board.getPieceAt(position);
    if (selectedPiecePos) {
      const moveFromSelected = game
        .getAllPossibleMovesForCurrentPlayer()
        .find(m =>
          m.from.row === selectedPiecePos.row &&
          m.from.col === selectedPiecePos.col &&
          m.to.row   === position.row &&
          m.to.col   === position.col
        );
      if (moveFromSelected) { handleMove(moveFromSelected); return; }
      if (pieceAtTap && pieceAtTap.player === game.currentPlayer) { setSelectedPiecePos(position); return; }
      setSelectedPiecePos(null); return;
    }
    if (pieceAtTap && pieceAtTap.player === game.currentPlayer) setSelectedPiecePos(position);
  };

  const handleRestart = () => {
    setGameOverVisible(false);
    setGameOverState(null);
    setGame(new Game(variant));
    setSelectedPiecePos(null);
    setIsAiThinking(false);
    setHintMove(null);
    ai.stop();
    ai.sendCommandToWebView('ucinewgame');
    setTimeLeft({ player1: VARIANT_TIME[variant] ?? null, player2: VARIANT_TIME[variant] ?? null });
    startTimeRef.current = Date.now();
  };

  const handleGoToMenu = () => navigation.navigate('Home');

  const handleHint = async () => {
    if (gameOverState || isAiThinking || hintLoading) return;
    setHintLoading(true);
    const hintDifficulty = bumpDifficulty(effectiveDifficulty);
    const best = await ai.findBestMove(game, hintDifficulty);
    setHintMove(best || null);
    setHintLoading(false);
  };

  if (!engineHtml) {
    return (
      <SafeAreaView style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" />
        <Text style={{ color: colors.text, marginTop: 10 }}>{t('loading_engine')}</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={['bottom', 'left', 'right']}>
      <View style={styles.webViewContainer}>
        <WebView
          ref={webViewRef}
          source={{ html: engineHtml, baseUrl: '' }}
          onMessage={handleWebViewMessage}
          javaScriptEnabled
          originWhitelist={['*']}
          allowFileAccess
          allowFileAccessFromFileURLs
          allowUniversalAccessFromFileURLs
        />
      </View>

      <Header showBackButton />

      {/* ───── Верхняя панель: таймеры + чей ход ───── */}
      <View style={styles.topBar}>
        <View style={styles.timerCell}>
          <FontAwesome5
            name="chess-king"
            size={16}
            color="#fff5e2"
            style={styles.timerIconWhite}
          />
          <Text style={[styles.timerText, { color: colors.text }]}>
            {formatTime(timeLeft.player1)}
          </Text>
        </View>

        <View style={styles.centerCell}>
          <Text style={[styles.turnText, { color: colors.text }]}>
            {isAiThinking ? '...' : t('game_turn', { player: t(`${game.currentPlayer}_genitive`) })}
          </Text>
        </View>

        <View style={styles.timerCell}>
          <FontAwesome5
            name="chess-king"
            size={16}
            color="#242121"
            style={styles.timerIconBlack}
          />
          <Text style={[styles.timerText, { color: colors.text }]}>
            {formatTime(timeLeft.player2)}
          </Text>
        </View>
      </View>

      <View style={styles.boardContainer}>
        <GameBoard
          board={game.board}
          onSquarePress={handleSquarePress}
          highlightedSquares={highlightedSquares}
          hint={hintMove}
          topAccessory={renderCapturedRow('player1')}
          bottomAccessory={renderCapturedRow('player2')}
          topAccessoryHeight={26}
          bottomAccessoryHeight={26}
        />
      </View>

      <View style={styles.bottomBar}>
        <ActionButton title={t('game_rules')} iconName="info" onPress={() => navigation.navigate('Rules', { variant })} />
        <ActionButton title={t('game_hint')} iconName="help-circle" onPress={handleHint} />
        <ActionButton title={t('game_restart')} iconName="refresh-cw" onPress={handleRestart} />
      </View>

      <GameOverModal
        visible={gameOverVisible}
        winner={gameOverState}
        onRestart={handleRestart}
        onGoToMenu={handleGoToMenu}
        onClose={() => setGameOverVisible(false)}
      />
    </SafeAreaView>
  );
}

const BOTTOM_BAR_HEIGHT = 80;
const TOPBAR_HEIGHT = 52;
const CAPTURED_ROW_H = 24;

const styles = StyleSheet.create({
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  webViewContainer: { position: 'absolute', top: -9999, left: -9999, width: 1, height: 1, opacity: 0 },

  topBar: {
    height: TOPBAR_HEIGHT,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  centerCell: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  turnText: { fontSize: 18, fontWeight: '700', textAlign: 'center' },

  timerCell: {
    width: 70,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timerText: { fontSize: 14, fontWeight: '600' },

  capturedScroll: { height: CAPTURED_ROW_H },
  capturedRow: { alignItems: 'center', height: CAPTURED_ROW_H, gap: 6 },
  capturedItem: { flexDirection: 'row', alignItems: 'center', marginRight: 6 },
  capturedCount: { marginLeft: -5, fontSize: 12, fontWeight: '600', color: '#888' },

  boardContainer: { flex: 1, justifyContent: 'center', padding: 15 },
  bottomBar: {
    height: BOTTOM_BAR_HEIGHT,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingHorizontal: 20,
  },

  // иконки королей в таймерах
  timerIconWhite: {
    marginBottom: 2,
    textShadowColor: 'rgba(0,0,0,0.85)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 3,
  },
  timerIconBlack: {
    marginBottom: 2,
    textShadowColor: 'rgba(255, 250, 231, 1)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 6,
  },
});
