import pool from '../config/database.js';

const allowedStatuses = ['Pending', 'Confirmed', 'Preparing', 'Out for Delivery', 'Delivered', 'Cancelled'];

export async function createOrder(req, res, next) {
  const { customer_name: customerName, phone, delivery_address: address, items } = req.body;
  if (typeof customerName !== 'string' || customerName.trim().length < 2 || customerName.trim().length > 100 ||
      typeof phone !== 'string' || !/^[+()\d\s-]{7,20}$/.test(phone.trim()) ||
      typeof address !== 'string' || address.trim().length < 8 || address.trim().length > 500 ||
      !Array.isArray(items) || items.length < 1 || items.length > 50) {
    return res.status(400).json({ message: 'Provide valid delivery details and at least one order item.' });
  }

  const quantities = new Map();
  for (const item of items) {
    const id = Number(item?.food_id);
    const quantity = Number(item?.quantity);
    if (!Number.isInteger(id) || id < 1 || !Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
      return res.status(400).json({ message: 'Each item must have a valid food ID and quantity (1–99).' });
    }
    const combinedQuantity = (quantities.get(id) || 0) + quantity;
    if (combinedQuantity > 99) {
      return res.status(400).json({ message: 'A food item cannot be ordered more than 99 times.' });
    }
    quantities.set(id, combinedQuantity);
  }

  let connection;
  try {
    connection = await pool.getConnection();
    await connection.beginTransaction();
    const ids = [...quantities.keys()];
    const [foods] = await connection.query(
      `SELECT id, name, price FROM food_items WHERE is_available = 1 AND id IN (${ids.map(() => '?').join(',')}) FOR UPDATE`,
      ids
    );
    if (foods.length !== ids.length) {
      await connection.rollback();
      return res.status(400).json({ message: 'One or more items are no longer available. Refresh the menu and try again.' });
    }
    const foodById = new Map(foods.map((food) => [food.id, food]));
    const total = [...quantities.entries()].reduce((sum, [id, quantity]) => sum + foodById.get(id).price * quantity, 0);
    const [orderResult] = await connection.execute(
      'INSERT INTO orders (user_id, customer_name, phone, delivery_address, total_amount) VALUES (?, ?, ?, ?, ?)',
      [req.user.id, customerName.trim(), phone.trim(), address.trim(), total]
    );
    for (const [id, quantity] of quantities) {
      const food = foodById.get(id);
      await connection.execute(
        'INSERT INTO order_items (order_id, food_item_id, food_name, unit_price, quantity) VALUES (?, ?, ?, ?, ?)',
        [orderResult.insertId, id, food.name, food.price, quantity]
      );
    }
    await connection.commit();
    return res.status(201).json({ order: { id: orderResult.insertId, total_amount: total, status: 'Pending' } });
  } catch (error) {
    if (connection) {
      try {
        await connection.rollback();
      } catch (rollbackError) {
        return next(rollbackError);
      }
    }
    return next(error);
  } finally {
    connection?.release();
  }
}

async function loadOrder(id) {
  const [orders] = await pool.execute(
    `SELECT o.id, o.user_id, o.customer_name, o.phone, o.delivery_address, o.total_amount,
      o.status, o.created_at, u.name AS account_name, u.email AS account_email
     FROM orders o JOIN users u ON u.id = o.user_id WHERE o.id = ?`,
    [id]
  );
  if (!orders[0]) return null;
  const [items] = await pool.execute(
    'SELECT food_item_id, food_name, unit_price, quantity FROM order_items WHERE order_id = ? ORDER BY id',
    [id]
  );
  return { ...orders[0], items };
}

export async function listMyOrders(req, res, next) {
  try {
    const [orders] = await pool.execute(
      `SELECT o.id, o.total_amount, o.status, o.created_at,
        (SELECT COUNT(*) FROM order_items oi WHERE oi.order_id = o.id) AS item_count
       FROM orders o WHERE o.user_id = ? ORDER BY o.created_at DESC`,
      [req.user.id]
    );
    return res.json({ orders });
  } catch (error) {
    return next(error);
  }
}

export async function listOrders(req, res, next) {
  try {
    const [orders] = await pool.execute(
      `SELECT o.id, o.customer_name, o.phone, o.delivery_address, o.total_amount, o.status, o.created_at,
        u.email AS account_email, (SELECT COUNT(*) FROM order_items oi WHERE oi.order_id = o.id) AS item_count
       FROM orders o JOIN users u ON u.id = o.user_id ORDER BY o.created_at DESC`
    );
    return res.json({ orders });
  } catch (error) {
    return next(error);
  }
}

export async function getOrder(req, res, next) {
  try {
    const order = await loadOrder(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found.' });
    if (req.user.role !== 'admin' && order.user_id !== req.user.id) {
      return res.status(403).json({ message: 'You cannot view this order.' });
    }
    return res.json({ order });
  } catch (error) {
    return next(error);
  }
}

export async function updateOrderStatus(req, res, next) {
  try {
    const status = req.body.status;
    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ message: `Status must be one of: ${allowedStatuses.join(', ')}.` });
    }
    const [result] = await pool.execute('UPDATE orders SET status = ? WHERE id = ?', [status, req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ message: 'Order not found.' });
    return res.json({ order: await loadOrder(req.params.id) });
  } catch (error) {
    return next(error);
  }
}

export async function getStats(req, res, next) {
  try {
    const [[counts]] = await pool.execute(
      `SELECT (SELECT COUNT(*) FROM users WHERE role = 'customer') AS customers,
        (SELECT COUNT(*) FROM food_items WHERE is_available = 1) AS active_foods,
        (SELECT COUNT(*) FROM orders) AS total_orders,
        (SELECT COALESCE(SUM(total_amount), 0) FROM orders WHERE status <> 'Cancelled') AS revenue`
    );
    return res.json({ stats: counts });
  } catch (error) {
    return next(error);
  }
}
