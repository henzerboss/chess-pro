import React, { useEffect, useRef } from 'react';
import { Animated } from 'react-native';
import { Piece } from 'src/core/Piece';
import GamePiece from './GamePiece';

interface AnimatedGamePieceProps {
  piece: Piece;
  squareSize: number;
}

export default function AnimatedGamePiece({ piece, squareSize }: AnimatedGamePieceProps) {
  const top = useRef(new Animated.Value(piece.position.row * squareSize)).current;
  const left = useRef(new Animated.Value(piece.position.col * squareSize)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(top,  { toValue: piece.position.row * squareSize, duration: 180, useNativeDriver: false }),
      Animated.timing(left, { toValue: piece.position.col * squareSize, duration: 180, useNativeDriver: false }),
    ]).start();
  }, [piece.position.row, piece.position.col, squareSize, top, left]);

  return (
    <Animated.View
      style={{
        position: 'absolute' as const,
        width: squareSize,
        height: squareSize,
        top,
        left,
      }}
    >
      <GamePiece player={piece.player} type={piece.type} />
    </Animated.View>
  );
}
