import type { Board, ChessPiece, Position, CastlingRights } from '../types/chess';

export const isValidMove = (
  board: Board,
  from: Position,
  to: Position,
  piece: ChessPiece,
  castlingRights?: CastlingRights
): boolean => {
  if (from.row === to.row && from.col === to.col) return false;
  
  if (to.row < 0 || to.row > 7 || to.col < 0 || to.col > 7) return false;
  
  const targetPiece = board[to.row][to.col];
  if (targetPiece && targetPiece.color === piece.color) return false;
  
  switch (piece.type) {
    case 'pawn':
      return isValidPawnMove(board, from, to, piece);
    case 'rook':
      return isValidRookMove(board, from, to);
    case 'knight':
      return isValidKnightMove(from, to);
    case 'bishop':
      return isValidBishopMove(board, from, to);
    case 'queen':
      return isValidQueenMove(board, from, to);
    case 'king':
      return isValidKingMove(board, from, to, piece, castlingRights);
    default:
      return false;
  }
};

const isValidPawnMove = (
  board: Board,
  from: Position,
  to: Position,
  piece: ChessPiece
): boolean => {
  const direction = piece.color === 'white' ? -1 : 1;
  const startRow = piece.color === 'white' ? 6 : 1;
  const rowDiff = to.row - from.row;
  const colDiff = Math.abs(to.col - from.col);
  
  if (colDiff === 0) {
    if (rowDiff === direction && !board[to.row][to.col]) {
      return true;
    }
    if (from.row === startRow && rowDiff === 2 * direction && !board[to.row][to.col]) {
      return true;
    }
  } else if (colDiff === 1 && rowDiff === direction && board[to.row][to.col]) {
    return true;
  }
  
  return false;
};

const isValidRookMove = (board: Board, from: Position, to: Position): boolean => {
  if (from.row !== to.row && from.col !== to.col) return false;
  
  return isPathClear(board, from, to);
};

const isValidKnightMove = (from: Position, to: Position): boolean => {
  const rowDiff = Math.abs(to.row - from.row);
  const colDiff = Math.abs(to.col - from.col);
  
  return (rowDiff === 2 && colDiff === 1) || (rowDiff === 1 && colDiff === 2);
};

const isValidBishopMove = (board: Board, from: Position, to: Position): boolean => {
  const rowDiff = Math.abs(to.row - from.row);
  const colDiff = Math.abs(to.col - from.col);
  
  if (rowDiff !== colDiff) return false;
  
  return isPathClear(board, from, to);
};

const isValidQueenMove = (board: Board, from: Position, to: Position): boolean => {
  return isValidRookMove(board, from, to) || isValidBishopMove(board, from, to);
};

const isValidKingMove = (
  board: Board,
  from: Position,
  to: Position,
  piece: ChessPiece,
  castlingRights?: CastlingRights
): boolean => {
  const rowDiff = Math.abs(to.row - from.row);
  const colDiff = Math.abs(to.col - from.col);
  
  // Normal king move
  if (rowDiff <= 1 && colDiff <= 1) {
    return true;
  }
  
  // Castling
  if (castlingRights && rowDiff === 0 && colDiff === 2) {
    return canCastle(board, from, to, piece, castlingRights);
  }
  
  return false;
};

const isPathClear = (board: Board, from: Position, to: Position): boolean => {
  const rowStep = to.row === from.row ? 0 : (to.row - from.row) / Math.abs(to.row - from.row);
  const colStep = to.col === from.col ? 0 : (to.col - from.col) / Math.abs(to.col - from.col);
  
  let currentRow = from.row + rowStep;
  let currentCol = from.col + colStep;
  
  while (currentRow !== to.row || currentCol !== to.col) {
    if (board[currentRow][currentCol]) return false;
    currentRow += rowStep;
    currentCol += colStep;
  }
  
  return true;
};

const canCastle = (
  board: Board,
  from: Position,
  to: Position,
  piece: ChessPiece,
  castlingRights: CastlingRights
): boolean => {
  const isKingside = to.col > from.col;
  const rights = castlingRights[piece.color];
  
  // Check if castling rights exist
  if (!(isKingside ? rights.kingside : rights.queenside)) {
    return false;
  }
  
  // King must be on starting position
  const startRow = piece.color === 'white' ? 7 : 0;
  if (from.row !== startRow || from.col !== 4) {
    return false;
  }
  
  // Check rook position
  const rookCol = isKingside ? 7 : 0;
  const rook = board[startRow][rookCol];
  if (!rook || rook.type !== 'rook' || rook.color !== piece.color) {
    return false;
  }
  
  // Check path is clear between king and rook
  const step = isKingside ? 1 : -1;
  const endCol = isKingside ? 7 : 0;
  for (let col = from.col + step; col !== endCol; col += step) {
    if (board[startRow][col]) {
      return false;
    }
  }
  
  return true;
};

export const isCastlingMove = (from: Position, to: Position): boolean => {
  return Math.abs(to.col - from.col) === 2 && from.row === to.row;
};

export const getCastlingRookMove = (kingFrom: Position, kingTo: Position): { from: Position; to: Position } => {
  const isKingside = kingTo.col > kingFrom.col;
  const row = kingFrom.row;
  
  if (isKingside) {
    return { from: { row, col: 7 }, to: { row, col: 5 } };
  } else {
    return { from: { row, col: 0 }, to: { row, col: 3 } };
  }
};

export const getValidMoves = (board: Board, from: Position, castlingRights?: CastlingRights): Position[] => {
  const piece = board[from.row][from.col];
  if (!piece) return [];
  
  const validMoves: Position[] = [];
  
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const to = { row, col };
      if (isValidMove(board, from, to, piece, castlingRights)) {
        validMoves.push(to);
      }
    }
  }
  
  return validMoves;
};