import { Table } from '../models/Table.js';

export async function listTables(_req, res) {
  const tables = await Table.find().sort({ number: 1 });
  res.json({ tables });
}

export async function createTable(req, res) {
  const table = await Table.create(req.body);
  res.status(201).json({ table });
}

export async function updateTable(req, res) {
  const { id } = req.params;
  const table = await Table.findByIdAndUpdate(id, req.body, { new: true });
  res.json({ table });
}

export async function deleteTable(req, res) {
  const { id } = req.params;
  await Table.findByIdAndDelete(id);
  res.status(204).send();
}
