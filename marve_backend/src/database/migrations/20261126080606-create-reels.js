
"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("reels", {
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

      title: {
        type: Sequelize.STRING(150),
        allowNull: false,
      },

      subtitle: {
        type: Sequelize.STRING(255),
        allowNull: true,
      },

      // Original Instagram Reel URL
      instagram_url: {
        type: Sequelize.STRING(500),
        allowNull: false,
      },

      // Cloudinary video playback URL
      video_url: {
        type: Sequelize.STRING(1000),
        allowNull: false,
      },

      // Cloudinary video public ID
      video_public_id: {
        type: Sequelize.STRING(255),
        allowNull: true,
      },

      // Optional video thumbnail/poster
      thumbnail_url: {
        type: Sequelize.STRING(1000),
        allowNull: true,
      },

      thumbnail_public_id: {
        type: Sequelize.STRING(255),
        allowNull: true,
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

      status: {
        type: Sequelize.ENUM("ACTIVE", "INACTIVE"),
        allowNull: false,
        defaultValue: "ACTIVE",
      },

      sort_order: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        defaultValue: 0,
      },

      created_by: {
        type: Sequelize.BIGINT.UNSIGNED,
        allowNull: true,
        references: {
          model: "admins",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "SET NULL",
      },

      updated_by: {
        type: Sequelize.BIGINT.UNSIGNED,
        allowNull: true,
        references: {
          model: "admins",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "SET NULL",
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

    await queryInterface.addIndex("reels", ["product_id"], {
      name: "idx_reels_product_id",
    });

    await queryInterface.addIndex("reels", ["status"], {
      name: "idx_reels_status",
    });

    await queryInterface.addIndex("reels", ["sort_order"], {
      name: "idx_reels_sort_order",
    });

    await queryInterface.addIndex("reels", ["status", "sort_order"], {
      name: "idx_reels_status_sort_order",
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable("reels");
  },
};
