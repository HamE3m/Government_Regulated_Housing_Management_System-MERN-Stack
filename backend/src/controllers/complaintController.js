import Complaint from "../models/complaint.js";
import Tenant from "../models/tenant.js";
import Building from "../models/building.js";
import Apartment from "../models/apartment.js";
import Landlord from "../models/landlord.js";
import { notifyLandlordAboutComplaint } from "../services/notificationService.js";

export async function createComplaint(req, res) {
  try {
    const {
      tenantId,
      buildingId,
      apartmentId,
      title,
      description
    } = req.body;

    if (
      !tenantId ||
      !buildingId ||
      !apartmentId ||
      !title ||
      !description
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Tenant ID, building ID, apartment ID, title and description are required"
      });
    }

    const tenant = await Tenant.findById(tenantId);

    if (!tenant) {
      return res.status(404).json({
        success: false,
        message: "Tenant not found"
      });
    }

    if (
      !tenant.building ||
      tenant.building.toString() !== buildingId
    ) {
      return res.status(403).json({
        success: false,
        message: "This tenant does not belong to this building"
      });
    }

    const apartment = await Apartment.findById(apartmentId);

    if (!apartment) {
      return res.status(404).json({
        success: false,
        message: "Apartment not found"
      });
    }

    if (apartment.building.toString() !== buildingId) {
      return res.status(403).json({
        success: false,
        message: "This apartment does not belong to this building"
      });
    }

    if (
      !apartment.tenant ||
      apartment.tenant.toString() !== tenantId
    ) {
      return res.status(403).json({
        success: false,
        message: "This apartment does not belong to this tenant"
      });
    }

    const building = await Building.findById(buildingId);

    if (!building) {
      return res.status(404).json({
        success: false,
        message: "Building not found"
      });
    }

    const complaint = new Complaint({
      tenant: tenantId,
      building: buildingId,
      apartment: apartmentId,
      title,
      description
    });

    await complaint.save();
    await notifyLandlordAboutComplaint(complaint);
    
    res.status(201).json({
      success: true,
      message: "Complaint submitted successfully",
      complaint
    });

  } catch (error) {
    console.error("Error creating complaint:", error);

    res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
}

export async function getTenantComplaints(req, res) {
  try {
    const { tenantId } = req.params;

    const tenant = await Tenant.findById(tenantId);

    if (!tenant) {
      return res.status(404).json({
        success: false,
        message: "Tenant not found"
      });
    }

    const complaints = await Complaint.find({
      tenant: tenantId
    })
      .populate("building", "name address")
      .populate("apartment", "unit floor")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      complaints
    });

  } catch (error) {
    console.error("Error fetching tenant complaints:", error);

    res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
}



export async function getLandlordComplaints(req, res) {
  try {
    const { landlordId } = req.params;

    const landlord = await Landlord.findById(landlordId);

    if (!landlord) {
      return res.status(404).json({
        success: false,
        message: "Landlord not found"
      });
    }

    const complaints = await Complaint.find({
      building: { $in: landlord.buildings }
    })
      .populate("tenant", "first_name last_name email")
      .populate("building", "name address")
      .populate("apartment", "unit floor")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      complaints
    });

  } catch (error) {
    console.error("Error fetching landlord complaints:", error);

    res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
}




export async function updateComplaint(req, res) {
  try {
    const { complaintId } = req.params;

    const {
      landlordId,
      status,
      landlordResponse
    } = req.body;

    if (!landlordId) {
      return res.status(400).json({
        success: false,
        message: "Landlord ID is required"
      });
    }

    const landlord = await Landlord.findById(landlordId);

    if (!landlord) {
      return res.status(404).json({
        success: false,
        message: "Landlord not found"
      });
    }

    const complaint = await Complaint.findById(complaintId);

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: "Complaint not found"
      });
    }

    const building = await Building.findById(complaint.building);

    if (!building) {
      return res.status(404).json({
        success: false,
        message: "Building not found"
      });
    }

    if (
      !building.owner ||
      building.owner.toString() !== landlordId
    ) {
      return res.status(403).json({
        success: false,
        message: "You are not the owner of this building"
      });
    }

    if (
      status &&
      !["pending", "in_progress", "resolved"].includes(status)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid complaint status"
      });
    }

    if (status) {
      complaint.status = status;
    }

    if (landlordResponse !== undefined) {
      complaint.landlordResponse = landlordResponse;
    }

    if (status === "resolved") {
      complaint.resolvedAt = new Date();
    }

    if (status && status !== "resolved") {
      complaint.resolvedAt = null;
    }

    await complaint.save();
    await notifyLandlordAboutComplaint(complaint);

    res.status(200).json({
      success: true,
      message: "Complaint updated successfully",
      complaint
    });

  } catch (error) {
    console.error("Error updating complaint:", error);

    res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
}