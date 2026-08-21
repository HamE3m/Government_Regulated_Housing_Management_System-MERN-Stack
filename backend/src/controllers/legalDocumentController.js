import LegalDocument from "../models/legalDocument.js";
import Landlord from "../models/landlord.js";
import Tenant from "../models/tenant.js";
import fs from "fs";
import path from "path";

// =========================================================
// UPLOAD DOCUMENT
// =========================================================

export async function uploadDocument(req, res) {
  try {
    const {
      landlordId,
      tenantId,
      documentName,
    } = req.body;

    // Check landlord
    const landlord = await Landlord.findById(
      landlordId
    );

    if (!landlord) {
      if (req.file) {
        fs.unlinkSync(req.file.path);
      }

      return res.status(404).json({
        success: false,
        message: "Landlord not found",
      });
    }

    // Check tenant
    const tenant = await Tenant.findById(
      tenantId
    );

    if (!tenant) {
      if (req.file) {
        fs.unlinkSync(req.file.path);
      }

      return res.status(404).json({
        success: false,
        message: "Tenant not found",
      });
    }

    // Check document
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please upload a document",
      });
    }

    // Check document name
    if (
      !documentName ||
      documentName.trim() === ""
    ) {
      fs.unlinkSync(req.file.path);

      return res.status(400).json({
        success: false,
        message: "Document name is required",
      });
    }

    // Create database record
    const document = new LegalDocument({
      landlord: landlordId,
      tenant: tenantId,

      documentName:
        documentName.trim(),

      originalFileName:
        req.file.originalname,

      fileName:
        req.file.filename,

      filePath:
        req.file.path,

      fileType:
        req.file.mimetype,
    });

    await document.save();

    res.status(201).json({
      success: true,
      message:
        "Document uploaded successfully",

      document,
    });
  } catch (error) {
    console.error(
      "Upload document error:",
      error
    );

    // Delete uploaded file if database save fails
    if (req.file) {
      try {
        fs.unlinkSync(req.file.path);
      } catch (deleteError) {
        console.error(
          "Could not delete file:",
          deleteError
        );
      }
    }

    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
}

// =========================================================
// GET LANDLORD DOCUMENTS
// =========================================================

export async function getLandlordDocuments(
  req,
  res
) {
  try {
    const { landlordId } =
      req.params;

    const documents =
      await LegalDocument.find({
        landlord: landlordId,
      })
        .populate(
          "tenant",
          "first_name last_name email"
        )
        .sort({
          uploadedAt: -1,
        });

    res.status(200).json({
      success: true,
      documents,
    });
  } catch (error) {
    console.error(
      "Get landlord documents error:",
      error
    );

    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
}

// =========================================================
// GET TENANT DOCUMENTS
// =========================================================

export async function getTenantDocuments(
  req,
  res
) {
  try {
    const { tenantId } =
      req.params;

    const documents =
      await LegalDocument.find({
        tenant: tenantId,
      })
        .populate(
          "landlord",
          "first_name last_name email phone"
        )
        .sort({
          uploadedAt: -1,
        });

    res.status(200).json({
      success: true,
      documents,
    });
  } catch (error) {
    console.error(
      "Get tenant documents error:",
      error
    );

    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
}

// =========================================================
// VIEW DOCUMENT
// =========================================================

export async function viewDocument(
  req,
  res
) {
  try {
    const { documentId } =
      req.params;

    const document =
      await LegalDocument.findById(
        documentId
      );

    if (!document) {
      return res.status(404).json({
        success: false,
        message: "Document not found",
      });
    }

    if (
      !fs.existsSync(
        document.filePath
      )
    ) {
      return res.status(404).json({
        success: false,
        message: "Document file not found",
      });
    }

    res.setHeader(
      "Content-Type",
      document.fileType
    );

    res.setHeader(
      "Content-Disposition",
      `inline; filename="${document.originalFileName}"`
    );

    res.sendFile(
      path.resolve(
        document.filePath
      )
    );
  } catch (error) {
    console.error(
      "View document error:",
      error
    );

    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
}

// =========================================================
// DELETE DOCUMENT
// =========================================================

export async function deleteDocument(
  req,
  res
) {
  try {
    const {
      documentId,
      landlordId,
    } = req.body;

    const document =
      await LegalDocument.findById(
        documentId
      );

    if (!document) {
      return res.status(404).json({
        success: false,
        message: "Document not found",
      });
    }

    // Make sure this document belongs
    // to this landlord
    if (
      document.landlord.toString() !==
      landlordId
    ) {
      return res.status(403).json({
        success: false,
        message:
          "You are not allowed to delete this document",
      });
    }

    // Delete physical file
    if (
      fs.existsSync(
        document.filePath
      )
    ) {
      fs.unlinkSync(
        document.filePath
      );
    }

    // Delete database record
    await LegalDocument.findByIdAndDelete(
      documentId
    );

    res.status(200).json({
      success: true,
      message:
        "Document deleted successfully",
    });
  } catch (error) {
    console.error(
      "Delete document error:",
      error
    );

    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
}