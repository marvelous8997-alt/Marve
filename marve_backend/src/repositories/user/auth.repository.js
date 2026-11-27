
"use strict";

const { User, UserOtp } = require("../../database/models");
const { Op } = require("sequelize");

// Find user by email
const findUserByEmail = async (email) => {
    return await User.findOne({
        where: {
            email,
        },
    });
};

// Find user by phone
const findUserByPhone = async (phone) => {
    return await User.findOne({
        where: {
            phone,
        },
    });
};

// Find user by identifier
const findUserByIdentifier = async (identifier, type) => {
    const where =
        type === "EMAIL"
            ? { email: identifier }
            : { phone: identifier };

    return await User.findOne({
        where,
    });
};

// Find contact ownership excluding current user
const findContactOwner = async (identifier, type, excludeUserId) => {
    const where =
        type === "EMAIL"
            ? { email: identifier }
            : { phone: identifier };

    if (excludeUserId) {
        where.id = {
            [Op.ne]: excludeUserId,
        };
    }

    return await User.findOne({
        where,
        attributes: ["id", "email", "phone"],
    });
};

// Create a new customer user
const createUser = async (data) => {
    return await User.create(data);
};

// Update existing customer user
const updateUser = async (user, data, transaction = null) => {
    return await user.update(data, {
        transaction,
    });
};

// Update user's last login time
const updateLastLogin = async (userId) => {
    return await User.update(
        {
            lastLoginAt: new Date(),
        },
        {
            where: {
                id: userId,
            },
        }
    );
};

// Create OTP record
const createOtp = async (data) => {
    return await UserOtp.create(data);
};

// Find latest active OTP
const findLatestOtp = async (
    userId,
    identifier,
    type,
    purpose = "LOGIN"
) => {
    return await UserOtp.findOne({
        where: {
            userId,
            identifier,
            type,
            purpose,
            verifiedAt: null,
        },
        order: [["createdAt", "DESC"]],
    });
};

// Find latest valid OTP for verification
const findLatestValidOtp = async (
    userId,
    identifier,
    type,
    purpose = "LOGIN"
) => {
    return await UserOtp.findOne({
        where: {
            userId,
            identifier,
            type,
            purpose,
            verifiedAt: null,
            expiresAt: {
                [Op.gt]: new Date(),
            },
        },
        order: [["createdAt", "DESC"]],
    });
};

// Update OTP record
const updateOtp = async (otp, data) => {
    return await otp.update(data);
};

// Invalidate previous unverified OTPs
const invalidatePreviousOtps = async (
    userId,
    identifier,
    type,
    purpose = "LOGIN"
) => {
    return await UserOtp.update(
        {
            verifiedAt: new Date(),
        },
        {
            where: {
                userId,
                identifier,
                type,
                purpose,
                verifiedAt: null,
            },
        }
    );
};

// Mark OTP as verified
// Mark OTP as verified
const markOtpAsVerified = async (otp, transaction = null) => {
    return await otp.update(
        {
            verifiedAt: new Date(),
        },
        {
            transaction,
        }
    );
};

// Increment OTP attempts
const incrementOtpAttempts = async (otp) => {
    return await otp.increment("attempts");
};

// Find user by ID
const findUserById = async (userId) => {
    return await User.findByPk(userId);
};

module.exports = {
    findUserByEmail,
    findUserByPhone,
    findUserByIdentifier,
    findContactOwner,

    createUser,
    updateUser,
    updateLastLogin,

    createOtp,
    findLatestOtp,
    findLatestValidOtp,
    updateOtp,
    invalidatePreviousOtps,
    markOtpAsVerified,
    incrementOtpAttempts,
    findUserById,
};
