import { FontAwesome5 } from '@expo/vector-icons';
import React from 'react';
import type { StyleProp } from 'react-native';
import { LayoutChangeEvent, Platform, StyleSheet, View, ViewStyle } from 'react-native';
import { Player } from 'src/core/types';

type PieceType = 'pawn' | 'knight' | 'bishop' | 'rook' | 'queen' | 'king';

const FA_NAME: Record<PieceType, keyof typeof FontAwesome5.glyphMap> = {
  king:   'chess-king',
  queen:  'chess-queen',
  rook:   'chess-rook',
  bishop: 'chess-bishop',
  knight: 'chess-knight',
  pawn:   'chess-pawn',
};

type GamePieceProps = {
  player: Player;
  type: PieceType;
  /** Фиксированный размер иконки (px). Если указан — пригодно для трофеев/списков */
  size?: number;
  /** Отступ от краёв клетки (0..1), если size не задан. 0.2 ≈ 80% от клетки */
  insetRatio?: number;
  /** Доп. стиль контейнера при необходимости */
  style?: StyleProp<ViewStyle>;
};

export default function GamePiece({ player, type, size, insetRatio = 0.3, style }: GamePieceProps) {
  const [edge, setEdge] = React.useState<number | null>(null);

  const onLayout = React.useCallback((e: LayoutChangeEvent) => {
    if (size) return;
    const { width, height } = e.nativeEvent.layout;
    const side = Math.min(width, height);
    setEdge(Number.isFinite(side) && side > 0 ? side : null);
  }, [size]);

  // Контейнер: либо size×size, либо 100% клетки
  const boxStyle: StyleProp<ViewStyle> = [
    styles.box,
    size ? { width: size, height: size } : { width: '100%', height: '100%' },
    style,
  ];

  // Уменьшаем саму иконку, не контейнер
  const base = size ?? (edge ? edge * (1 - insetRatio) : 0);
  const iconSize = base > 0 ? Math.floor(base) : 0;

  const color = player === 'player1' ? '#fff5e2' : '#242121';
  const shadowStyle =
    player === 'player1'
      ? { textShadowColor: 'rgba(53, 41, 41, 0.85)', textShadowRadius: 6, textShadowOffset: { width: 0, height: 0 } }
      : { textShadowColor: 'rgba(255, 250, 234, 1)', textShadowRadius: 6, textShadowOffset: { width: 0, height: 0 } };

  return (
    <View style={boxStyle} pointerEvents="none" onLayout={onLayout}>
      {iconSize > 0 && (
        <FontAwesome5
          name={FA_NAME[type]}
          size={iconSize}
          color={color}
          solid
          allowFontScaling={false}
          includeFontPadding={false}
          style={[
            shadowStyle,
            {
              height: iconSize,
              lineHeight: iconSize,
              textAlignVertical: 'center',
              transform: [{ translateY: Platform.OS === 'ios' ? -0.5 : -0.5 }],
            },
          ]}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
