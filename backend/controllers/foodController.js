import pool from '../config/database.js';

const foodFields = 'id, name, description, price, image_url, category, is_vegetarian, is_available, created_at';
const categories = ['Soups', 'Starters', 'Tandoori', 'Curries', 'Noodles', 'Fried Rice', 'Biryanis', 'Rotis'];

export async function listFoods(req, res, next) {
  try {
    const conditions = [];
    const values = [];
    const includeUnavailable = req.query.includeUnavailable === 'true';
    if (includeUnavailable && req.user?.role !== 'admin') {
      return res.status(403).json({ message: 'Administrator access is required to view unavailable food items.' });
    }
    if (req.query.category && req.query.category !== 'All') {
      conditions.push('category = ?');
      values.push(req.query.category);
    }
    if (req.query.search) {
      conditions.push('(name LIKE ? OR description LIKE ?)');
      const search = `%${String(req.query.search).slice(0, 100)}%`;
      values.push(search, search);
    }
    if (!includeUnavailable) conditions.push('is_available = 1');
    const [foods] = await pool.execute(
      `SELECT ${foodFields} FROM food_items WHERE ${conditions.join(' AND ')} ORDER BY name`,
      values
    );
    return res.json({ foods });
  } catch (error) {
    return next(error);
  }
}

export async function getFood(req, res, next) {
  try {
    const [rows] = await pool.execute(
      `SELECT ${foodFields} FROM food_items WHERE id = ? LIMIT 1`,
      [req.params.id]
    );
    if (!rows[0]) return res.status(404).json({ message: 'Food item not found.' });
    return res.json({ food: rows[0] });
  } catch (error) {
    return next(error);
  }
}

function validateFood(body) {
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const description = typeof body.description === 'string' ? body.description.trim() : '';
  const price = Number(body.price);
  const imageUrl = typeof body.image_url === 'string' ? body.image_url.trim() : '';
  const category = typeof body.category === 'string' ? body.category : '';
  if (!name || name.length > 120 || description.length > 1000 ||
      !Number.isFinite(price) || price <= 0 || price > 100000 ||
      !categories.includes(category) ||
      (imageUrl && (!/^https?:\/\//i.test(imageUrl) || imageUrl.length > 500)) ||
      typeof body.is_vegetarian !== 'boolean') {
    return null;
  }
  return { name, description, price, imageUrl, category, vegetarian: body.is_vegetarian };
}

export async function createFood(req, res, next) {
  try {
    const food = validateFood(req.body);
    if (!food) return res.status(400).json({ message: 'Food details are invalid.' });
    const [result] = await pool.execute(
      'INSERT INTO food_items (name, description, price, image_url, category, is_vegetarian) VALUES (?, ?, ?, ?, ?, ?)',
      [food.name, food.description, food.price, food.imageUrl || null, food.category, food.vegetarian]
    );
    const [rows] = await pool.execute(`SELECT ${foodFields} FROM food_items WHERE id = ?`, [result.insertId]);
    return res.status(201).json({ food: rows[0] });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'A food item with that name already exists.' });
    }
    return next(error);
  }
}

export async function updateFood(req, res, next) {
  try {
    const food = validateFood(req.body);
    if (!food) return res.status(400).json({ message: 'Food details are invalid.' });
    const available = req.body.is_available === undefined ? true : req.body.is_available;
    if (typeof available !== 'boolean') return res.status(400).json({ message: 'Availability must be true or false.' });
    const [result] = await pool.execute(
      `UPDATE food_items SET name = ?, description = ?, price = ?, image_url = ?, category = ?,
       is_vegetarian = ?, is_available = ? WHERE id = ?`,
      [food.name, food.description, food.price, food.imageUrl || null, food.category, food.vegetarian, available, req.params.id]
    );
    if (!result.affectedRows) return res.status(404).json({ message: 'Food item not found.' });
    const [rows] = await pool.execute(`SELECT ${foodFields} FROM food_items WHERE id = ?`, [req.params.id]);
    return res.json({ food: rows[0] });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'A food item with that name already exists.' });
    }
    return next(error);
  }
}

export async function deleteFood(req, res, next) {
  try {
    const [result] = await pool.execute(
      'UPDATE food_items SET is_available = 0 WHERE id = ?',
      [req.params.id]
    );
    if (!result.affectedRows) return res.status(404).json({ message: 'Food item not found.' });
    return res.json({ message: 'Food item removed from the menu.' });
  } catch (error) {
    return next(error);
  }
}
