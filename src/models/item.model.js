const { databases, config } = require("../config/appwrite");

class Item {
  static async findAll() {
    try {
      const response = await databases.listDocuments(
        config.databaseId,
        config.collectionId,
      );
      return response.documents;
    } catch (error) {
      throw new Error(`Failed to fetch items: ${error.message}`);
    }
  }

  static async findById(docId) {
    try {
      // Use document ID (string) for lookup, not integer id
      const document = await databases.getDocument(
        config.databaseId,
        config.collectionId,
        docId,
      );
      return document;
    } catch (error) {
      if (error.code === 404) {
        return null;
      }
      throw new Error(`Failed to fetch item: ${error.message}`);
    }
  }

  static async create(data) {
    try {
      // Get current count for unique ID
      const existingDocs = await this.findAll();
      const nextId =
        existingDocs.length > 0
          ? Math.max(...existingDocs.map((doc) => doc.id)) + 1
          : 1;

      // Generate unique document ID for Appwrite
      const documentId = `item_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

      const documentData = {
        id: nextId, // Required integer field
        title: data.title, // Required string field (max 256 chars)
        description: data.description || "", // String field (max 102 chars)
        dueDate: data.dueDate || null, // Optional datetime
        isCompleted: data.isCompleted || false, // Optional boolean
        priority: data.priority || "low", // Optional enum field
      };

      const response = await databases.createDocument(
        config.databaseId,
        config.collectionId,
        documentId, // Explicitly provide document ID
        documentData,
      );
      return response;
    } catch (error) {
      throw new Error(`Failed to create item: ${error.message}`);
    }
  }

  static async updateById(docId, data) {
    try {
      const updateData = {};

      // Only include fields that exist in collection schema
      if (data.title !== undefined) updateData.title = data.title;
      if (data.description !== undefined)
        updateData.description = data.description;
      if (data.dueDate !== undefined) updateData.dueDate = data.dueDate;
      if (data.isCompleted !== undefined)
        updateData.isCompleted = data.isCompleted;
      if (data.priority !== undefined) updateData.priority = data.priority;

      // Use document ID (string) for update
      const response = await databases.updateDocument(
        config.databaseId,
        config.collectionId,
        docId,
        updateData,
      );
      return response;
    } catch (error) {
      if (error.code === 404) {
        return null;
      }
      throw new Error(`Failed to update item: ${error.message}`);
    }
  }

  static async deleteById(docId) {
    try {
      // Use document ID (string) for delete
      const response = await databases.deleteDocument(
        config.databaseId,
        config.collectionId,
        docId,
      );
      return response;
    } catch (error) {
      if (error.code === 404) {
        return null;
      }
      throw new Error(`Failed to delete item: ${error.message}`);
    }
  }

  // Helper method to map Appwrite document to frontend format
  static mapToFrontend(doc) {
    return {
      $id: doc.$id, // Appwrite document ID
      id: doc.id, // Required integer ID
      title: doc.title,
      description: doc.description || "",
      isCompleted: doc.isCompleted || false,
      dueDate: doc.dueDate || null,
      priority: doc.priority || "low",
      createdAt: doc.$createdAt,
      updatedAt: doc.$updatedAt,
    };
  }
}

module.exports = Item;
