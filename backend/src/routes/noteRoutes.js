import express from 'express'
import { getallNotes, createNote, deleteNote, updateNote } from '../controllers/noteControllers.js'

const router = express.Router()

router.get("/", getallNotes);
router.post("/", createNote);
router.delete("/:id", deleteNote);
router.put("/:id", updateNote);

export default router
