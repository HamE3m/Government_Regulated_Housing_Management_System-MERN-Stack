export function getallNotes(req, res) {
    res.status(200).send("you have requested notes");
}

export function createNote(req, res) {
    res.status(201).json({ message: "created a note successfully" });
}

export function deleteNote(req, res) {
    res.status(200).json({ message: "deleted a note successfully" });
}

export function updateNote(req, res) {
    res.status(200).json({ message: "updated a note successfully" });
}