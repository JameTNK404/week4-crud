const Item = require("../models/item.model");

// GET /api/items
exports.getItems = async (req, res, next) => {
  try {
    const items = await Item.findAll();
    // Sort by createdAt in descending order
    const sortedItems = items.sort(
      (a, b) => new Date(b.$createdAt) - new Date(a.$createdAt),
    );

    // Map to frontend format
    const mappedItems = sortedItems.map((item) => Item.mapToFrontend(item));
    res.json(mappedItems);
  } catch (err) {
    next(err);
  }
};

// POST /api/items
exports.createItem = async (req, res, next) => {
  try {
    const { title, description, dueDate, priority } = req.body;
    if (!title) {
      return res.status(400).json({ error: "title is required" });
    }

    const created = await Item.create({
      title,
      description: description || "",
      dueDate: dueDate || null,
      priority: priority || "low",
      isCompleted: false,
    });

    res.status(201).json(Item.mapToFrontend(created));
  } catch (err) {
    next(err);
  }
};

// PUT /api/items/:id
exports.updateItem = async (req, res, next) => {
  try {
    const { id } = req.params; // This is the Appwrite document $id
    const { title, description, isCompleted, dueDate, priority } = req.body;

    const updateData = {};
    if (title !== undefined) updateData.title = title;
    if (description !== undefined) updateData.description = description;
    if (isCompleted !== undefined) updateData.isCompleted = isCompleted;
    if (dueDate !== undefined) updateData.dueDate = dueDate;
    if (priority !== undefined) updateData.priority = priority;

    // Use Appwrite document ID ($id) for update
    const updated = await Item.updateById(id, updateData);
    if (!updated) {
      return res.status(404).json({ error: "Not found" });
    }

    res.json(Item.mapToFrontend(updated));
  } catch (err) {
    next(err);
  }
};

// DELETE /api/items/:id
exports.deleteItem = async (req, res, next) => {
  try {
    const { id } = req.params; // This is the Appwrite document $id

    // Use Appwrite document ID ($id) for delete
    const deleted = await Item.deleteById(id);
    if (!deleted) {
      return res.status(404).json({ error: "Not found" });
    }

    res.json({ message: "Deleted" });
  } catch (err) {
    next(err);
  }
};
