import { neon } from '@neondatabase/serverless';

const sql = neon(process.env.DATABASE_URL);

export default async function handler(req, res) {
  if (req.method === 'POST') {
    const { playerXId, playerOId, winner, totalMoves, moves } = req.body;
    try {
      // Create game record
      const gameRows = await sql`
        INSERT INTO games (player_x_id, player_o_id, winner, total_moves, ended_at)
        VALUES (${playerXId}, ${playerOId}, ${winner}, ${totalMoves}, NOW())
        RETURNING id
      `;
      const gameId = gameRows[0].id;

      // Insert moves in batch
      if (moves && moves.length > 0) {
        for (const move of moves) {
          await sql`
            INSERT INTO moves (game_id, player_id, position, move_number)
            VALUES (${gameId}, ${move.playerId}, ${move.position}, ${move.moveNumber})
          `;
        }
      }

      return res.status(200).json({ ok: true, gameId });
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }

  // GET - recent games with player names
  try {
    const rows = await sql`
      SELECT g.id, g.winner, g.total_moves, g.ended_at,
             px.name AS player_x_name, po.name AS player_o_name
      FROM games g
      JOIN players px ON g.player_x_id = px.id
      JOIN players po ON g.player_o_id = po.id
      ORDER BY g.ended_at DESC
      LIMIT 20
    `;
    return res.status(200).json(rows);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
