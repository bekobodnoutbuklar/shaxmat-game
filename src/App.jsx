import { useState, useEffect } from 'react'
import { Chess } from 'chess.js'
import ChessBoard from './components/ChessBoard.jsx'
import './App.css'

export default function App() {
  const [chess, setChess] = useState(() => new Chess())
  const [status, setStatus] = useState("White's turn")
  const [gameOver, setGameOver] = useState(false)

  useEffect(() => {
    const turn = chess.turn() === 'w' ? 'White' : 'Black'
    if (chess.in_checkmate()) {
      setStatus(`Checkmate! ${turn === 'White' ? 'Black' : 'White'} wins.`)
      setGameOver(true)
    } else if (chess.in_draw() || chess.in_stalemate()) {
      setStatus('Draw!')
      setGameOver(true)
    } else if (chess.in_check()) {
      setStatus(`${turn} is in check.`)
    } else {
      setStatus(`${turn}'s turn`)
    }
  }, [chess])

  const handleMove = (from, to, promotion) => {
    if (gameOver) return
    const move = chess.move({ from, to, promotion })
    if (move) {
      setChess(new Chess(chess.fen()))
    }
  }

  const newGame = () => {
    setChess(new Chess())
    setGameOver(false)
  }

  const undoMove = () => {
    if (gameOver) return
    chess.undo()
    setChess(new Chess(chess.fen()))
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>Chess</h1>
        <div className="status">{status}</div>
      </header>
      <ChessBoard chess={chess} onMove={handleMove} gameOver={gameOver} />
      <div className="controls">
        <button onClick={newGame}>New Game</button>
        <button onClick={undoMove} disabled={gameOver || chess.history().length === 0}>
          Undo Move
        </button>
      </div>
    </div>
  )
}
