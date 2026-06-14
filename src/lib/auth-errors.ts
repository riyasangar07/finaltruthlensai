/**
 * Standardized Firebase Auth error message mapping.
 */
export const getAuthErrorMessage = (code: string): string => {
  switch (code) {
    case "auth/invalid-email":
      return "The email address is badly formatted.";
    case "auth/email-already-in-use":
      return "The email address is already in use by another account.";
    case "auth/user-not-found":
      return "There is no user record corresponding to this identifier.";
    case "auth/wrong-password":
      return "The password is invalid or the user does not have a password.";
    case "auth/invalid-credential":
      return "Invalid login credentials. Please check your email and password.";
    case "auth/popup-blocked":
      return "The login popup was blocked by your browser. Please allow popups for this site.";
    case "auth/popup-closed-by-user":
      return "The login popup was closed before completing the authentication.";
    case "auth/unauthorized-domain":
      return "This domain is not authorized for Firebase Authentication.";
    case "auth/operation-not-allowed":
      return "This authentication operation is not allowed. Please contact support.";
    case "auth/weak-password":
      return "The password is too weak. Please use at least 6 characters.";
    case "auth/network-request-failed":
      return "Network error. Please check your internet connection.";
    default:
      return "An unexpected authentication error occurred. Please try again.";
  }
};
