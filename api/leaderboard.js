import { neon } from '@neondatabase/serverless';

const sql = neon(process.env.DATABASE_URL);

export default async function handler(req, res) {
  try {
    const rows = await sql`
      SELECT
        p.name,
        COUNT(g.id) AS total_games,
        COUNT(CASE WHEN
          (g.winner = 'X' AND g.player_x_id = p.id) OR
          (g.winner = 'O' AND g.player_o_id = p.id)
        THEN 1 END) AS wins,
        COUNT(CASE WHEN
          (g.winner = 'X' AND g.player_o_id = p.id) OR
          (g.winner = 'O' AND g.player_x_id = p.id)
        THEN 1 END) AS losses,
        COUNT(CASE WHEN g.winner = 'draw' THEN 1 END) AS draws
      FROM players p
      LEFT JOIN games g ON p.id = g.player_x_id OR p.id = g.player_o_id
      GROUP BY p.id, p.name
      HAVING COUNT(g.id) > 0
      ORDER BY COUNT(CASE WHEN
        (g.winner = 'X' AND g.player_x_id = p.id) OR
        (g.winner = 'O' AND g.player_o_id = p.id)
      THEN 1 END) DESC
      LIMIT 20
    `;
    return res.status(200).json(rows);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
