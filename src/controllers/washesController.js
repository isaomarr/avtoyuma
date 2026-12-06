import { pool } from "../db/pool.js";

const COLUMNS = `id, name, city, address, box_count AS "boxCount", status`;

// GET /washes — yalnız ACTIVE məntəqələr. Filtr: ?city=Baku
export async function listWashes(req, res) {
  const { city } = req.query;
  const conditions = [`status = 'ACTIVE'`];
  const params = [];

  if (city) {
    params.push(city);
    conditions.push(`lower(city) = lower($${params.length})`);
  }

  const sql = `SELECT ${COLUMNS} FROM washes WHERE ${conditions.join(" AND ")} ORDER BY id`;
  const result = await pool.query(sql, params);
  res.json(result.rows);
}

export async function getWash(req, res) {
  const id = Number(req.params.id);
  const result = await pool.query(`SELECT ${COLUMNS} FROM washes WHERE id = $1`, [id]);
  const wash = result.rows[0];

  if (!wash) {
    return res.status(404).json({ error: "Wash not found" });
  }

  res.json(wash);
}

export async function createWash(req, res) {
  const { name, city, address, boxCount, status = "PENDING" } = req.body;

  const result = await pool.query(
    `INSERT INTO washes (name, city, address, box_count, status)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING ${COLUMNS}`,
    [name, city, address, boxCount, status]
  );

  res.status(201).json(result.rows[0]);
}

export async function updateWash(req, res) {
  const id = Number(req.params.id);
  const found = await pool.query(`SELECT ${COLUMNS} FROM washes WHERE id = $1`, [id]);
  const old = found.rows[0];

  if (!old) {
    return res.status(404).json({ error: "Wash not found" });
  }

  const wash = { ...old, ...req.body };

  const result = await pool.query(
    `UPDATE washes
     SET name = $1, city = $2, address = $3, box_count = $4, status = $5
     WHERE id = $6
     RETURNING ${COLUMNS}`,
    [wash.name, wash.city, wash.address, wash.boxCount, wash.status, id]
  );

  res.json(result.rows[0]);
}

export async function deleteWash(req, res) {
  const id = Number(req.params.id);
  const result = await pool.query("DELETE FROM washes WHERE id = $1", [id]);

  if (result.rowCount === 0) {
    return res.status(404).json({ error: "Wash not found" });
  }

  res.status(204).end();
}
