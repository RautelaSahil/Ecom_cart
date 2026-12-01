import test from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import { connectDB } from '../src/config/db.js';
import { createApp } from '../src/app.js';
import { seedDatabase } from '../src/seed/seed.js';

const TEST_DB_URI = 'mongodb://127.0.0.1:27017/ecom_cart_test';
let server;
let baseUrl;
let seededProducts = [];

test.before(async () => {
  process.env.JWT_SECRET = 'test_secret_key';
  await connectDB(TEST_DB_URI);
  await mongoose.connection.dropDatabase();
  await seedDatabase();

  const app = createApp();
  await new Promise((resolve) => {
    server = app.listen(0, '127.0.0.1', () => {
      baseUrl = `http://127.0.0.1:${server.address().port}`;
      resolve();
    });
  });

  const res = await fetch(`${baseUrl}/api/products?limit=20`);
  seededProducts = (await res.json()).products;
});

test.after(async () => {
  if (server) await new Promise((resolve) => server.close(resolve));
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

test('GET /api/products filters by category, search, and price sort in INR', async () => {
  const res = await fetch(`${baseUrl}/api/products?category=Audio&sort=price-asc`);
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.ok(data.products.length >= 3);
  assert.ok(data.products.every((p) => p.category === 'Audio' && p.price >= 1000));
  for (let i = 1; i < data.products.length; i++) {
    assert.ok(data.products[i].price >= data.products[i - 1].price);
  }

  const searchRes = await fetch(`${baseUrl}/api/products?search=Titanium`);
  assert.ok((await searchRes.json()).products.some((p) => p.name.includes('Titanium')));
});

test('Guest cart lifecycle: add, update quantity, stock guard, remove', async () => {
  const headers = { 'x-cart-session': 'test-guest-session-01', 'Content-Type': 'application/json' };
  const product = seededProducts[0];

  let res = await fetch(`${baseUrl}/api/cart/items`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ productId: product._id, quantity: 2 }),
  });
  assert.equal(res.status, 200);
  let cart = await res.json();
  assert.equal(cart.items.length, 1);
  assert.equal(cart.summary.itemCount, 2);
  assert.equal(cart.summary.freeShippingThreshold, 10000);

  res = await fetch(`${baseUrl}/api/cart/items`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ productId: product._id, quantity: product.stock + 5 }),
  });
  assert.equal(res.status, 400);

  res = await fetch(`${baseUrl}/api/cart/items/${product._id}`, {
    method: 'PATCH',
    headers,
    body: JSON.stringify({ quantity: 3 }),
  });
  assert.equal((await res.json()).items[0].quantity, 3);

  res = await fetch(`${baseUrl}/api/cart/items/${product._id}`, { method: 'DELETE', headers });
  assert.equal((await res.json()).items.length, 0);
});

test('Auth login, guest cart merge, and checkout order decrements stock', async () => {
  const sessionId = 'merge-session-99';
  const target = seededProducts.find((p) => p.stock >= 5);
  const initialStock = target.stock;

  await fetch(`${baseUrl}/api/cart/items`, {
    method: 'POST',
    headers: { 'x-cart-session': sessionId, 'Content-Type': 'application/json' },
    body: JSON.stringify({ productId: target._id, quantity: 2 }),
  });

  const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'alex@atelier.dev', password: 'password123' }),
  });
  assert.equal(loginRes.status, 200);
  const { token } = await loginRes.json();

  const mergeRes = await fetch(`${baseUrl}/api/cart/merge`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'x-cart-session': sessionId },
  });
  assert.equal((await mergeRes.json()).items[0].quantity, 2);

  const orderRes = await fetch(`${baseUrl}/api/orders`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      customer: {
        name: 'Alex Rivera',
        email: 'alex@atelier.dev',
        address: '42 MG Road, Indiranagar',
        city: 'Bengaluru',
        postalCode: '560038',
        country: 'India',
      },
    }),
  });
  assert.equal(orderRes.status, 201);
  const order = await orderRes.json();
  assert.ok(order.orderNumber.startsWith('ORD-'));
  assert.equal(order.items[0].quantity, 2);

  const updated = await (await fetch(`${baseUrl}/api/products/${target._id}`)).json();
  assert.equal(updated.stock, initialStock - 2);

  const cartAfter = await (await fetch(`${baseUrl}/api/cart`, { headers: { Authorization: `Bearer ${token}` } })).json();
  assert.equal(cartAfter.items.length, 0);
});
