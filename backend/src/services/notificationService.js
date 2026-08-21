import Notification from "../models/notification.js";
import Apartment from "../models/apartment.js";
import Tenant from "../models/tenant.js";
import Building from "../models/building.js";


// --------------------------------------------------
// Generic notification creator
// --------------------------------------------------

export async function createNotification({
    recipient,
    recipientModel,
    type,
    title,
    message,
    relatedId = null,
    month = null
}) {
    try {
        const notification = await Notification.create({
            recipient,
            recipientModel,
            type,
            title,
            message,
            relatedId,
            month
        });

        return notification;

    } catch (error) {
        console.error("Notification creation error:", error);
        throw error;
    }
}


// --------------------------------------------------
// Monthly rent notifications
// --------------------------------------------------

export async function createMonthlyRentNotifications() {
    try {
        const now = new Date();

        const year = now.getFullYear();
        const monthNumber = String(
            now.getMonth() + 1
        ).padStart(2, "0");

        const currentMonth = `${year}-${monthNumber}`;

        const apartments = await Apartment.find({
            isOccupied: true,
            tenant: { $ne: null }
        });

        let createdCount = 0;

        for (const apartment of apartments) {

            // Prevent duplicate notification
            const existingNotification =
                await Notification.findOne({
                    recipient: apartment.tenant,
                    recipientModel: "Tenant",
                    type: "rent_due",
                    month: currentMonth
                });

            if (existingNotification) {
                continue;
            }

            await createNotification({
                recipient: apartment.tenant,
                recipientModel: "Tenant",
                type: "rent_due",
                title: "Rent Due",
                message:
                    `Your monthly rent of ৳${apartment.rent} ` +
                    `is due for ${now.toLocaleString("en-US", {
                        month: "long",
                        year: "numeric"
                    })}.`,
                relatedId: apartment._id,
                month: currentMonth
            });

            createdCount++;
        }

        console.log(
            `${createdCount} rent notifications created for ${currentMonth}`
        );

        return createdCount;

    } catch (error) {
        console.error(
            "Monthly rent notification error:",
            error
        );

        throw error;
    }
}


// --------------------------------------------------
// Announcement notification
// --------------------------------------------------

export async function notifyTenantsAboutAnnouncement(
    announcement
) {
    try {
        const tenants = await Tenant.find({
            building: announcement.buildingId
        });

        for (const tenant of tenants) {

            await createNotification({
                recipient: tenant._id,
                recipientModel: "Tenant",
                type: "announcement",
                title: announcement.title,
                message: announcement.content,
                relatedId: announcement._id
            });
        }

        return tenants.length;

    } catch (error) {
        console.error(
            "Announcement notification error:",
            error
        );

        throw error;
    }
}


// --------------------------------------------------
// Rent paid notification
// --------------------------------------------------

export async function notifyLandlordAboutRentPayment(
    payment
) {
    try {
        const tenant = await Tenant.findById(payment.userId)
            .populate("building");

        if (!tenant) {
            throw new Error("Tenant not found");
        }

        if (!tenant.building || !tenant.building.owner) {
            throw new Error(
                "Tenant's building or landlord not found"
            );
        }

        const landlordId = tenant.building.owner;

        await createNotification({
            recipient: landlordId,
            recipientModel: "Landlord",
            type: "rent_paid",
            title: "Rent Paid",
            message:
                `A tenant has paid rent of ৳${payment.amount}.`,
            relatedId: payment._id
        });

    } catch (error) {
        console.error(
            "Rent payment notification error:",
            error
        );

        throw error;
    }
}


// --------------------------------------------------
// Complaint notification
// --------------------------------------------------

export async function notifyLandlordAboutComplaint(
    complaint
) {
    try {

        const tenant = await Tenant.findById(
            complaint.tenant
        );

        if (!tenant) {
            throw new Error("Tenant not found");
        }

        const building = await Building.findById(
            complaint.building
        );

        if (!building || !building.owner) {
            throw new Error(
                "Building or landlord not found"
            );
        }

        await createNotification({
            recipient: building.owner,
            recipientModel: "Landlord",
            type: "complaint",
            title: "New Complaint",
            message:
                `${tenant.first_name || ""} ` +
                `${tenant.last_name || ""} submitted a complaint: ` +
                `${complaint.title}`,
            relatedId: complaint._id
        });

    } catch (error) {
        console.error(
            "Complaint notification error:",
            error
        );

        throw error;
    }
}


// --------------------------------------------------
// Maintenance notification
// --------------------------------------------------

export async function notifyLandlordAboutMaintenance(
    maintenance
) {
    try {

        const tenant = await Tenant.findById(
            maintenance.tenant
        );

        if (!tenant) {
            throw new Error("Tenant not found");
        }

        await createNotification({
            recipient: maintenance.landlord,
            recipientModel: "Landlord",
            type: "maintenance",
            title: "New Maintenance Request",
            message:
                `${tenant.first_name || ""} ` +
                `${tenant.last_name || ""} submitted a maintenance request: ` +
                `${maintenance.issue}`,
            relatedId: maintenance._id
        });

    } catch (error) {
        console.error(
            "Maintenance notification error:",
            error
        );

        throw error;
    }
}