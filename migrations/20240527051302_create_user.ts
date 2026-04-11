import { QueryInterface, DataTypes } from "sequelize";
"use strict";
export default {
  up: async (queryInterface: QueryInterface, Sequelize: typeof DataTypes): Promise<void> => {
    await queryInterface.createTable("users", {
      userId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        primaryKey: true,
        autoIncrement: true
      },
      fullname: {
        type: Sequelize.STRING(100),
        allowNull: false
      },
      email: {
        type: Sequelize.STRING(100),
        allowNull: false,
        unique: true
      },
      password: {
        type: Sequelize.STRING(255),
        allowNull: false
      },
      gender: {
        type: Sequelize.ENUM('male', 'female', 'other'),
        allowNull: false
      },
      mobile: {
        type: Sequelize.STRING(15),
        allowNull: false
      },
      status: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false
      },
      createdAt: {
        type: Sequelize.BIGINT,
        allowNull: false
      },
      updatedAt: {
        type: Sequelize.BIGINT,
        allowNull: true
      }
    }
    );
  },
  down: async (queryInterface: QueryInterface, Sequelize: typeof DataTypes): Promise<void> => {
    console.log("Migration down called");
    await queryInterface.dropTable("users");
  },
};
