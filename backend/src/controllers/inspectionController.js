import Inspection from "../models/inspection.js";
import Building from "../models/building.js";


export async function getAllBuildingsForInspection(req, res) {
  try {
    const buildings = await Building.find({})

    res.status(200).json({
      success: true,
      buildings,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to load buildings",
    });
  }
}

export async function createInspection(req, res) {
  try {
    const {buildingId,auditorId,inspectionDate,} = req.body;

    if (!buildingId || !auditorId || !inspectionDate) {
      return res.status(400).json({
        success: false,
        message: "Building, auditor and inspection date are required",
      });
    }

    const building = await Building.findById(buildingId);

    if (!building) {
      return res.status(404).json({
        success: false,
        message: "Building not found",
      });
    }

    if (!building.owner) {
      return res.status(400).json({
        success: false,
        message: "This building does not have an assigned landlord",
      });
    }

    const date = new Date(inspectionDate);

    if (date <= new Date()) {
      return res.status(400).json({
        success: false,
        message: "Inspection date must be in the future",
      });
    }

    // Prevent duplicate upcoming inspections
    const existingInspection = await Inspection.findOne({
      building: buildingId,
      status: "scheduled",
      inspectionDate: {
        $gte: new Date(),
      },
    });

    if (existingInspection) {
      return res.status(400).json({
        success: false,
        message:
          "This building already has an upcoming inspection.",
      });
    }

    const inspection = new Inspection({
      building: buildingId,
      landlord: building.owner,
      auditor: auditorId,
      inspectionDate: date,
      notice: `An inspection has been scheduled for ${building.name}.`,
    });

    await inspection.save();

    const populatedInspection = await Inspection.findById(
      inspection._id
    )
      .populate("building", "name address holdingNumber")
      .populate("auditor", "first_name last_name email");

    res.status(201).json({
      success: true,
      message: "Inspection scheduled successfully",
      inspection: populatedInspection,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to schedule inspection",
    });
  }
}

export async function getLandlordInspections(req, res) {
  try {
    const { landlordId } = req.params;

    const inspections = await Inspection.find({
      landlord: landlordId,
      status: "scheduled",
      inspectionDate: {
        $gte: new Date(),
      },
    })
      .populate("building", "name address holdingNumber")
      .populate("auditor", "first_name last_name email phone")

    res.status(200).json({
      success: true,
      inspections,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to load inspections",
    });
  }
}