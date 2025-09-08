// src/components/game/GameBoard.tsx
import React, { useMemo, useState } from 'react';
import { LayoutChangeEvent, StyleSheet, Text, View } from 'react-native';
import { Board } from 'src/core/Board';
import { Piece } from 'src/core/Piece';
import { Move, Position } from 'src/core/types';
import AnimatedGamePiece from './AnimatedGamePiece';
import Square from './Square';

interface GameBoardProps {
  board: Board;
  onSquarePress: (position: Position) => void;
  highlightedSquares: Position[];
  hint: Move | null;

  /** Подписи (внешние) */
  showCoordinates?: boolean;
  orientation?: 'white' | 'black';
  coordColor?: string;
  floatOffset?: number;

  /** Новые «слоты»: содержимое над/под доской (трофеи и т.п.) */
  topAccessory?: React.ReactNode;
  bottomAccessory?: React.ReactNode;
  /** Фиксированные высоты слотов, чтобы доска не прыгала */
  topAccessoryHeight?: number;     // по умолчанию 26
  bottomAccessoryHeight?: number;  // по умолчанию 26
}

const BORDER_WIDTH = 2;

export default function GameBoard({
  board,
  onSquarePress,
  highlightedSquares,
  hint,

  showCoordinates = true,
  orientation = 'white',
  coordColor = '#847b7bff',
  floatOffset = 20,

  topAccessory,
  bottomAccessory,
  topAccessoryHeight = 26,
  bottomAccessoryHeight = 26,
}: GameBoardProps) {
  const [containerLayout, setContainerLayout] = useState<{ width: number; height: number } | null>(null);

  const handleLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    setContainerLayout({ width, height });
  };

  // Доступное место под квадрат доски внутри нашего виджета:
  // вычитаем зарезервированные слоты над/под доской
  const availW = containerLayout ? containerLayout.width : 0;
  const availH = containerLayout ? Math.max(0, containerLayout.height - topAccessoryHeight - bottomAccessoryHeight) : 0;
  const boardDisplaySize = Math.max(0, Math.min(availW, availH));

  // Внутренний квадрат (внутри рамки)
  const innerSize = Math.max(0, boardDisplaySize - (BORDER_WIDTH * 2));
  const playingSurfaceSize = innerSize;
  const squareSize = playingSurfaceSize > 0 ? playingSurfaceSize / board.size : 0;

  const pieces = useMemo(
    () => board.grid.flat().filter((p): p is Piece => p !== null),
    [board]
  );

  // Подписи с учётом ориентации
  const files = useMemo(() => {
    const arr = Array.from({ length: board.size }, (_, i) => String.fromCharCode(97 + i)); // a..h
    return orientation === 'white' ? arr : arr.slice().reverse();
  }, [board.size, orientation]);

  const ranks = useMemo(() => {
    const arr = Array.from({ length: board.size }, (_, i) => String(i + 1)); // 1..8
    return orientation === 'white' ? arr.slice().reverse() : arr;
  }, [board.size, orientation]);

  return (
    <View style={styles.wrap} onLayout={handleLayout}>
      {/* Верхний зарезервированный слот (например, трофеи белых) */}
      <View style={[styles.accessory, { height: topAccessoryHeight, width: boardDisplaySize }]}>
        {topAccessory}
      </View>

      {/* Квадрат доски по центру */}
      <View style={[styles.boardFrame, { width: boardDisplaySize, height: boardDisplaySize }]}>
        {/* Сетка клеток + фигуры */}
        <View style={styles.playingSurface}>
          {board.grid.map((row, rowIndex) => (
            <View key={rowIndex} style={styles.row}>
              {row.map((_, colIndex) => {
                const position = { row: rowIndex, col: colIndex };
                const isHighlighted = highlightedSquares.some(
                  (p) => p.row === rowIndex && p.col === colIndex
                );
                const isHintStart = hint?.from.row === rowIndex && hint.from.col === colIndex;
                const isHintEnd = hint?.to.row === rowIndex && hint.to.col === colIndex;

                return (
                  <Square
                    key={`${rowIndex}-${colIndex}`}
                    isLight={(rowIndex + colIndex) % 2 === 0}
                    onPress={() => onSquarePress(position)}
                    isHighlighted={isHighlighted}
                    isHintStart={isHintStart}
                    isHintEnd={isHintEnd}
                  />
                );
              })}
            </View>
          ))}

          {/* Фигуры поверх клеток */}
          <View style={StyleSheet.absoluteFill} pointerEvents="none">
            {pieces.map((piece) => (
              <AnimatedGamePiece
                key={String(piece.id)}
                piece={piece}
                squareSize={squareSize}
              />
            ))}
          </View>
        </View>

        {/* Внешние подписи (плавающие) */}
        {showCoordinates && playingSurfaceSize > 0 && (
          <>
            {/* Левая колонка рангов */}
            <View
              pointerEvents="none"
              style={[
                styles.floatingRanks,
                {
                  top: BORDER_WIDTH,
                  height: playingSurfaceSize,
                  left: -floatOffset,
                  width: floatOffset,
                },
              ]}
            >
              {ranks.map((r, i) => (
                <View
                  key={`left-${r}-${i}`}
                  style={{ height: squareSize, alignItems: 'center', justifyContent: 'center' }}
                >
                  <Text style={[styles.rankText, { color: coordColor }]}>{r}</Text>
                </View>
              ))}
            </View>

            {/* Нижняя строка файлов */}
            <View
              pointerEvents="none"
              style={[
                styles.floatingFiles,
                {
                  left: BORDER_WIDTH,
                  width: playingSurfaceSize,
                  bottom: -floatOffset,
                  height: floatOffset,
                },
              ]}
            >
              {files.map((f, i) => (
                <View key={`bot-${f}-${i}`} style={{ width: squareSize, alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={[styles.fileText, { color: coordColor }]}>{f}</Text>
                </View>
              ))}
            </View>
          </>
        )}
      </View>

      {/* Нижний зарезервированный слот (например, трофеи чёрных) */}
      <View style={[styles.accessoryBottom, { height: bottomAccessoryHeight, width: boardDisplaySize }]}>
        {bottomAccessory}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 15,
  },

  boardFrame: {
    borderWidth: BORDER_WIDTH,
    borderColor: '#3A2E28',
    borderRadius: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 12,
    backgroundColor: '#3A2E28',
  },
  playingSurface: {
    flex: 1,
    flexDirection: 'column',
    overflow: 'hidden',
    borderRadius: 3,
  },
  row: {
    flex: 1,
    flexDirection: 'row',
  },

  // Подписи
  floatingRanks: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  floatingFiles: {
    position: 'absolute',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  fileText: { fontSize: 12, fontWeight: '600', opacity: 0.9 },
  rankText: { fontSize: 12, fontWeight: '600', opacity: 0.9 },

  // Слоты над/под доской
  accessory: {
    alignItems: 'flex-end',
    justifyContent: 'center',
    marginBottom: 6, // вплотную к рамке, но не наезжает
  },
  accessoryBottom: {
    alignItems: 'flex-start',
    justifyContent: 'center',
    marginTop: 20, // чуть ниже, чтобы не задевать подписи файлов
  },
});
