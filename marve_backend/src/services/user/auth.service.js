
"use strict";

const crypto = require("crypto");
const { sequelize } = require("../../database/models");
const { userAuthRepository } = require("../../repositories/index");
const ApiError = require("../../utils/ApiError");
const {
    generateAccessToken,
    generateRefreshToken,
} = require("../../utils/jwt");
const {
    sendOtpDelivery,
} = require("./otp/otp-delivery.service");

const OTP_LENGTH = 6;
const OTP_EXPIRES_MINUTES = 1;
const MAX_OTP_ATTEMPTS = 5;

/* =========================================================
   COMMON HELPERS
========================================================= */

const getIdentifierType = (identifier) => {
    if (typeof identifier !== "string" || !identifier.trim()) {
        throw new ApiError(
            422,
            "Please provide a valid email address or phone number."
        );
    }

    const value = identifier.trim();

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phoneRegex = /^\+?[1-9]\d{9,14}$/;

    if (emailRegex.test(value)) {
        return "EMAIL";
    }

    if (phoneRegex.test(value)) {
        return "PHONE";
    }

    throw new ApiError(
        422,
        "Please provide a valid email address or phone number."
    );
};

const normalizeIdentifier = (identifier, type) => {
    const value = identifier.trim();

    if (type === "EMAIL") {
        return value.toLowerCase();
    }

    return value;
};

const generateOtp = () => {
    const minimum = 10 ** (OTP_LENGTH - 1);
    const maximum = 10 ** OTP_LENGTH;

    return crypto
        .randomInt(minimum, maximum)
        .toString();
};

const hashOtp = (otp) => {
    return crypto
        .createHash("sha256")
        .update(otp)
        .digest("hex");
};

const compareOtp = (otp, otpHash) => {
    if (
        typeof otpHash !== "string" ||
        !/^[a-f0-9]{64}$/i.test(otpHash)
    ) {
        return false;
    }

    const hashedOtp = hashOtp(otp);

    return crypto.timingSafeEqual(
        Buffer.from(hashedOtp, "hex"),
        Buffer.from(otpHash, "hex")
    );
};

const createOtpExpiry = () => {
    return new Date(
        Date.now() + OTP_EXPIRES_MINUTES * 60 * 1000
    );
};

const validateActiveUser = (user) => {
    if (!user) {
        throw new ApiError(404, "User account not found.");
    }

    if (user.status === "BLOCKED") {
        throw new ApiError(
            403,
            "Your account has been blocked."
        );
    }

    if (user.status !== "ACTIVE") {
        throw new ApiError(
            403,
            "Your account is inactive."
        );
    }
};

/* =========================================================
   OTP DELIVERY WITH FAILURE CLEANUP
========================================================= */

const deliverOtpSafely = async ({
    otpRecord,
    identifier,
    type,
    otp,
    purpose,
}) => {
    try {
        return await sendOtpDelivery({
            identifier,
            type,
            otp,
            purpose,
        });
    } catch (error) {
        // Invalidate OTP if AWS delivery fails.
        try {
            await userAuthRepository.markOtpAsVerified(
                otpRecord
            );
        } catch (cleanupError) {
            console.error(
                "[AUTH] Failed to invalidate undelivered OTP:",
                cleanupError.message
            );
        }

        throw error;
    }
};

/* =========================================================
   SEND LOGIN OTP
========================================================= */

const sendOtp = async ({
    identifier,
    offersOptIn = true,
}) => {
    const type = getIdentifierType(identifier);

    const normalizedIdentifier = normalizeIdentifier(
        identifier,
        type
    );

    let user = await userAuthRepository.findUserByIdentifier(
        normalizedIdentifier,
        type
    );

    if (!user) {
        const userData = {
            offersOptIn,
            status: "ACTIVE",
        };

        if (type === "EMAIL") {
            userData.email = normalizedIdentifier;
        }

        if (type === "PHONE") {
            userData.phone = normalizedIdentifier;
        }

        user = await userAuthRepository.createUser(userData);
    }

    validateActiveUser(user);

    await userAuthRepository.invalidatePreviousOtps(
        user.id,
        normalizedIdentifier,
        type,
        "LOGIN"
    );

    const otp = generateOtp();

    const otpRecord = await userAuthRepository.createOtp({
        userId: user.id,
        identifier: normalizedIdentifier,
        type,
        purpose: "LOGIN",
        otpHash: hashOtp(otp),
        expiresAt: createOtpExpiry(),
        attempts: 0,
    });

    // Deliver OTP through AWS SES or AWS SMS.
    await deliverOtpSafely({
        otpRecord,
        identifier: normalizedIdentifier,
        type,
        otp,
        purpose: "LOGIN",
    });

    return {
        identifier: normalizedIdentifier,
        type,
        expiresIn: OTP_EXPIRES_MINUTES * 60,
        message:
            "If the account is eligible, an OTP has been sent.",
    };
};

/* =========================================================
   VERIFY LOGIN OTP
========================================================= */

const verifyOtp = async ({
    identifier,
    otp,
}) => {
    const type = getIdentifierType(identifier);

    const normalizedIdentifier = normalizeIdentifier(
        identifier,
        type
    );

    const user = await userAuthRepository.findUserByIdentifier(
        normalizedIdentifier,
        type
    );

    if (!user) {
        throw new ApiError(
            401,
            "Invalid or expired OTP."
        );
    }

    validateActiveUser(user);

    const otpRecord = await userAuthRepository.findLatestValidOtp(
        user.id,
        normalizedIdentifier,
        type,
        "LOGIN"
    );

    if (!otpRecord) {
        throw new ApiError(
            401,
            "Invalid or expired OTP."
        );
    }

    if (otpRecord.attempts >= MAX_OTP_ATTEMPTS) {
        throw new ApiError(
            429,
            "Too many incorrect OTP attempts. Please request a new OTP."
        );
    }

    if (new Date() > new Date(otpRecord.expiresAt)) {
        throw new ApiError(
            401,
            "OTP has expired. Please request a new OTP."
        );
    }

    let isOtpValid = false;

    try {
        isOtpValid = compareOtp(otp, otpRecord.otpHash);
    } catch (error) {
        isOtpValid = false;
    }

    if (!isOtpValid) {
        await userAuthRepository.incrementOtpAttempts(
            otpRecord
        );

        throw new ApiError(401, "Invalid OTP.");
    }

    const verificationData =
        type === "EMAIL"
            ? { isEmailVerified: true }
            : { isPhoneVerified: true };

    await userAuthRepository.updateUser(
        user,
        verificationData
    );

    await userAuthRepository.markOtpAsVerified(
        otpRecord
    );

    await userAuthRepository.updateLastLogin(user.id);

    const accessToken = generateAccessToken({
        id: user.id,
        type: "USER",
    });

    const refreshToken = generateRefreshToken({
        id: user.id,
        type: "USER",
    });

    return {
        user: {
            id: user.id,
            firstName: user.firstName,
            lastName: user.lastName,
            email: user.email,
            phone: user.phone,
            isEmailVerified:
                type === "EMAIL" ? true : user.isEmailVerified,
            isPhoneVerified:
                type === "PHONE" ? true : user.isPhoneVerified,
            offersOptIn: user.offersOptIn,
            status: user.status,
            lastLoginAt: new Date(),
        },
        tokens: {
            accessToken,
            refreshToken,
        },
    };
};

/* =========================================================
   SEND CONTACT LINK OTP
========================================================= */

const sendContactLinkOtp = async ({
    userId,
    identifier,
}) => {
    const type = getIdentifierType(identifier);

    const normalizedIdentifier = normalizeIdentifier(
        identifier,
        type
    );

    const user = await userAuthRepository.findUserById(
        userId
    );

    validateActiveUser(user);

    // Prevent replacing an already linked contact.
    if (
        type === "EMAIL" &&
        user.email &&
        user.email.toLowerCase() !== normalizedIdentifier
    ) {
        throw new ApiError(
            409,
            "An email address is already linked to your account."
        );
    }

    if (
        type === "PHONE" &&
        user.phone &&
        user.phone !== normalizedIdentifier
    ) {
        throw new ApiError(
            409,
            "A phone number is already linked to your account."
        );
    }

    // Do not allow linking a contact owned by another account.
    const existingOwner =
        await userAuthRepository.findContactOwner(
            normalizedIdentifier,
            type,
            user.id
        );

    if (existingOwner) {
        throw new ApiError(
            409,
            "This email address or phone number is already linked to another account."
        );
    }

    // Contact is already linked and verified.
    if (
        type === "EMAIL" &&
        user.email === normalizedIdentifier &&
        user.isEmailVerified
    ) {
        throw new ApiError(
            409,
            "This email address is already verified on your account."
        );
    }

    if (
        type === "PHONE" &&
        user.phone === normalizedIdentifier &&
        user.isPhoneVerified
    ) {
        throw new ApiError(
            409,
            "This phone number is already verified on your account."
        );
    }

    await userAuthRepository.invalidatePreviousOtps(
        user.id,
        normalizedIdentifier,
        type,
        "CONTACT_LINK"
    );

    const otp = generateOtp();

    const otpRecord = await userAuthRepository.createOtp({
        userId: user.id,
        identifier: normalizedIdentifier,
        type,
        purpose: "CONTACT_LINK",
        otpHash: hashOtp(otp),
        expiresAt: createOtpExpiry(),
        attempts: 0,
    });

    // Deliver contact verification OTP through AWS.
    await deliverOtpSafely({
        otpRecord,
        identifier: normalizedIdentifier,
        type,
        otp,
        purpose: "CONTACT_LINK",
    });

    return {
        identifier: normalizedIdentifier,
        type,
        purpose: "CONTACT_LINK",
        expiresIn: OTP_EXPIRES_MINUTES * 60,
        message: "Contact verification OTP has been sent.",
    };
};

/* =========================================================
   VERIFY CONTACT LINK OTP
========================================================= */

const verifyContactLinkOtp = async ({
    userId,
    identifier,
    otp,
}) => {
    const type = getIdentifierType(identifier);

    const normalizedIdentifier = normalizeIdentifier(
        identifier,
        type
    );

    const user = await userAuthRepository.findUserById(
        userId
    );

    validateActiveUser(user);

    // Prevent replacing an already linked contact.
if (
    type === "EMAIL" &&
    user.email &&
    user.email.toLowerCase() !== normalizedIdentifier
) {
    throw new ApiError(
        409,
        "An email address is already linked to your account."
    );
}

if (
    type === "PHONE" &&
    user.phone &&
    user.phone !== normalizedIdentifier
) {
    throw new ApiError(
        409,
        "A phone number is already linked to your account."
    );
}

    const otpRecord =
        await userAuthRepository.findLatestValidOtp(
            user.id,
            normalizedIdentifier,
            type,
            "CONTACT_LINK"
        );

    if (!otpRecord) {
        throw new ApiError(
            401,
            "Invalid or expired OTP."
        );
    }

    if (otpRecord.attempts >= MAX_OTP_ATTEMPTS) {
        throw new ApiError(
            429,
            "Too many incorrect OTP attempts. Please request a new OTP."
        );
    }

    if (new Date() > new Date(otpRecord.expiresAt)) {
        throw new ApiError(
            401,
            "OTP has expired. Please request a new OTP."
        );
    }

    let isOtpValid = false;

    try {
        isOtpValid = compareOtp(otp, otpRecord.otpHash);
    } catch (error) {
        isOtpValid = false;
    }

    if (!isOtpValid) {
        await userAuthRepository.incrementOtpAttempts(
            otpRecord
        );

        throw new ApiError(401, "Invalid OTP.");
    }

    // Check ownership again before linking.
    const existingOwner =
        await userAuthRepository.findContactOwner(
            normalizedIdentifier,
            type,
            user.id
        );

    if (existingOwner) {
        throw new ApiError(
            409,
            "This email address or phone number is already linked to another account."
        );
    }

const contactData =
    type === "EMAIL"
        ? {
            email: normalizedIdentifier,
            isEmailVerified: true,
        }
        : {
            phone: normalizedIdentifier,
            isPhoneVerified: true,
        };

try {
    await sequelize.transaction(async (transaction) => {
        await userAuthRepository.updateUser(
            user,
            contactData,
            transaction
        );

        await userAuthRepository.markOtpAsVerified(
            otpRecord,
            transaction
        );
    });
} catch (error) {
    if (
        error.name === "SequelizeUniqueConstraintError"
    ) {
        throw new ApiError(
            409,
            "This email address or phone number is already linked to another account."
        );
    }

    throw error;
}

return {
    user: {
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phone: user.phone,
        isEmailVerified:
            type === "EMAIL" ? true : user.isEmailVerified,
        isPhoneVerified:
            type === "PHONE" ? true : user.isPhoneVerified,
        offersOptIn: user.offersOptIn,
        status: user.status,
    },
    message:
        type === "EMAIL"
            ? "Email address verified and linked successfully."
            : "Phone number verified and linked successfully.",
};
};

/* =========================================================
   EXPORTS
========================================================= */

module.exports = {
    sendOtp,
    verifyOtp,
    sendContactLinkOtp,
    verifyContactLinkOtp,
};
