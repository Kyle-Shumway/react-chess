import type { Board, PieceColor, Position, CastlingRights, ChessPiece } from '../types/chess';
import { isValidMove } from './moveValidation';

export const findKing = (board: Board, color: PieceColor): Position | null => {
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const piece = board[row][col];
      if (piece && piece.type === 'king' && piece.color === color) {
        return { row, col };
      }
    }
  }
  return null;
};

export const isInCheck = (board: Board, color: PieceColor): boolean => {
  const kingPosition = findKing(board, color);
  if (!kingPosition) return false;

  const opponentColor: PieceColor = color === 'white' ? 'black' : 'white';

  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const piece = board[row][col];
      if (piece && piece.color === opponentColor) {
        if (isValidMove(board, { row, col }, kingPosition, piece)) {
          return true;
        }
      }
    }
  }

  return false;
};

export const isCheckmate = (board: Board, color: PieceColor, castlingRights?: CastlingRights): boolean => {
  if (!isInCheck(board, color)) return false;

  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const piece = board[row][col];
      if (piece && piece.color === color) {
        for (let toRow = 0; toRow < 8; toRow++) {
          for (let toCol = 0; toCol < 8; toCol++) {
            if (isValidMove(board, { row, col }, { row: toRow, col: toCol }, piece, castlingRights)) {
              const newBoard = board.map(r => [...r]);
              newBoard[toRow][toCol] = piece;
              newBoard[row][col] = null;
              
              if (!isInCheck(newBoard, color)) {
                return false;
              }
            }
          }
        }
      }
    }
  }

  return true;
};

export const updateCastlingRights = (
  castlingRights: CastlingRights,
  from: Position,
  to: Position,
  piece: ChessPiece
): CastlingRights => {
  const newRights = JSON.parse(JSON.stringify(castlingRights)) as CastlingRights;
  
  // If king moves, lose all castling rights for that color
  if (piece.type === 'king') {
    newRights[piece.color].kingside = false;
    newRights[piece.color].queenside = false;
  }
  
  // If rook moves from starting position, lose castling rights for that side
  if (piece.type === 'rook') {
    const startRow = piece.color === 'white' ? 7 : 0;
    if (from.row === startRow) {
      if (from.col === 0) {
        newRights[piece.color].queenside = false;
      } else if (from.col === 7) {
        newRights[piece.color].kingside = false;
      }
    }
  }
  
  // If rook is captured, lose castling rights for that side
  const capturedStartRow = piece.color === 'white' ? 0 : 7;
  if (to.row === capturedStartRow) {
    const capturedColor = piece.color === 'white' ? 'black' : 'white';
    if (to.col === 0) {
      newRights[capturedColor].queenside = false;
    } else if (to.col === 7) {
      newRights[capturedColor].kingside = false;
    }
  }
  
  return newRights;
};

export const isStalemate = (board: Board, color: PieceColor, castlingRights?: CastlingRights): boolean => {
  if (isInCheck(board, color)) return false;

  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const piece = board[row][col];
      if (piece && piece.color === color) {
        for (let toRow = 0; toRow < 8; toRow++) {
          for (let toCol = 0; toCol < 8; toCol++) {
            if (isValidMove(board, { row, col }, { row: toRow, col: toCol }, piece, castlingRights)) {
              const newBoard = board.map(r => [...r]);
              newBoard[toRow][toCol] = piece;
              newBoard[row][col] = null;
              
              if (!isInCheck(newBoard, color)) {
                return false;
              }
            }
          }
        }
      }
    }
  }

  return true;
};