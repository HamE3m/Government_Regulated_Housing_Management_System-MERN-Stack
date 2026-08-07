import Apartment from "../models/apartment.js";


export function getApartments(req, res) {
    res.status(200).send("you have requested apartments");
}
export async function createApartment(req, res) {
    try {
        const { unit, floor, bedrooms, bathrooms, squareFeet, rent } = req.body;
        const apartment = new Apartment({
            unit,
            floor,
            bedrooms,
            bathrooms,
            squareFeet,
            rent
        });
        await apartment.save();
        res.status(201).json({ success: true, message: 'Apartment created successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
};
