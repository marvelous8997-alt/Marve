
"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("testimonials", {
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

      customer_name: {
        type: Sequelize.STRING(150),
        allowNull: false,
      },

      customer_role: {
        type: Sequelize.STRING(150),
        allowNull: true,
      },

      customer_company: {
        type: Sequelize.STRING(150),
        allowNull: true,
      },

      customer_image: {
        type: Sequelize.STRING(500),
        allowNull: true,
      },

      customer_image_public_id: {
        type: Sequelize.STRING(255),
        allowNull: true,
      },

      message: {
        type: Sequelize.TEXT("long"),
        allowNull: false,
      },

      rating: {
        type: Sequelize.TINYINT.UNSIGNED,
        allowNull: false,
        defaultValue: 5,
      },

      status: {
        type: Sequelize.ENUM("ACTIVE", "INACTIVE"),
        allowNull: false,
        defaultValue: "ACTIVE",
      },

      is_featured: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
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

    await queryInterface.addIndex("testimonials", ["status"], {
      name: "idx_testimonials_status",
    });

    await queryInterface.addIndex("testimonials", ["is_featured"], {
      name: "idx_testimonials_is_featured",
    });

    await queryInterface.addIndex("testimonials", ["sort_order"], {
      name: "idx_testimonials_sort_order",
    });

    await queryInterface.addIndex("testimonials", ["rating"], {
      name: "idx_testimonials_rating",
    });

    await queryInterface.addIndex(
      "testimonials",
      ["status", "is_featured", "sort_order"],
      {
        name: "idx_testimonials_storefront",
      }
    );
  },

  async down(queryInterface) {
    await queryInterface.dropTable("testimonials");
  },
};
