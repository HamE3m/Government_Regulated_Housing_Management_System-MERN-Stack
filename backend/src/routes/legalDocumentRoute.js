import express from "express";
import multer from "multer";
import path from "path";
import fs from "fs";

import {
  uploadDocument,
  getLandlordDocuments,
  getTenantDocuments,
  viewDocument,
  deleteDocument,
} from "../controllers/legalDocumentController.js";

const router = express.Router();

// =========================================================
// CREATE UPLOAD DIRECTORY
// =========================================================

const uploadDirectory =
  "uploads/documents";

if (!fs.existsSync(uploadDirectory)) {
  fs.mkdirSync(
    uploadDirectory,
    {
      recursive: true,
    }
  );
}

// =========================================================
// MULTER CONFIGURATION
// =========================================================

const storage =
  multer.diskStorage({
    destination: function (
      req,
      file,
      cb
    ) {
      cb(
        null,
        uploadDirectory
      );
    },

    filename: function (
      req,
      file,
      cb
    ) {
      const extension =
        path.extname(
          file.originalname
        );

      const baseName =
        path
          .basename(
            file.originalname,
            extension
          )
          .replace(
            /[^a-zA-Z0-9_-]/g,
            "_"
          );

      const uniqueName =
        `${Date.now()}-${baseName}${extension}`;

      cb(
        null,
        uniqueName
      );
    },
  });

// =========================================================
// FILE FILTER
// =========================================================

const fileFilter =
  (req, file, cb) => {
    const allowedTypes = [
      "application/pdf",
      "image/jpeg",
      "image/png",
    ];

    if (
      allowedTypes.includes(
        file.mimetype
      )
    ) {
      cb(null, true);
    } else {
      cb(
        new Error(
          "Only PDF, JPG, and PNG files are allowed"
        )
      );
    }
  };

// =========================================================
// MULTER
// =========================================================

const upload = multer({
  storage,
  fileFilter,

  limits: {
    fileSize:
      10 * 1024 * 1024,
  },
});

// =========================================================
// ROUTES
// =========================================================

// Upload document
router.post(
  "/",
  upload.single("document"),
  uploadDocument
);

// Landlord documents
router.get(
  "/landlord/:landlordId",
  getLandlordDocuments
);

// Tenant documents
router.get(
  "/tenant/:tenantId",
  getTenantDocuments
);

// View document
router.get(
  "/:documentId/file",
  viewDocument
);

// Delete document
router.delete(
  "/",
  deleteDocument
);

export default router;