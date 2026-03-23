// src/utilities/index.js
//
// WARNING: Do NOT export page components (like RedirectHandler) from here.
// Doing so causes:
//   "Element type is invalid: expected a string or class/function but got: object"
// because App.js gets a module object instead of a React component.
//
// RedirectHandler must be imported directly in App.js like:
//   import RedirectHandler from '../pages/RedirectHandler';

export { default as api }          from './api';
export { authService }             from './authService';
export { default as axiosConfig }  from './axiosConfig';
export { default as getUsername }  from './getUsername';
export { default as getUserRoles } from './getUserRoles';
// RedirectHandler intentionally removed — it is a page component, not a utility