
"use strict";

const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class Testimonial extends Model {
    static associate(models) {
      Testimonial.belongsTo(models.Admin, {
        foreignKey: "created_by",
        as: "createdBy",
      });

      Testimonial.belongsTo(models.Admin, {
        foreignKey: "updated_by",
        as: "updatedBy",
      });
    }
  }

  Testimonial.init(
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

      customer_name: {
        type: DataTypes.STRING(150),
        allowNull: false,
      },

      customer_role: {
        type: DataTypes.STRING(150),
        allowNull: true,
      },

      customer_company: {
        type: DataTypes.STRING(150),
        allowNull: true,
      },

      customer_image: {
        type: DataTypes.STRING(500),
        allowNull: true,
      },

      customer_image_public_id: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },

      message: {
        type: DataTypes.TEXT("long"),
        allowNull: false,
      },

      rating: {
        type: DataTypes.TINYINT.UNSIGNED,
        allowNull: false,
        defaultValue: 5,
        validate: {
          min: 1,
          max: 5,
        },
      },

      status: {
        type: DataTypes.ENUM("ACTIVE", "INACTIVE"),
        allowNull: false,
        defaultValue: "ACTIVE",
      },

      is_featured: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },

      sort_order: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: false,
        defaultValue: 0,
      },

      created_by: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: true,
      },

      updated_by: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: true,
      },
    },
    {
      sequelize,
      modelName: "Testimonial",
      tableName: "testimonials",

      timestamps: true,
      createdAt: "createdAt",
      updatedAt: "updatedAt",

      indexes: [
        {
          fields: ["status"],
          name: "idx_testimonials_status",
        },
        {
          fields: ["is_featured"],
          name: "idx_testimonials_is_featured",
        },
        {
          fields: ["sort_order"],
          name: "idx_testimonials_sort_order",
        },
        {
          fields: ["rating"],
          name: "idx_testimonials_rating",
        },
        {
          fields: ["status", "is_featured", "sort_order"],
          name: "idx_testimonials_storefront",
        },
      ],
    }
  );

  return Testimonial;
};
