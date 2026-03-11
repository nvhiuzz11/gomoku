import { neon } from '@neondatabase/serverless';

const sql = neon(process.env.DATABASE_URL);

export default async function handler(req, res) {
  try {
    await sql`
      CREATE TABLE IF NOT EXISTS players (
        id SERIAL PRIMARY KEY,
        name VARCHAR(50) NOT NULL UNIQUE,
        created_at TIMESTAMP DEFAULT NOW()
      )
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS games (
        id SERIAL PRIMARY KEY,
        player_x_id INTEGER REFERENCES players(id),
        player_o_id INTEGER REFERENCES players(id),
        winner VARCHAR(10),
        total_moves INTEGER DEFAULT 0,
        started_at TIMESTAMP DEFAULT NOW(),
        ended_at TIMESTAMP
      )
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS moves (
        id SERIAL PRIMARY KEY,
        game_id INTEGER REFERENCES games(id) ON DELETE CASCADE,
        player_id INTEGER REFERENCES players(id),
        position INTEGER NOT NULL,
        move_number INTEGER NOT NULL,
        created_at TIMESTAMP DEFAULT NOW()
      )
    `;

    res.status(200).json({ ok: true, message: 'Tables created' });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
}
