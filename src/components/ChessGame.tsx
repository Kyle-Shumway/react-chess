import React, { useState, useCallback } from 'react';
import type { GameState, PieceColor } from '../types/chess';
import { createInitialBoard } from '../utils/chessUtils';
import { getValidMoves, isValidMove, isCastlingMove, getCastlingRookMove } from '../utils/moveValidation';
import { isInCheck, isCheckmate, isStalemate, updateCastlingRights } from '../utils/gameLogic';
import { ChessBoard } from './ChessBoard';
import './ChessGame.css';

export const ChessGame: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>({
    board: createInitialBoard(),
    currentPlayer: 'white',
    selectedSquare: null,
    validMoves: [],
    gameStatus: 'playing',
    castlingRights: {
      white: { kingside: true, queenside: true },
      black: { kingside: true, queenside: true }
    }
  });

  const handleSquareClick = useCallback((row: number, col: number) => {
    const { board, currentPlayer, selectedSquare, castlingRights } = gameState;
    const clickedPiece = board[row][col];
    const position = { row, col };

    if (selectedSquare === null) {
      if (clickedPiece && clickedPiece.color === currentPlayer) {
        const validMoves = getValidMoves(board, position, castlingRights);
        setGameState(prev => ({
          ...prev,
          selectedSquare: position,
          validMoves
        }));
      }
    } else {
      const selectedPiece = board[selectedSquare.row][selectedSquare.col];
      
      if (selectedSquare.row === row && selectedSquare.col === col) {
        setGameState(prev => ({
          ...prev,
          selectedSquare: null,
          validMoves: []
        }));
      } else if (clickedPiece && clickedPiece.color === currentPlayer) {
        const validMoves = getValidMoves(board, position, castlingRights);
        setGameState(prev => ({
          ...prev,
          selectedSquare: position,
          validMoves
        }));
      } else if (selectedPiece && isValidMove(board, selectedSquare, position, selectedPiece, castlingRights)) {
        const newBoard = board.map(row => [...row]);
        
        // Handle castling
        if (selectedPiece.type === 'king' && isCastlingMove(selectedSquare, position)) {
          const rookMove = getCastlingRookMove(selectedSquare, position);
          newBoard[position.row][position.col] = selectedPiece;
          newBoard[selectedSquare.row][selectedSquare.col] = null;
          newBoard[rookMove.to.row][rookMove.to.col] = newBoard[rookMove.from.row][rookMove.from.col];
          newBoard[rookMove.from.row][rookMove.from.col] = null;
        } else {
          newBoard[row][col] = selectedPiece;
          newBoard[selectedSquare.row][selectedSquare.col] = null;
        }
        
        // Update castling rights
        const newCastlingRights = updateCastlingRights(castlingRights, selectedSquare, position, selectedPiece);
        
        const nextPlayer: PieceColor = currentPlayer === 'white' ? 'black' : 'white';
        let newGameStatus: GameState['gameStatus'] = 'playing';
        
        if (isCheckmate(newBoard, nextPlayer, newCastlingRights)) {
          newGameStatus = 'checkmate';
        } else if (isStalemate(newBoard, nextPlayer, newCastlingRights)) {
          newGameStatus = 'stalemate';
        } else if (isInCheck(newBoard, nextPlayer)) {
          newGameStatus = 'check';
        }
        
        setGameState(prev => ({
          ...prev,
          board: newBoard,
          currentPlayer: nextPlayer,
          selectedSquare: null,
          validMoves: [],
          gameStatus: newGameStatus,
          castlingRights: newCastlingRights
        }));
      } else {
        setGameState(prev => ({
          ...prev,
          selectedSquare: null,
          validMoves: []
        }));
      }
    }
  }, [gameState]);

  const resetGame = () => {
    setGameState({
      board: createInitialBoard(),
      currentPlayer: 'white',
      selectedSquare: null,
      validMoves: [],
      gameStatus: 'playing',
      castlingRights: {
        white: { kingside: true, queenside: true },
        black: { kingside: true, queenside: true }
      }
    });
  };

  return (
    <div className="chess-game">
      <div className="game-info">
        <h1>Chess Game</h1>
        <div className="current-player">
          Current Player: {gameState.currentPlayer === 'white' ? '⚪ White' : '⚫ Black'}
        </div>
        {gameState.gameStatus !== 'playing' && (
          <div className={`game-status ${gameState.gameStatus}`}>
            {gameState.gameStatus === 'check' && 'Check!'}
            {gameState.gameStatus === 'checkmate' && `Checkmate! ${gameState.currentPlayer === 'white' ? 'Black' : 'White'} wins!`}
            {gameState.gameStatus === 'stalemate' && 'Stalemate! It\'s a draw!'}
          </div>
        )}
        <button onClick={resetGame} className="reset-button">
          Reset Game
        </button>
      </div>
      <ChessBoard
        board={gameState.board}
        selectedSquare={gameState.selectedSquare}
        validMoves={gameState.validMoves}
        onSquareClick={handleSquareClick}
      />
    </div>
  );
};