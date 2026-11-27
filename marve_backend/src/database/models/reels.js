
"use strict";

const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class Reel extends Model {
    static associate(models) {
      // Reel belongs to Product
      Reel.belongsTo(models.Product, {
        foreignKey: "product_id",
        as: "product",
      });

      // Admin who created the reel
      Reel.belongsTo(models.Admin, {
        foreignKey: "created_by",
        as: "createdBy",
      });

      // Admin who last updated the reel
      Reel.belongsTo(models.Admin, {
        foreignKey: "updated_by",
        as: "updatedBy",
      });
    }
  }

  Reel.init(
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

      title: {
        type: DataTypes.STRING(150),
        allowNull: false,
      },

      subtitle: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },

      instagram_url: {
        type: DataTypes.STRING(500),
        allowNull: false,
      },

      video_url: {
        type: DataTypes.STRING(1000),
        allowNull: false,
      },

      video_public_id: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },

      thumbnail_url: {
        type: DataTypes.STRING(1000),
        allowNull: true,
      },

      thumbnail_public_id: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },

      product_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
      },

      status: {
        type: DataTypes.ENUM("ACTIVE", "INACTIVE"),
        allowNull: false,
        defaultValue: "ACTIVE",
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
      modelName: "Reel",
      tableName: "reels",

      timestamps: true,
      createdAt: "createdAt",
      updatedAt: "updatedAt",

      indexes: [
        {
          fields: ["product_id"],
          name: "idx_reels_product_id",
        },
        {
          fields: ["status"],
          name: "idx_reels_status",
        },
        {
          fields: ["sort_order"],
          name: "idx_reels_sort_order",
        },
        {
          fields: ["status", "sort_order"],
          name: "idx_reels_status_sort_order",
        },
      ],
    }
  );

  return Reel;
};
