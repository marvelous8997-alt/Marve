
"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("reviews", {
      id: {
        type: Sequelize.BIGINT.UNSIGNED,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },

      uuid: {
        type: Sequelize.UUID,
        allowNull: false,
        defaultValue: Sequelize.UUIDV4,
        unique: true,
      },

      user_id: {
        type: Sequelize.BIGINT.UNSIGNED,
        allowNull: false,
        references: {
          model: "users",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },

      product_id: {
        type: Sequelize.BIGINT.UNSIGNED,
        allowNull: false,
        references: {
          model: "products",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "RESTRICT",
      },

      order_id: {
        type: Sequelize.BIGINT.UNSIGNED,
        allowNull: false,
        references: {
          model: "orders",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "RESTRICT",
      },

      order_item_id: {
        type: Sequelize.BIGINT.UNSIGNED,
        allowNull: false,
        references: {
          model: "order_items",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "RESTRICT",
      },

      rating: {
        type: Sequelize.TINYINT.UNSIGNED,
        allowNull: false,
      },

      title: {
        type: Sequelize.STRING(255),
        allowNull: true,
      },

      comment: {
        type: Sequelize.TEXT("long"),
        allowNull: false,
      },

      status: {
        type: Sequelize.ENUM(
          "PENDING",
          "APPROVED",
          "HIDDEN"
        ),
        allowNull: false,
        defaultValue: "PENDING",
      },

      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
      },

      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal(
          "CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP"
        ),
      },
    });

    // Customer reviews
    await queryInterface.addIndex("reviews", ["user_id"], {
      name: "idx_reviews_user_id",
    });

    // Product reviews
    await queryInterface.addIndex("reviews", ["product_id"], {
      name: "idx_reviews_product_id",
    });

    // Order reference
    await queryInterface.addIndex("reviews", ["order_id"], {
      name: "idx_reviews_order_id",
    });

    // One review per purchased order item
    await queryInterface.addIndex(
      "reviews",
      ["order_item_id"],
      {
        unique: true,
        name: "uq_reviews_order_item_id",
      }
    );

    // Review status filtering
    await queryInterface.addIndex("reviews", ["status"], {
      name: "idx_reviews_status",
    });

    // Product review sorting
    await queryInterface.addIndex(
      "reviews",
      ["product_id", "status", "createdAt"],
      {
        name: "idx_reviews_product_status_created",
      }
    );
  },

  async down(queryInterface) {
    await queryInterface.dropTable("reviews");
  },
};
