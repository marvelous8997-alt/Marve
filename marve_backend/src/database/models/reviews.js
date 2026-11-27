
"use strict";

const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class Review extends Model {
    static associate(models) {
      // Review belongs to the customer who submitted it.
      Review.belongsTo(models.User, {
        foreignKey: "user_id",
        as: "user",
        onDelete: "CASCADE",
        onUpdate: "CASCADE",
      });

      // Review belongs to a product.
      Review.belongsTo(models.Product, {
        foreignKey: "product_id",
        as: "product",
        onDelete: "RESTRICT",
        onUpdate: "CASCADE",
      });

      // Review belongs to an order.
      Review.belongsTo(models.Order, {
        foreignKey: "order_id",
        as: "order",
        onDelete: "RESTRICT",
        onUpdate: "CASCADE",
      });

      // Review belongs to a specific order item.
      Review.belongsTo(models.OrderItem, {
        foreignKey: "order_item_id",
        as: "orderItem",
        onDelete: "RESTRICT",
        onUpdate: "CASCADE",
      });

      // Review can have multiple images/videos.
      Review.hasMany(models.ReviewMedia, {
        foreignKey: "review_id",
        as: "media",
        onDelete: "CASCADE",
        onUpdate: "CASCADE",
      });
    }
  }

  Review.init(
    {
      id: {
        type: DataTypes.BIGINT.UNSIGNED,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },

      uuid: {
        type: DataTypes.UUID,
        allowNull: false,
        defaultValue: DataTypes.UUIDV4,
        unique: true,
      },

      user_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
      },

      product_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
      },

      order_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
      },

      order_item_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
        unique: true,
      },

      rating: {
        type: DataTypes.TINYINT.UNSIGNED,
        allowNull: false,
      },

      title: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },

      comment: {
        type: DataTypes.TEXT("long"),
        allowNull: false,
      },

      status: {
        type: DataTypes.ENUM("PENDING", "APPROVED", "HIDDEN"),
        allowNull: false,
        defaultValue: "PENDING",
      },
    },
    {
      sequelize,
      modelName: "Review",
      tableName: "reviews",

      timestamps: true,
      createdAt: "createdAt",
      updatedAt: "updatedAt",

      indexes: [
        {
          fields: ["user_id"],
          name: "idx_reviews_user_id",
        },
        {
          fields: ["product_id"],
          name: "idx_reviews_product_id",
        },
        {
          fields: ["order_id"],
          name: "idx_reviews_order_id",
        },
        {
          unique: true,
          fields: ["order_item_id"],
          name: "uq_reviews_order_item_id",
        },
        {
          fields: ["status"],
          name: "idx_reviews_status",
        },
        {
          fields: ["product_id", "status", "createdAt"],
          name: "idx_reviews_product_status_created",
        },
      ],
    }
  );

  return Review;
};
