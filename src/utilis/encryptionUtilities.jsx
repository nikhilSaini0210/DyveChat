import CryptoJS from "crypto-js";
import { SECRET_KEY } from "../service/config";

export const encryptionService = {
  encryptData: (data) => {
    try {
      if (typeof data === "object") {
        data = JSON.stringify(data);
      }
      return CryptoJS.AES.encrypt(data, SECRET_KEY).toString();
    } catch (error) {
      console.log("Encryption error:", error);
      return null;
    }
  },

  decryptData: (encryptedData) => {
    try {
      const bytes = CryptoJS.AES.decrypt(encryptedData, SECRET_KEY);
      const decryptedString = bytes.toString(CryptoJS.enc.Utf8);
      try {
        return JSON.parse(decryptedString);
      } catch {
        return decryptedString;
      }
    } catch (error) {
      console.log("Decryption error:", error);
      return null;
    }
  },
};
