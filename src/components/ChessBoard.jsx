import { useState } from 'react'

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']
const RANKS = [8, 7, 6, 5, 4, 3, 2, 1]

const PIECE_UNICODE = {
  w: { k: '♔', q: '♕', r: '♖', b: '♗', n: '♘', p: '♙' },
  b: { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' },
}

export default function ChessBoard({ chess, onMove, gameOver }) {
  const [selected, setSelected] = useState(null)
  const [promotion, setPromotion] = useState(null)

  const sq = (file, rank) => `${file}${rank}`

  const legalTargets = () => {
    const targets = new Set()
    if (!selected) return targets
    chess
      .moves({ verbose: true })
      .filter((m) => m.from === sq(selected.file, selected.rank))
      .forEach((m) => targets.add(m.to))
    return targets
  }

  const handleClick = (file, rank) => {
    if (gameOver || promotion) return
    const target = sq(file, rank)
    const piece = chess.get(target)

    if (selected) {
      const from = sq(selected.file, selected.rank)
      const move = chess
        .moves({ verbose: true })
        .find((m) => m.from === from && m.to === target)
      if (move) {
        if (move.promotion) {
          setPromotion({ from, to: target })
        } else {
          onMove(from, target, null)
          setSelected(null)
        }
      } else if (piece && piece.color === chess.turn()) {
        setSelected({ file, rank })
      } else {
        setSelected(null)
      }
    } else if (piece && piece.color === chess.turn()) {
      setSelected({ file, rank })
    }
  }

  const completePromotion = (piece) => {
    if (!promotion) return
    onMove(promotion.from, promotion.to, piece)
    setPromotion(null)
  }

  const targets = legalTargets()
  const isSelected = (file, rank) =>
    selected && selected.file === file && selected.rank === rank
  const isLegal = (file, rank) => targets.has(sq(file, rank))

  return (
    <div className="board-wrapper">
      {promotion && (
        <div className="promotion-overlay">
          <div className="promotion-dialog">
            <div>Pawn promotion — choose a piece:</div>
            <div className="promotion-options">
              {['q', 'r', 'b', 'n'].map((p) => (
                <button key={p} type="button" onClick={() => completePromotion(p)}>
                  {PIECE_UNICODE[chess.turn()][p]}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
      <div className="board">
        {RANKS.map((rank) => (
          <div key={rank} className="board-row">
            <div className="rank-label">{rank}</div>
            {FILES.map((file, fi) => {
              const ri = rank - 1
              const isDark = (fi + ri) % 2 === 0
              const piece = chess.get(sq(file, rank))
              return (
                <div
                  key={file}
                  className={`square ${isDark ? 'dark' : 'light'} ${
                    isSelected(file, rank) ? 'selected' : ''
                  } ${isLegal(file, rank) ? 'legal' : ''}`}
                  onClick={() => handleClick(file, rank)}
                >
                  {piece ? PIECE_UNICODE[piece.color][piece.type] : ''}
                </div>
              )
            })}
          </div>
        ))}
        <div className="files-label">
          {FILES.map((file) => (
            <span key={file} className="file-label">{file}</span>
          ))}
        </div>
      </div>
    </div>
  )
}
