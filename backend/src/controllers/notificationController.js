import Notification from "../models/notification.js";

export async function createNotification(req, res) {
    try {
        const {
            recipient,
            recipientModel,
            type,
            title,
            message,
            relatedId
        } = req.body;

        if (
            !recipient ||
            !recipientModel ||
            !type ||
            !title ||
            !message
        ) {
            return res.status(400).json({
                success: false,
                message: "Recipient, type, title and message are required"
            });
        }

        const notification = await Notification.create({
            recipient,
            recipientModel,
            type,
            title,
            message,
            relatedId: relatedId || null
        });

        return res.status(201).json({
            success: true,
            message: "Notification created successfully",
            notification
        });

    } catch (error) {
        console.error("Create notification error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to create notification",
            error: error.message
        });
    }
}


// Get notifications for a user
export async function getNotifications(req, res) {
    try {
        const { recipientId } = req.params;

        const notifications = await Notification.find({
            recipient: recipientId
        }).sort({ createdAt: -1 });

        const unreadCount = notifications.filter(
            notification => !notification.isRead
        ).length;

        return res.status(200).json({
            success: true,
            notifications,
            unreadCount
        });

    } catch (error) {
        console.error("Get notifications error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch notifications",
            error: error.message
        });
    }
}


// Mark one notification as read
export async function markNotificationAsRead(req, res) {
    try {
        const { id } = req.params;

        const notification = await Notification.findByIdAndUpdate(
            id,
            {
                isRead: true
            },
            {
                new: true
            }
        );

        if (!notification) {
            return res.status(404).json({
                success: false,
                message: "Notification not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Notification marked as read",
            notification
        });

    } catch (error) {
        console.error("Mark notification as read error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to update notification",
            error: error.message
        });
    }
}


// Mark all notifications as read
export async function markAllNotificationsAsRead(req, res) {
    try {
        const { recipientId } = req.params;

        await Notification.updateMany(
            {
                recipient: recipientId,
                isRead: false
            },
            {
                isRead: true
            }
        );

        return res.status(200).json({
            success: true,
            message: "All notifications marked as read"
        });

    } catch (error) {
        console.error("Mark all notifications as read error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to update notifications",
            error: error.message
        });
    }
}


// Delete a notification
export async function deleteNotification(req, res) {
    try {
        const { id } = req.params;

        const notification = await Notification.findByIdAndDelete(id);

        if (!notification) {
            return res.status(404).json({
                success: false,
                message: "Notification not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Notification deleted successfully"
        });

    } catch (error) {
        console.error("Delete notification error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to delete notification",
            error: error.message
        });
    }
}