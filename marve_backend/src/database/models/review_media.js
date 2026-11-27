
"use strict";

const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class ReviewMedia extends Model {
    static associate(models) {
      // Media belongs to a review.
      ReviewMedia.belongsTo(models.Review, {
        foreignKey: "review_id",
        as: "review",
        onDelete: "CASCADE",
        onUpdate: "CASCADE",
      });
    }
  }

  ReviewMedia.init(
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

      review_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
      },

      media_type: {
        type: DataTypes.ENUM("IMAGE", "VIDEO"),
        allowNull: false,
      },

      media_url: {
        type: DataTypes.STRING(1000),
        allowNull: false,
      },

      media_public_id: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },

      sort_order: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: false,
        defaultValue: 0,
      },
    },
    {
      sequelize,
      modelName: "ReviewMedia",
      tableName: "review_media",

      timestamps: true,
      createdAt: "createdAt",
      updatedAt: "updatedAt",

      indexes: [
        {
          fields: ["review_id"],
          name: "idx_review_media_review_id",
        },
        {
          fields: ["media_type"],
          name: "idx_review_media_type",
        },
        {
          fields: ["review_id", "sort_order"],
          name: "idx_review_media_sort_order",
        },
      ],
    }
  );

  return ReviewMedia;
};
