import express from "express";

import {
    createNotification,
    getNotifications,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    deleteNotification
} from "../controllers/notificationController.js";

const router = express.Router();

router.post("/", createNotification);

router.get("/:recipientId", getNotifications);

router.put("/:id/read", markNotificationAsRead);

router.put("/:recipientId/read-all", markAllNotificationsAsRead);

router.delete("/:id", deleteNotification);

export default router;