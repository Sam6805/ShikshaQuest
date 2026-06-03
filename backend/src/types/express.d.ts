/* eslint-disable no-unused-vars */

/**
 * NOTE: This file is for editor IntelliSense only.
 * The backend is plain JS; runtime doesn't use these types.
 */

/**
 * @typedef {'student' | 'teacher' | 'admin'} UserRole
 */

/**
 * @typedef {Object} AuthUser
 * @property {string} _id
 * @property {UserRole} role
 */

/**
 * @typedef {import('express').Request & { user?: any }} AuthedRequest
 */

