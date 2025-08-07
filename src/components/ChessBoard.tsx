import React from 'react';
import type { Board, Position } from '../types/chess';
import { getPieceSymbol } from '../utils/chessUtils';
import './ChessBoard.css';

interface ChessBoardProps {
  board: Board;
  selectedSquare: Position | null;
  validMoves: Position[];
  onSquareClick: (row: number, col: number) => void;
}

export const ChessBoard: React.FC<ChessBoardProps> = ({
  board,
  selectedSquare,
  validMoves,
  onSquareClick
}) => {
  const isSquareSelected = (row: number, col: number): boolean => {
    return selectedSquare?.row === row && selectedSquare?.col === col;
  };

  const isValidMove = (row: number, col: number): boolean => {
    return validMoves.some(move => move.row === row && move.col === col);
  };

  const getSquareColor = (row: number, col: number): string => {
    const isLight = (row + col) % 2 === 0;
    if (isSquareSelected(row, col)) return 'selected';
    if (isValidMove(row, col)) return 'valid-move';
    return isLight ? 'light' : 'dark';
  };

  return (
    <div className="chess-board">
      {board.map((row, rowIndex) =>
        row.map((piece, colIndex) => (
          <div
            key={`${rowIndex}-${colIndex}`}
            className={`square ${getSquareColor(rowIndex, colIndex)}`}
            onClick={() => onSquareClick(rowIndex, colIndex)}
          >
            {piece && (
              <span className="piece">
                {getPieceSymbol(piece)}
              </span>
            )}
          </div>
        ))
      )}
    </div>
  );
};