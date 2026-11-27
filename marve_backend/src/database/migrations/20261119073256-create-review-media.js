
"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("review_media", {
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

      review_id: {
        type: Sequelize.BIGINT.UNSIGNED,
        allowNull: false,
        references: {
          model: "reviews",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },

      media_type: {
        type: Sequelize.ENUM("IMAGE", "VIDEO"),
        allowNull: false,
      },

      media_url: {
        type: Sequelize.STRING(1000),
        allowNull: false,
      },

      media_public_id: {
        type: Sequelize.STRING(255),
        allowNull: true,
      },

      sort_order: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        defaultValue: 0,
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

    await queryInterface.addIndex(
      "review_media",
      ["review_id"],
      {
        name: "idx_review_media_review_id",
      }
    );

    await queryInterface.addIndex(
      "review_media",
      ["media_type"],
      {
        name: "idx_review_media_type",
      }
    );

    await queryInterface.addIndex(
      "review_media",
      ["review_id", "sort_order"],
      {
        name: "idx_review_media_sort_order",
      }
    );
  },

  async down(queryInterface) {
    await queryInterface.dropTable("review_media");
  },
};
