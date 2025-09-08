import { MaterialCommunityIcons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, TextStyle } from 'react-native';
import { Player } from 'src/core/types';

type Props = {
  type: 'king'|'queen'|'rook'|'bishop'|'knight'|'pawn';
  player: Player;            // 'player1' = белые, 'player2' = чёрные
  size: number;              // пиксели, подгоняем под клетку
};

const ICON_NAME: Record<Props['type'], string> = {
  king:   'chess-king',
  queen:  'chess-queen',
  rook:   'chess-rook',
  bishop: 'chess-bishop',
  knight: 'chess-knight',
  pawn:   'chess-pawn',
};

export default function ChessPiece({ type, player, size }: Props) {
  const color = player === 'player1' ? '#f1ece0ff' : '#534e4eff';

  // Белым добавим "обводку" тенями, у иконок это работает как у текста
  const whiteShadow: TextStyle = player === 'player1'
    ? {
        textShadowColor: 'rgba(0,0,0,0.6)',
        textShadowOffset: { width: 0, height: 1 },
        textShadowRadius: 2,
      }
    : {};

  return (
    <MaterialCommunityIcons
      name={ICON_NAME[type] as any}
      size={Math.max(8, Math.floor(size))}
      color={color}
      style={[styles.icon, whiteShadow]}
    />
  );
}

const styles = StyleSheet.create({
  icon: { includeFontPadding: false, textAlignVertical: 'center' },
});
